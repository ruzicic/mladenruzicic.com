import { expect, test, type Page } from "@playwright/test"

import { PRODUCTS } from "@/content/products"

import { gotoReady, STORY_SLUGS } from "./helpers"

/**
 * A case study's tab icon is its product's tile (owner, 29 Nov 2026):
 * `/work/<slug>/tab-icon.svg`, offered with `sizes="any"` beside the root
 * `favicon.ico`, in the place of the site's `icon.svg` and `icon1.png`.
 * Every other page keeps the site's own, and a client-side navigation
 * swaps them both ways.
 */

const tabIcon = (slug: string) => `/work/${slug}/tab-icon.svg`
const siteIcon = 'link[rel="icon"][href^="/icon.svg"]'

async function icons(page: Page) {
  return page.evaluate(() =>
    [...document.head.querySelectorAll('link[rel="icon"]')].map((l) =>
      l.getAttribute("href")
    )
  )
}

for (const slug of STORY_SLUGS) {
  test(`/work/${slug}: the tab icon is the product's tile`, async ({
    page,
    request,
  }) => {
    await page.goto(`/work/${slug}`)
    const head = page.locator("head")
    await expect(
      head.locator(
        `link[rel="icon"][href="${tabIcon(slug)}"][type="image/svg+xml"][sizes="any"]`
      )
    ).toHaveCount(1)
    await expect(head.locator(siteIcon)).toHaveCount(0)
    await expect(
      head.locator('link[rel="icon"][href^="/icon1.png"]')
    ).toHaveCount(0)
    // The root favicon and the home-screen icon stay.
    await expect(
      head.locator('link[rel="icon"][href^="/favicon.ico"]')
    ).toHaveCount(1)
    await expect(
      head.locator('link[rel="apple-touch-icon"][href^="/apple-icon.png"]')
    ).toHaveCount(1)

    const res = await request.get(tabIcon(slug))
    expect(res.status()).toBe(200)
    expect(res.headers()["content-type"]).toContain("image/svg+xml")
    const svg = await res.text()
    expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 64 64"/)
    // The product's own tile: its ground (a bare mark has none).
    const product = PRODUCTS.find((p) => p.story === slug)!
    if (!product.bare)
      expect(svg.toUpperCase()).toContain(`FILL="${product.bg.toUpperCase()}"`)
  })
}

test("an unknown story has no tab icon", async ({ request }) => {
  expect((await request.get("/work/no-such-story/tab-icon.svg")).status()).toBe(
    404
  )
})

for (const path of ["/", "/work", "/about"]) {
  test(`${path} keeps the site's own icons`, async ({ page }) => {
    await page.goto(path)
    const head = page.locator("head")
    await expect(head.locator(siteIcon)).toHaveCount(1)
    await expect(head.locator('link[href*="/tab-icon.svg"]')).toHaveCount(0)
  })
}

test("client-side navigation swaps the icon both ways", async ({ page }) => {
  await gotoReady(page, "/work/nauvid")
  expect(await icons(page)).toContain(tabIcon("nauvid"))

  // The bar's "All work", a client-side navigation.
  await page
    .getByRole("link", { name: /All work/ })
    .first()
    .click()
  await expect(page).toHaveURL(/\/work$/)
  await expect.poll(() => icons(page)).not.toContain(tabIcon("nauvid"))
  expect((await icons(page)).some((h) => h?.startsWith("/icon.svg"))).toBe(true)

  // On to another story from the list.
  await page.locator('a[href="/work/tenderlift"]').first().click()
  await expect(page).toHaveURL(/\/work\/tenderlift$/)
  await expect.poll(() => icons(page)).toContain(tabIcon("tenderlift"))
  expect((await icons(page)).some((h) => h?.startsWith("/icon.svg"))).toBe(
    false
  )
})
