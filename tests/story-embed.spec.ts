import {
  nauvidEmbedUrl,
  nauvidPageUrl,
  type StoryEmbed,
} from "@/lib/content/schema"

import { expect, test } from "./fixtures"
import { gotoReady, STORY_SLUGS, storyColumn } from "./helpers"

/**
 * The `embed` square (nauvid, 29 Nov 2026): a published nauvid design, live
 * in the column through nauvid's own embed, sized as the square plus
 * nauvid's 36px bar. The frame is lazy, named by its text alternative, and
 * allowed by the CSP; the readers that cannot frame it (the markdown
 * mirror, `llms-full.txt`) get the design's public page instead.
 *
 * The tests never load nauvid.com: `tests/fixtures.ts` answers its requests
 * with a stub, so a run does not depend on another site. The real embed is
 * checked by `tests/embed-live.spec.ts` (`NAUVID_LIVE=1`).
 */

const WITH_EMBEDS = STORY_SLUGS.filter((slug) =>
  storyColumn(slug).some((item) => item.kind === "embed")
)
const embedsOf = (slug: string) =>
  storyColumn(slug).filter(
    (item) => item.kind === "embed"
  ) as unknown as StoryEmbed[]

test("the suite never reaches nauvid.com: its embed is a local stub", async ({
  page,
}) => {
  await gotoReady(page, "/work/nauvid")
  const frame = page.frameLocator('[data-kind="embed"] iframe')
  await page.locator('[data-kind="embed"]').scrollIntoViewIfNeeded()
  await expect
    .poll(() => frame.locator("title").textContent())
    .toBe("nauvid embed (test stub)")
})

test("nauvid's story has one live square, the presentation, fourth of eight", () => {
  expect(WITH_EMBEDS).toContain("nauvid")
  const column = storyColumn("nauvid")
  expect(column).toHaveLength(8)
  expect(column.map((item) => item.kind).indexOf("embed")).toBe(3)
  const embeds = embedsOf("nauvid")
  expect(embeds).toHaveLength(1)
  expect(nauvidEmbedUrl(embeds[0])).toBe(
    `https://nauvid.com/embed/${embeds[0].design}?play=1&load=click&theme=light`
  )
})

test("the CSP lets nauvid.com be framed, and nothing else new", async ({
  request,
}) => {
  const res = await request.get("/work/nauvid")
  const csp = res.headers()["content-security-policy"] ?? ""
  const frameSrc = csp
    .split(";")
    .map((d) => d.trim())
    .find((d) => d.startsWith("frame-src"))
  expect(frameSrc, csp).toBeTruthy()
  expect(frameSrc!.split(/\s+/)).toContain("https://nauvid.com")
  expect(frameSrc).not.toContain("*")
  expect(csp).toContain("frame-ancestors 'self'")
})

for (const slug of WITH_EMBEDS) {
  for (const [label, viewport] of [
    ["desktop", { width: 1440, height: 900 }],
    ["phone", { width: 390, height: 844 }],
  ] as const) {
    test(`/work/${slug}: each embed is a lazy, titled frame, a square plus the bar (${label})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await gotoReady(page, `/work/${slug}`)
      const embeds = embedsOf(slug)
      const squares = page.locator('[data-square][data-kind="embed"]')
      await expect(squares).toHaveCount(embeds.length)
      for (let i = 0; i < embeds.length; i++) {
        const square = squares.nth(i)
        const frame = square.locator("iframe")
        await expect(frame).toHaveAttribute("src", nauvidEmbedUrl(embeds[i]))
        await expect(frame).toHaveAttribute("title", embeds[i].alt)
        await expect(frame).toHaveAttribute("loading", "lazy")
        await expect(frame).toHaveAttribute("allow", "fullscreen")
        await expect(square.locator("figcaption")).toHaveText(embeds[i].caption)
        await square.scrollIntoViewIfNeeded()
        const box = await frame.boundingBox()
        expect(box, `${slug} embed ${i}`).toBeTruthy()
        // As wide as the other squares; as tall as that plus the 36px bar.
        const other = await page
          .locator('[data-square]:not([data-kind="embed"]) .cs-sq-frame')
          .last()
          .boundingBox()
        expect(Math.round(box!.width)).toBe(Math.round(other!.width))
        expect(Math.round(box!.height)).toBe(Math.round(box!.width) + 36)
      }
    })
  }

  test(`/work/${slug}.md names each embed's public page, with no frame`, async ({
    request,
  }) => {
    const md = await (await request.get(`/work/${slug}.md`)).text()
    expect(md).not.toContain("<iframe")
    expect(md).not.toContain("/embed/")
    for (const embed of embedsOf(slug)) {
      expect(md).toContain(embed.caption)
      expect(md).toContain(nauvidPageUrl(embed))
    }
  })
}

test("llms-full.txt names the live designs by their public page", async ({
  request,
}) => {
  const text = await (await request.get("/llms-full.txt")).text()
  for (const slug of WITH_EMBEDS)
    for (const embed of embedsOf(slug))
      expect(text).toContain(nauvidPageUrl(embed))
})
