import { placeholderMatches } from "../lib/content/placeholder"
import { expect, test } from "./fixtures"
import { PAGES, POST_SLUGS, STORY_SLUGS } from "./helpers"

/**
 * No bracket placeholder (`[` and a capital letter, such as
 * `[CONFIRM THE BACKEND STACK]`) reaches a visitor or a machine: not in a
 * page, not in a markdown mirror, not in `/llms.txt` or `/llms-full.txt`.
 * The open questions live in docs/v4-build/PLACEHOLDERS.md. Markdown links
 * (`[Text](url)`) are fine; `<script>` blocks are skipped, since JSON and
 * the RSC payload legitimately hold arrays. A post's draft slots
 * (`.wr-draft`, `app/components/writing/Draft.tsx`) are skipped too: they
 * show the owner where his input goes, and a production build with one
 * left fails (`loadPosts`, `lib/content`).
 */

const MIRRORS = [
  "/",
  "/work",
  "/writing",
  "/mentoring",
  "/about",
  "/cv",
  "/press",
].map((p) => (p === "/" ? "/index.md" : `${p}.md`))
const STORY_MIRRORS = [
  ...STORY_SLUGS.map((s) => `/work/${s}.md`),
  ...POST_SLUGS.map((s) => `/writing/${s}.md`),
]

function holds(body: string): string[] {
  return placeholderMatches(
    body
      .replace(/<script\b[\s\S]*?<\/script>/gi, "")
      .replace(/<aside class="wr-draft"[\s\S]*?<\/aside>/gi, "")
  )
}

for (const path of [
  ...PAGES,
  ...MIRRORS,
  ...STORY_MIRRORS,
  "/llms.txt",
  "/llms-full.txt",
]) {
  test(`${path} holds no bracket placeholder`, async ({ request }) => {
    const res = await request.get(path)
    expect(res.status(), `${path} status`).toBe(200)
    expect(holds(await res.text())).toEqual([])
  })
}
