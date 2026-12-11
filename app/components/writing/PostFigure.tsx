import { existsSync } from "node:fs"
import { join } from "node:path"
import Image from "next/image"

import { MediaSlot } from "@/app/components/primitives/MediaSlot"

/** A post picture is 1600 by 900 unless the MDX says otherwise. */
const WIDTH = 1600
const HEIGHT = 900

/** The rendered widths, so `srcset` offers a sharp file at each. */
const COLUMN_SIZES = "(max-width: 720px) 100vw, 632px"
const NARROW_SIZES = "(max-width: 720px) 100vw, 480px"
const BLEED_SIZES =
  "(max-width: 720px) 100vw, (max-width: 1364px) calc(100vw - 48px), 1316px"

/**
 * A picture in a post, `<Figure src="/writing/…png" alt="…" />` in the MDX
 * (`bleed` for one wider than the text).
 * The file sits under `public/`. Until it is there the page shows the
 * empty `MediaSlot` (the site's frame for media still to come) with the
 * file's name, so a missing picture never breaks the build or shows a
 * broken image; a rebuild (or a reload under `next dev`) picks it up.
 */
export function PostFigure({
  src,
  alt,
  preload = false,
  bleed = false,
  narrow = false,
  width = WIDTH,
  height = HEIGHT,
}: {
  src: string
  alt: string
  /** The picture at the top of the post: fetched early, not lazily. */
  preload?: boolean
  /**
   * Wider than the text: up to the wide frame (1316px) on a desktop, edge
   * to edge on a phone (`.wr-figure--bleed`, `app/styles/writing.css`).
   */
  bleed?: boolean
  /** Narrower than the text, on its left edge (a meme, a small still). */
  narrow?: boolean
  /** The file's size, when it is not the default 1600 by 900. */
  width?: number
  height?: number
}) {
  const present = existsSync(join(process.cwd(), "public", src))
  return (
    <div
      className={
        bleed
          ? "wr-figure wr-figure--bleed"
          : narrow
            ? "wr-figure wr-figure--narrow"
            : "wr-figure"
      }
    >
      {present ? (
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={bleed ? BLEED_SIZES : narrow ? NARROW_SIZES : COLUMN_SIZES}
          preload={preload}
          className="wr-figure__img"
        />
      ) : (
        <MediaSlot
          ratio={`${width} / ${height}`}
          label={`Picture to come: ${src}`}
        />
      )}
    </div>
  )
}
