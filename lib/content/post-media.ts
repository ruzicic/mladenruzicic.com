import { existsSync } from "node:fs"
import { join } from "node:path"

import type { Post } from "./schema"

/**
 * The pictures a post is shown with outside its own page: the share card
 * and the hub's thumbnail. Server-only (reads `public/`); resolved when the
 * pages are prerendered, so a file dropped in later needs a rebuild.
 */

const onDisk = (src: string) => existsSync(join(process.cwd(), "public", src))

/** The share card's size (Open Graph's 1.91:1). */
export const OG_WIDTH = 1200
export const OG_HEIGHT = 630

export interface PostOgImage {
  /** A site path. */
  url: string
  width: number
  height: number
  alt: string
  type: "image/png"
}

/**
 * The post's share card: its static `ogImage` when the file is there, else
 * the generated card (`app/writing/[slug]/card.png/route.tsx`).
 */
export function postOgImage(post: Post): PostOgImage {
  const alt = post.ogImageAlt ?? post.title
  if (post.ogImage && onDisk(post.ogImage))
    return {
      url: post.ogImage,
      width: OG_WIDTH,
      height: OG_HEIGHT,
      alt,
      type: "image/png",
    }
  return {
    url: `/writing/${post.slug}/card.png`,
    width: OG_WIDTH,
    height: OG_HEIGHT,
    alt,
    type: "image/png",
  }
}

/**
 * The hub's thumbnail: `thumbnail` when the file is there, else the first
 * `<Figure>` of the body whose file is there, else none.
 */
export function postThumbnail(post: Post): string | undefined {
  if (post.thumbnail && onDisk(post.thumbnail)) return post.thumbnail
  for (const m of post.body.matchAll(/<Figure\b[^>]*\bsrc="([^"]+)"/g))
    if (onDisk(m[1])) return m[1]
  return undefined
}
