"use client"

import { useRef, type PointerEvent } from "react"

import { Popover } from "@/app/components/primitives/Popover"

/** How long the note stays after the pointer leaves the word. */
const GRACE_MS = 150

/**
 * One annotated word in a panel paragraph (`term` in content; nauvid's
 * "dogfooding"): a quiet dotted underline that says there is more, and a
 * small note. Built on the `Popover` primitive: a mouse opens it on hover,
 * the keyboard on focus, a tap opens it and a tap elsewhere or Escape
 * closes it. The word is a real button named by its text, and the note
 * also describes it, so a screen reader hears it without opening anything.
 */
export function StoryTerm({ word, note }: { word: string; note: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)

  const panel = () =>
    ref.current?.parentElement?.querySelector<HTMLElement>(
      `#${ref.current.dataset.panel}`
    ) ?? null
  const show = () => {
    window.clearTimeout(timer.current)
    const p = panel()
    if (p && !p.matches(":popover-open")) p.showPopover()
  }
  const hide = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const p = panel()
      if (p?.matches(":popover-open")) p.hidePopover()
    }, GRACE_MS)
  }
  const mouse = (e: PointerEvent) => e.pointerType === "mouse"

  return (
    <span className="cs-term-wrap">
      <Popover
        as="span"
        side="above"
        className="cs-term-tip"
        trigger={(p) => (
          <span ref={ref} data-panel={p.popoverTarget} className="cs-term-in">
            <button
              type="button"
              {...p}
              // A click or tap only ever opens it: hover has usually opened
              // it already, and a toggle would close it under the pointer.
              popoverTargetAction="show"
              aria-describedby={p.popoverTarget}
              className="cs-term"
              onPointerEnter={(e) => mouse(e) && show()}
              onPointerLeave={(e) => mouse(e) && hide()}
              onFocus={show}
              onBlur={hide}
            >
              {word}
            </button>
          </span>
        )}
      >
        {note}
      </Popover>
    </span>
  )
}
