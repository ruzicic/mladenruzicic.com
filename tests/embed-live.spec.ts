import { expect, test } from "./fixtures"
import { gotoReady } from "./helpers"

/**
 * The live nauvid embed on /work/nauvid, against the real nauvid.com:
 * Play loads the presentation, its Next moves to the second slide, and
 * Open and Remix open a new tab while the page stays put.
 *
 * It depends on another site, so it runs only when asked:
 *
 *   NAUVID_LIVE=1 PLAYWRIGHT_BASE_URL=http://localhost:3314 \
 *     pnpm exec playwright test tests/embed-live.spec.ts --project="Desktop Chrome"
 *
 * Every other spec gets a local stub for nauvid.com (`tests/fixtures.ts`).
 */

test.use({ liveNauvid: true })
test.skip(!process.env.NAUVID_LIVE, "live nauvid.com: set NAUVID_LIVE=1")

test("the presentation plays, steps and opens nauvid in a new tab", async ({
  page,
  context,
}) => {
  test.setTimeout(90_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await gotoReady(page, "/work/nauvid")
  const square = page.locator('[data-kind="embed"] .cs-sq-frame')
  await square.scrollIntoViewIfNeeded()
  const frame = square.frameLocator("iframe")

  // Before a click: nauvid's still, its play button and its bar.
  const play = frame.getByRole("button", { name: /play|load canvas/i }).first()
  await expect(play).toBeVisible({ timeout: 20_000 })
  await play.click()

  // Playing: nauvid's own step counter shows the first slide. The slide's
  // Next sits inside a nested artboard frame of another origin, so it is
  // pressed where it is drawn, and the counter moves on.
  await expect(frame.getByText(/^1 of \d+$/)).toBeVisible({ timeout: 20_000 })
  const box = (await square.boundingBox())!
  await page.mouse.click(
    box.x + box.width * (620 / 752),
    box.y + box.width * (658 / 752)
  )
  await expect(frame.getByText(/^2 of \d+$/)).toBeVisible({ timeout: 10_000 })

  for (const name of [/^Open/, /^Remix/]) {
    const link = frame.locator("a").filter({ hasText: name }).first()
    const [tab] = await Promise.all([
      context.waitForEvent("page"),
      link.click(),
    ])
    expect(tab.url()).toMatch(/^https:\/\/nauvid\.com\//)
    await tab.close()
    await expect(page).toHaveURL(/\/work\/nauvid$/)
  }
})
