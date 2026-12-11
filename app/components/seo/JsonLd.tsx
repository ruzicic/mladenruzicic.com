import {
  aboutJsonLd,
  cvJsonLd,
  homeJsonLd,
  mentoringJsonLd,
  postJsonLd,
  pressJsonLd,
  serializeJsonLd,
  storyJsonLd,
  workJsonLd,
  writingJsonLd,
} from "@/lib/seo/jsonld"

type JsonLdProps =
  | {
      page: "home" | "work" | "mentoring" | "about" | "cv" | "press" | "writing"
    }
  | { page: "story"; slug: string }
  | { page: "post"; slug: string }

/**
 * The page's structured data: one `<script type="application/ld+json">`
 * holding one connected `@graph` (see `lib/seo/jsonld.ts`). Server component,
 * no client JavaScript. `serializeJsonLd` escapes `<`, so nothing in content
 * can close the script element.
 *
 * Usage, once per page: `<JsonLd page="home" />`, or
 * `<JsonLd page="story" slug={slug} />` on `/work/[slug]`.
 */
export function JsonLd(props: JsonLdProps) {
  const data =
    props.page === "story"
      ? storyJsonLd(props.slug)
      : props.page === "post"
        ? postJsonLd(props.slug)
        : {
            home: homeJsonLd,
            work: workJsonLd,
            mentoring: mentoringJsonLd,
            about: aboutJsonLd,
            cv: cvJsonLd,
            press: pressJsonLd,
            writing: writingJsonLd,
          }[props.page]()
  if (!data) return null
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}
