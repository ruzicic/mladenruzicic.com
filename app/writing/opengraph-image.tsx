import { ImageResponse } from "next/og"

import { getWritingPage } from "@/lib/content"
import { OG_CONTENT_TYPE, OG_SIZE, OgCard, ogFonts } from "@/lib/seo/og"

export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE
export const alt = "Writing by Mladen Ružičić"

/** `/writing` card, colocated like `/work`'s (the root card does not cascade). */
export default async function Image() {
  const copy = getWritingPage()
  return new ImageResponse(
    <OgCard title={copy.title} line={copy.seo.description} />,
    { ...size, fonts: await ogFonts() }
  )
}
