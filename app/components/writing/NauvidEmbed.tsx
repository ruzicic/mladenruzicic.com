/**
 * A live nauvid design in a post: nauvid's own embed (a still and "Load
 * canvas" until the reader presses it, then the canvas, with nauvid's bar at
 * the foot), the same iframe the case studies use (`StoryColumn`). Lazy, so
 * nothing is fetched until it comes near. In MDX:
 * `<NauvidEmbed design="<public slug>" artboard="<id>" alt="…" caption="…" />`
 * for one artboard, `play` instead of `artboard` for the prototype, or
 * neither for the whole design (with its connection lines, when the design is
 * published with "Show connections" on). `bleed` makes it wider than the text.
 * The mirrors turn it into a link to the design's public page
 * (`postMarkdown`, lib/seo/markdown.ts).
 */
const NAUVID = "https://nauvid.com"
/** nauvid's bar under every embed, in CSS px. */
const BAR = 36

export function NauvidEmbed({
  design,
  artboard,
  play = false,
  alt,
  caption,
  ratio = 1,
  bleed = false,
  load,
}: {
  /** The design's public slug (nauvid.com/p/<slug>). */
  design: string
  /** One artboard of it; left out with `play`. */
  artboard?: string
  /** The clickable prototype, from its start screen. */
  play?: boolean
  /** What the frame shows, for screen readers (the iframe's title). */
  alt: string
  caption?: string
  /** The artboard's height over its width (1 for a square). */
  ratio?: number
  /** Wider than the text, like a bleed Figure (`.wr-figure--bleed`). */
  bleed?: boolean
  /** Load the live canvas without the reader pressing "Load canvas":
   * "visible" when it scrolls into view, "now" at once. Left out, nauvid's
   * still and button. Use it where the still would miss something, such as
   * connection lines (the still draws none). */
  load?: "visible" | "now"
}) {
  const q = new URLSearchParams()
  if (play) q.set("play", "1")
  else if (artboard) q.set("a", artboard)
  q.set("theme", "light")
  if (load) q.set("load", load)
  return (
    <figure className={bleed ? "wr-figure wr-figure--bleed wr-nv" : "wr-figure wr-nv"}>
      <div
        className="wr-nv__frame"
        style={{ paddingTop: `calc(${ratio * 100}% + ${BAR}px)` }}
      >
        <iframe
          className="wr-nv__iframe"
          src={`${NAUVID}/embed/${design}?${q.toString()}`}
          title={alt}
          loading="lazy"
          allow="fullscreen"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      {caption ? <figcaption className="wr-nv__cap">{caption}</figcaption> : null}
    </figure>
  )
}
