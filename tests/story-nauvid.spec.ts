import { expect, test, type Page } from "@playwright/test"

import { gotoReady } from "./helpers"

/**
 * The nauvid story's second round (owner, 29 Nov 2026):
 *
 * - "dogfooding" in the panel's first paragraph is a quiet, dotted
 *   underline with a note, "I was building nauvid in nauvid", on hover,
 *   keyboard focus or a tap; the dog after it is decorative. The machine
 *   readers get the sentence in plain words.
 * - The cover's tile is nauvid's 3D mark in motion (`motionTile`), the still
 *   tile under reduced motion; every other tile stays still.
 */

const NOTE = "I was building nauvid in nauvid"
const PLAIN =
  "Within a couple of hours I was dogfooding it: building nauvid in nauvid."

const term = (page: Page) =>
  page.locator(".cs-panel").getByRole("button", { name: "dogfooding" })
const note = (page: Page) => page.getByText(NOTE, { exact: true })

test.describe("dogfooding", () => {
  test("a mouse hover shows the note, leaving hides it", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await gotoReady(page, "/work/nauvid")
    const t = term(page)
    await t.scrollIntoViewIfNeeded()
    await expect(note(page)).toBeHidden()
    await t.hover()
    await expect(note(page)).toBeVisible()
    // The note sits by the word, not across the page.
    const [tb, nb] = [await t.boundingBox(), await note(page).boundingBox()]
    expect(Math.abs(nb!.x - tb!.x)).toBeLessThan(40)
    await page.mouse.move(5, 5)
    await expect(note(page)).toBeHidden()
  })

  test("the keyboard opens it on focus, Escape closes it", async ({ page }) => {
    await gotoReady(page, "/work/nauvid")
    await term(page).focus()
    await expect(note(page)).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(note(page)).toBeHidden()
  })

  test("it is a named button described by the note; the dog is decorative", async ({
    page,
  }) => {
    await gotoReady(page, "/work/nauvid")
    const t = term(page)
    await expect(t).toHaveAccessibleDescription(NOTE)
    const dog = page.locator(".cs-panel p").first().getByText("🐶")
    await expect(dog).toHaveAttribute("aria-hidden", "true")
    // A dotted underline, not a link's solid one.
    expect(
      await t.evaluate((el) => getComputedStyle(el).textDecorationStyle)
    ).toBe("dotted")
  })

  test("the mirror reads the sentence in plain words", async ({ request }) => {
    const md = await (await request.get("/work/nauvid.md")).text()
    expect(md).toContain(PLAIN)
    expect(md).not.toContain("🐶")
    expect(md).not.toContain("I was building nauvid in nauvid. Since")
    const full = await (await request.get("/llms-full.txt")).text()
    expect(full).toContain(PLAIN)
  })
})

test.describe("dogfooding on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test("a tap opens the note, a tap elsewhere closes it", async ({ page }) => {
    await gotoReady(page, "/work/nauvid")
    const t = term(page)
    await t.scrollIntoViewIfNeeded()
    await t.tap()
    await expect(note(page)).toBeVisible()
    const box = (await note(page).boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(390)
    await page.locator(".cs-panel p").nth(1).tap()
    await expect(note(page)).toBeHidden()
  })
})

test.describe("the tile in motion", () => {
  test("the cover draws the loop; the bar, the next link and other pages do not", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await gotoReady(page, "/work/nauvid")
    const motion = page.locator("[data-tile-motion]")
    await expect(motion).toHaveCount(1)
    await expect(page.locator(".cs-cover [data-tile-motion]")).toHaveCount(1)
    const img = page.locator(".cs-cover [data-tile-motion] img")
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.currentSrc))
      .toMatch(/\/static\/logos\/tiles\/nauvid-motion\.webp$/)
    // Same box as the still tile: the face's size, clipped by its radius.
    const [face, pic] = await Promise.all([
      page.locator(".cs-cover [data-tile-face]").boundingBox(),
      page.locator(".cs-cover [data-tile-motion]").boundingBox(),
    ])
    expect(pic!.width).toBeCloseTo(face!.width, 0)
    expect(pic!.height).toBeCloseTo(face!.height, 0)

    for (const path of ["/", "/work", "/work/tenderlift"]) {
      await gotoReady(page, path)
      await expect(page.locator("[data-tile-motion]")).toHaveCount(0)
    }
  })

  test("under reduced motion the cover shows the still tile", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await gotoReady(page, "/work/nauvid")
    const img = page.locator(".cs-cover [data-tile-motion] img")
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.currentSrc))
      .toMatch(/\/static\/logos\/tiles\/nauvid\.svg$/)
  })
})
