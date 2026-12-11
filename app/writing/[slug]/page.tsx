import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getPost, getPosts } from "@/lib/content"
import { postOgImage } from "@/lib/content/post-media"
import { postDate } from "@/lib/content/schema"
import { pageMetadata } from "@/lib/seo/metadata"

import { JsonLd } from "../../components/seo/JsonLd"
import { PageFrame } from "../../components/site/PageFrame"
import { PostBody } from "../../components/writing/PostBody"

type Params = { slug: string }

/** Same as `/work/[slug]`: every slug is prerendered, no instant validation. */
export const instant = false

/** Every post in `POST_SLUGS`; `proxy.ts` answers any other slug with a 404. */
export function generateStaticParams(): Params[] {
  return getPosts().map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) return {}
  return pageMetadata({
    title: post.title,
    description: post.description,
    path: `/writing/${post.slug}`,
    published: post.date,
    modified: post.updated ?? post.date,
    // The static card when it is on disk, else the generated one: set
    // here, since a route-level `opengraph-image` would always win.
    image: postOgImage(post),
  })
}

/**
 * `/writing/<slug>`: one post in the text column. The title and date from
 * the front matter, then the MDX body (`PostBody`). The site's top block
 * and footer, like `/about`.
 */
export default async function PostPage({
  params,
}: {
  params: Promise<Params>
}) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()

  return (
    <PageFrame>
      <JsonLd page="post" slug={post.slug} />
      <article>
        <header className="wr-col wr-head">
          <h1 className="wr-h1">{post.title}</h1>
          <p className="wr-meta">
            <time dateTime={post.date}>{postDate(post.date)}</time>
          </p>
        </header>
        <PostBody body={post.body} />
      </article>
    </PageFrame>
  )
}
