import { linkEvent } from "@/lib/analytics"
import { Icon } from "@/app/components/primitives/Icon"

/**
 * A link card with a product's moving mark: a short, silent, self-hosted
 * loop (WebM first, MP4 after) over its still, the whole card one link.
 * Nothing loads from the product's site. Under reduced motion only the
 * still shows. In MDX:
 * `<MarkEmbed href="https://nauvid.com" label="nauvid.com" src="/writing/…/nauvid-mark" />`,
 * where `src` names `<src>.webm`, `<src>.mp4` and `<src>.png`.
 */
export function MarkEmbed({
  href,
  label,
  src,
}: {
  href: string
  /** The words on the card, also its name for screen readers. */
  label: string
  /** The files' path without extension. */
  src: string
}) {
  return (
    <a
      href={href}
      className="wr-embed"
      target="_blank"
      rel="noopener"
      data-external=""
      data-track={linkEvent(href)}
      aria-label={`${label} (opens in a new tab)`}
    >
      <span className="wr-embed__mark" aria-hidden="true">
        <video
          className="wr-embed__video"
          autoPlay
          muted
          loop
          playsInline
          poster={`${src}.png`}
          width={144}
          height={144}
        >
          <source src={`${src}.webm`} type="video/webm" />
          <source src={`${src}.mp4`} type="video/mp4" />
        </video>
        {/* The still, for reduced motion (CSS swaps them). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="wr-embed__still"
          src={`${src}.png`}
          alt=""
          width={144}
          height={144}
          loading="lazy"
          decoding="async"
        />
      </span>
      <span className="wr-embed__text">
        <span className="wr-embed__label">{label}</span>
        <Icon name="arrow-up-right" />
      </span>
    </a>
  )
}
