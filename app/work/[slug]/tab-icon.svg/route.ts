import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { getProductMark, getStories, getStory } from "@/lib/content"

/**
 * The tab icon of a case study (owner, 29 Nov 2026), linked from the story's
 * metadata (`icons`, app/work/[slug]/page.tsx): the product's tile, its
 * artwork on its own ground, rounded as `ProductTile` rounds it (30%), so it
 * reads at 16 to 32px. An SVG offered with `sizes="any"`, exactly as the
 * site's own `icon.svg` is beside the root `favicon.ico`, so a browser that
 * picks the site's SVG on every other page picks the product's here. The
 * tile files are checked geometry (`lib/content/tile-art.ts`). A story
 * whose product has no tile artwork gets the site's own icon.
 */

/** The stories only; every other `/work/<slug>` redirects. */
export function generateStaticParams() {
  return getStories().map((entry) => ({ slug: entry.slug }))
}

async function tabIcon(slug: Promise<string>): Promise<string | null> {
  "use cache"
  const s = await slug
  if (!getStory(s)) return null
  const mark = getProductMark(s)
  const art = mark?.mark.kind === "art" ? mark.mark : undefined
  if (!art) return readFile(join(process.cwd(), "app", "icon.svg"), "utf8")
  const file = await readFile(join(process.cwd(), "public", art.src), "utf8")
  const body = file.replace(/^\s*<svg\b[^>]*>/, "").replace(/<\/svg>\s*$/, "")
  // A bare mark (studenti.rs) has no ground to round: the mark alone.
  return art.bare
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><clipPath id="t"><rect width="64" height="64" rx="19.2"/></clipPath><g clip-path="url(#t)">${body}</g></svg>`
}

export async function GET(
  _request: Request,
  // Typed by hand, not with the generated `RouteContext`, so a clean
  // checkout typechecks before any build (CI runs `tsc` first).
  { params }: { params: Promise<{ slug: string }> }
) {
  const svg = await tabIcon(params.then((p) => p.slug))
  if (!svg) return new Response("Not found", { status: 404 })
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml" },
  })
}
