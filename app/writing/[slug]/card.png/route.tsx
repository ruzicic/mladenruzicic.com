import { ImageResponse } from "next/og"

import { getPost, getPosts } from "@/lib/content"
import { OG_HEIGHT, OG_WIDTH } from "@/lib/content/post-media"
import { OgCard, ogFonts } from "@/lib/seo/og"

/**
 * A post's generated share card: the title and the description in the
 * site's card. Not the `opengraph-image` file convention, because that one
 * would override the post's own static card (`ogImage`), which file-based
 * metadata always does; `postOgImage` picks between the two.
 */
export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }))
}

export async function GET(
  _request: Request,
  // Typed by hand, as `tab-icon.svg/route.ts`: a clean checkout typechecks.
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) return new Response("Not found", { status: 404 })
  return new ImageResponse(
    <OgCard title={post.title} line={post.description} />,
    { width: OG_WIDTH, height: OG_HEIGHT, fonts: await ogFonts() }
  )
}
