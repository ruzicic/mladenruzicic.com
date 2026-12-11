import type { ComponentPropsWithoutRef } from "react"
import * as runtime from "react/jsx-runtime"
import Link from "next/link"
import { evaluate } from "@mdx-js/mdx"

import "@/app/styles/writing.css"

import { ExternalLink } from "@/app/components/primitives/ExternalLink"

import { Draft } from "./Draft"
import { IconLink } from "./IconLink"
import { MarkEmbed } from "./MarkEmbed"
import { NauvidEmbed } from "./NauvidEmbed"
import { RobotMarks } from "./RobotMarks"
import { PostFigure } from "./PostFigure"

/**
 * A link in a post: another site opens in a new tab with the site's arrow
 * (`ExternalLink`); a path on this site is a plain `next/link`.
 */
function PostLink({ href = "", children }: ComponentPropsWithoutRef<"a">) {
  if (/^https?:\/\//.test(href))
    return (
      <ExternalLink href={href} className="wr-a">
        {children}
      </ExternalLink>
    )
  return (
    <Link href={href} className="wr-a">
      {children}
    </Link>
  )
}

/**
 * A post's MDX body, compiled on the server when the page is prerendered
 * (`@mdx-js/mdx`), so no MDX reaches the browser. The components a post
 * may use: `Figure`, `Draft`, `IconLink`, `MarkEmbed`, `NauvidEmbed`, `RobotMarks`.
 */
export async function PostBody({ body }: { body: string }) {
  const { default: Content } = await evaluate(body, {
    ...runtime,
    baseUrl: import.meta.url,
  })
  return (
    <div className="wr-body">
      <Content
        components={{
          a: PostLink,
          Draft,
          Figure: PostFigure,
          IconLink,
          MarkEmbed,
          NauvidEmbed,
          RobotMarks,
        }}
      />
    </div>
  )
}
