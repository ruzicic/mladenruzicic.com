import type { Metadata } from "next"
import Image from "next/image"

import { getPosts, getWritingPage } from "@/lib/content"
import { postThumbnail } from "@/lib/content/post-media"
import { postDate } from "@/lib/content/schema"
import { pageMetadata } from "@/lib/seo/metadata"

import "../styles/writing.css"

import { TransitionLink } from "../components/primitives/TransitionLink"
import { JsonLd } from "../components/seo/JsonLd"
import { PageFrame } from "../components/site/PageFrame"

const { seo } = getWritingPage()

export const metadata: Metadata = pageMetadata({
  title: seo.title,
  description: seo.description,
  path: "/writing",
  type: "website",
})

/**
 * `/writing`: every post, newest first, in the About board's language (the
 * serif title, hairline rows): the thumbnail, then the date in mono, the
 * title as the link and the excerpt (else the description).
 */
export default function WritingPage() {
  const copy = getWritingPage()
  const posts = getPosts()
  return (
    <PageFrame>
      <JsonLd page="writing" />
      <div className="wr-col wr-head">
        <h1 className="wr-h1">{copy.title}</h1>
      </div>
      <ul className="wr-col wr-list" aria-label={copy.listLabel}>
        {posts.map((post) => (
          <li key={post.slug} className="wr-item">
            <Thumbnail src={postThumbnail(post)} />
            <div className="wr-item__text">
              <p className="wr-meta">
                <time dateTime={post.date}>{postDate(post.date)}</time>
              </p>
              <h2 className="wr-item__title">
                <TransitionLink
                  href={`/writing/${post.slug}`}
                  className="wr-item__link"
                >
                  {post.title}
                </TransitionLink>
              </h2>
              <p className="wr-item__line">
                {post.excerpt ?? post.description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </PageFrame>
  )
}

/**
 * A post's picture on the hub: decorative (the title beside it is the
 * link), in the share card's 1200 by 630 frame. Beside the text on a
 * desktop, above it on a phone.
 */
function Thumbnail({ src }: { src: string | undefined }) {
  if (!src) return null
  return (
    <div className="wr-thumb">
      <Image
        src={src}
        alt=""
        fill
        sizes="(max-width: 720px) 100vw, 220px"
        className="wr-thumb__img"
      />
    </div>
  )
}
