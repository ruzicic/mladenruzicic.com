"use client"

import { useEffect } from "react"

/**
 * nauvid's 3D mark, live, a few times in a row: the same canvas script as
 * nauvid.com/brand (`public/writing/nauvid-mcp/nv3d.js`, copied from
 * nauvid's web/landing-v2/assets/nv3d.js). The script draws every
 * `canvas[data-mark3d]` on the page when it runs, so it is added on mount
 * and taken away on unmount (client-side navigation runs it again).
 * In MDX: `<RobotMarks states={["look", "write", "think", "listen"]} />`.
 * The mirrors turn it into a link to nauvid.com/brand (`postMarkdown`).
 */
const SRC = "/writing/nauvid-mcp/nv3d.js"

export function RobotMarks({
  states,
  size = 72,
}: {
  /** One mark per state: idle, look, write, think, listen, speak, done, error, sleep. */
  states: string[]
  /** The mark's size; the canvas is 1.5 times it, in CSS px. */
  size?: number
}) {
  useEffect(() => {
    const s = document.createElement("script")
    s.src = SRC
    s.async = true
    document.body.appendChild(s)
    return () => {
      s.remove()
    }
  }, [])
  /* The script sizes each canvas only when it comes into view; until then a
   * canvas is the browser's 300 by 150, wider than a cell on a phone. */
  const px = Math.round(size * 1.5)
  return (
    <figure className="wr-figure wr-robots" aria-label="nauvid's mark, live, in a few of its states">
      <div className="wr-robots__row">
        {states.map((st) => (
          <div className="wr-robots__cell" key={st}>
            <canvas
              data-mark3d
              data-size={size}
              data-state={st}
              aria-hidden="true"
              width={px}
              height={px}
              style={{ width: px, height: px }}
            />
            <span className="wr-robots__label">{st}</span>
          </div>
        ))}
      </div>
    </figure>
  )
}
