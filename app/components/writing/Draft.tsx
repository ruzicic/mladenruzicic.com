import type { ReactNode } from "react"

/**
 * An open slot in a post that is not out yet: the owner's own words, a
 * video or an embed still to come. A dashed note in the text column, so he
 * sees where his input goes. Used inline in the MDX
 * (`<Draft>[HIS VIEW: …]</Draft>`); delete the block when the slot is
 * filled. The mirrors drop every `<Draft>` (`withoutDrafts`), and a
 * production build with one left fails (`loadPosts`, `lib/content`).
 */
export function Draft({ children }: { children: ReactNode }) {
  return (
    <aside className="wr-draft" aria-label="Draft note">
      <span className="wr-draft__label">Draft</span>
      <div className="wr-draft__text">{children}</div>
    </aside>
  )
}
