import type { CSSProperties, ReactNode } from "react"

import "@/app/styles/brand-link.css"

import { ExternalLink } from "@/app/components/primitives/ExternalLink"

/**
 * A link in a post with the linked site's favicon before its words, as the
 * case-study panel draws its links (`.cs-link-a`, `StoryPanel`): the icon
 * inside the link, the words underlined in the site's colour, the branded
 * wash on hover (`.blk`, `.blk-w`). In MDX:
 * `<IconLink href="…" icon="/writing/…/favicon-x.png" color="#000000">…</IconLink>`.
 * The icon is a 32px PNG under `public/`, drawn at 16.
 */
export function IconLink({
  href,
  icon,
  color,
  children,
}: {
  href: string
  icon: string
  /** The favicon's dominant colour: the underline and the wash. */
  color: string
  children: ReactNode
}) {
  return (
    <ExternalLink
      href={href}
      className="wr-ilink blk"
      hideArrow
      style={{ "--brand": color } as CSSProperties}
    >
      {/* A 32px favicon drawn at 16: nothing for next/image to do. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={icon}
        alt=""
        width={16}
        height={16}
        className="wr-ilink__icon"
        loading="lazy"
        decoding="async"
      />
      <span className="blk-w">{children}</span>
    </ExternalLink>
  )
}
