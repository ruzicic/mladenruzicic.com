import { z } from "zod"

import { kebab, publicPath } from "./schema-base"

/**
 * Written posts: `content/writing/<slug>.mdx`, one page each at
 * `/writing/<slug>`. Filesystem-free like the rest of the schemas, so
 * `proxy.ts` and `lib/seo/twins.ts` can read the slug list.
 */

/**
 * Every post, newest first: the `slug` enum of the front matter, so a new
 * `.mdx` fails the build until it is listed here (`loadPosts`,
 * `lib/content/index.ts`).
 */
export const POST_SLUGS = ["nauvid-mcp-agents-designed-the-api"] as const
export type PostSlug = (typeof POST_SLUGS)[number]

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD")

export const postFrontmatterSchema = z.object({
  slug: z.enum(POST_SLUGS),
  title: z.string().min(1),
  /** The meta description and the card's line. */
  description: z.string().min(1).max(160),
  /** `YYYY-MM-DD`: the publish date (`datePublished`, the sitemap). */
  date: day,
  /** `YYYY-MM-DD`: the last real change, when later than `date`. */
  updated: day.optional(),
  /** The product the post is about, a slug in `content/products.ts`. */
  product: kebab.optional(),
  /** `keywords` in the Article's JSON-LD. */
  tags: z.array(z.string().min(1)).optional(),
  /**
   * The longer summary under the title on `/writing`. The meta description
   * stays `description` (160 characters at most, the site's rule).
   */
  excerpt: z.string().min(1).optional(),
  /**
   * The picture beside the post on `/writing`, under `public/`. While the
   * file is missing, the post's first picture that is on disk stands in.
   */
  thumbnail: publicPath.optional(),
  /**
   * The share card, a 1200 by 630 PNG under `public/`. While unset or
   * missing, the generated card (`/writing/<slug>/card.png`) is used.
   */
  ogImage: z
    .string()
    .regex(/^\/[^/].*\.png$/, "expected a .png under public/")
    .optional(),
  /** The share card's alt text; the title when unset. */
  ogImageAlt: z.string().min(1).optional(),
})
export type PostFrontmatter = z.infer<typeof postFrontmatterSchema>

/** Front matter plus the MDX body (everything under the title). */
export interface Post extends PostFrontmatter {
  body: string
}

/** `/writing`: the hub, every post newest first (`content/pages/writing.ts`). */
export const writingPageSchema = z.object({
  seo: z.object({
    title: z.string().min(1),
    description: z.string().min(1).max(160),
  }),
  /** The page's `<h1>`. */
  title: z.string().min(1),
  /** The list's accessible name. */
  listLabel: z.string().min(1),
})
export type WritingPage = z.infer<typeof writingPageSchema>

/** "6 December 2026" from `2026-12-06`: a post's date as the page shows it. */
export function postDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}
