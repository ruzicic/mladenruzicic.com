import {
  parseOrThrow,
  writingPageSchema,
  type WritingPage,
} from "@/lib/content/schema"

/**
 * `/writing`: the posts, newest first (owner, 6 Dec 2026: "/writing is
 * fine. prepare its root/hub page as well + footer link"). The posts
 * themselves are `content/writing/*.mdx`. The description is a proposal.
 */
export const WRITING_PAGE: WritingPage = parseOrThrow(
  writingPageSchema,
  {
    seo: {
      title: "Writing",
      description:
        "Posts by Mladen Ružičić on building products with AI agents: what was built, what broke and what the numbers said.",
    },
    title: "Writing",
    listLabel: "Posts, newest first",
  },
  "content/pages/writing.ts"
)
