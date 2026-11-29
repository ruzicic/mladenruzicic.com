import type { CSSProperties, ReactNode } from "react"

import type { DiagramData, DiagramOf } from "@/lib/content/schema-diagrams"

import { Head, Lead, Sr } from "./parts"

/**
 * The nauvid diagrams (design dP2hGgKTsT, "B1 · Case study, desktop" and
 * "C1 · Case study, phone", 29 Nov 2026): seven forms drawn for that story,
 * each a plain list, table or description list with the drawing's parts
 * `aria-hidden`. They share one frame (`Frame`): the mono title and the lead
 * at the top, the drawing centred in the room left. On the phone square the
 * title stays and the lead is read only by assistive technology, as the
 * design draws it. No motion: nothing here walks.
 */

function Frame({
  d,
  className,
  children,
}: {
  d: DiagramData
  className: string
  children: ReactNode
}) {
  return (
    <div className={`dg-body nv ${className}`}>
      <div className="nv-top">
        <Head d={d} />
        <Lead d={d} />
      </div>
      <div className="nv-main">{children}</div>
    </div>
  )
}

/* Lanes ------------------------------------------------------------------- */

const LANE_X = { person: 50, system: 150, agent: 250 } as const
const LANE_COL = { person: 1, system: 2, agent: 3 } as const

/**
 * A swimlane flowchart on a grid: each step in its lane, one row each, an
 * elbow from the foot of a step to the head of the next. The lines are
 * drawn in a 300 by 100-per-row box stretched over the grid; a step fills
 * 70% of its row, so it starts at 15 and ends at 85.
 */
export function Lanes({ d }: { d: DiagramOf<"lanes"> }) {
  const rows = d.steps.length
  const lines = d.steps.slice(0, -1).map((step, i) => {
    const from = LANE_X[step.who]
    const to = LANE_X[d.steps[i + 1].who]
    const y = i * 100
    return `M${from} ${y + 85}V${y + 100}H${to}V${y + 115}`
  })
  const laneName = (who: keyof typeof LANE_X) => d.lanes[who]
  return (
    <Frame d={d} className="nl">
      <p className="nl-heads" aria-hidden="true">
        <span className="dg-l">{d.lanes.person}</span>
        <span className="dg-l">{d.lanes.system}</span>
        <span className="dg-l">{d.lanes.agent}</span>
      </p>
      <div className="nl-grid" style={{ "--rows": rows } as CSSProperties}>
        <svg
          className="nl-lines"
          viewBox={`0 0 300 ${rows * 100}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {lines.map((p) => (
            <path key={p} d={p} />
          ))}
        </svg>
        <ol className="nl-ol">
          {d.steps.map((step, i) => (
            <li
              key={step.title}
              className="nl-n"
              data-who={step.who}
              data-pin={step.pin ? "" : undefined}
              style={
                {
                  gridColumn: LANE_COL[step.who],
                  gridRow: i + 1,
                } as CSSProperties
              }
            >
              <b aria-hidden="true">{i + 1}</b>
              <span className="nl-t">
                <Sr>{laneName(step.who)}: </Sr>
                <span className="nl-long">{step.title}</span>
                <span className="nl-short" aria-hidden="true">
                  {step.short}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Frame>
  )
}

/* Exchange ---------------------------------------------------------------- */

function marked(code: string, mark?: string): ReactNode {
  if (!mark) return code
  const at = code.indexOf(mark)
  return (
    <>
      {code.slice(0, at)}
      <u>{mark}</u>
      {code.slice(at + mark.length)}
    </>
  )
}

/** Calls and answers as code: the agent's on ink, left; the product's on paper, right. */
export function Exchange({ d }: { d: DiagramOf<"exchange"> }) {
  return (
    <Frame d={d} className="nx">
      <ol className="nx-ol">
        {d.messages.map((m) => (
          <li key={m.label} className="nx-m" data-from={m.from}>
            <p className="dg-l nx-l">{m.label}</p>
            <pre className="nx-code">
              <code>{marked(m.code, m.mark)}</code>
            </pre>
          </li>
        ))}
      </ol>
    </Frame>
  )
}

/* Anchors ----------------------------------------------------------------- */

function Wire({ after, d }: { after: boolean; d: DiagramOf<"anchors"> }) {
  const button = (
    <span className="na-btn">
      {d.button}
      <i className="na-pin">{d.pin}</i>
    </span>
  )
  return (
    <span className="na-wire" data-after={after ? "" : undefined}>
      {after ? (
        <>
          <i className="na-img" />
          <i className="na-h1" />
          <i className="na-h2" />
          {button}
        </>
      ) : (
        <>
          <i className="na-nav" />
          <i className="na-h1" />
          <i className="na-h2" />
          {button}
          <i className="na-img" />
        </>
      )}
    </span>
  )
}

/** One page in two versions, the pin on the same button; the figure; the order of the search. */
export function Anchors({ d }: { d: DiagramOf<"anchors"> }) {
  return (
    <Frame d={d} className="na">
      <div className="na-pages" aria-hidden="true">
        <span className="na-p">
          <span className="dg-l">{d.before}</span>
          <Wire after={false} d={d} />
        </span>
        <span className="na-mid">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" />
          </svg>
        </span>
        <span className="na-p">
          <span className="dg-l">
            {d.after}
            <span className="na-wide">{d.afterNote}</span>
          </span>
          <Wire after d={d} />
        </span>
      </div>
      <div className="na-foot">
        <p className="na-fig">
          <span className="na-v">{d.figure}</span>
          <span className="dg-l na-fl">
            {d.figureLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        </p>
        <ol className="na-ladder">
          {d.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
          <li data-out="">{d.otherwise}</li>
        </ol>
      </div>
    </Frame>
  )
}

/* Gate -------------------------------------------------------------------- */

/** Four lanes of work meet at one check; only a pass goes on. */
export function Gate({ d }: { d: DiagramOf<"gate"> }) {
  return (
    <Frame d={d} className="ng">
      <div className="ng-art">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {[12.5, 37.5, 62.5, 87.5].map((y) => (
            <path key={y} d={`M30 ${y}C39 ${y} 37 50 46 50`} />
          ))}
          <path d="M76 50H88" />
        </svg>
        <p className="dg-l ng-group">{d.group}</p>
        <ol className="ng-lanes">
          {d.lanes.map((lane, i) => (
            <li
              key={lane}
              className="ng-a"
              style={{ "--i": i } as CSSProperties}
            >
              <span className="ng-an">{lane}</span>
              <small className="ng-note">{d.laneNote}</small>
            </li>
          ))}
        </ol>
        <div className="ng-g">
          <p>
            <span className="dg-l ng-gl">{d.gate.label}</span>
            <span className="ng-v">{d.gate.figure}</span>
            <span className="ng-t">
              {d.gate.text}
              <span className="ng-more">{d.gate.more}</span>
            </span>
          </p>
          <p className="ng-stop">{d.gate.stop}</p>
        </div>
        <p className="ng-out">{d.out}</p>
      </div>
    </Frame>
  )
}

/* Rows -------------------------------------------------------------------- */

/** A label and a fact per line, ruled; a quiet line under them. */
export function Rows({ d }: { d: DiagramOf<"rows"> }) {
  return (
    <Frame d={d} className="nr">
      <dl className="nr-dl">
        {d.rows.map((r) => (
          <div key={r.label} className="nr-r">
            <dt className="dg-l">{r.label}</dt>
            <dd className="nr-f">{r.text}</dd>
          </div>
        ))}
      </dl>
      <p className="nr-foot">{d.foot}</p>
    </Frame>
  )
}

/* Figures ----------------------------------------------------------------- */

/** Up to three large numbers side by side, each on a rule. */
export function Figures({ d }: { d: DiagramOf<"figures"> }) {
  return (
    <Frame d={d} className="nf">
      <dl className="nf-dl">
        {d.figures.map((f) => (
          <div key={f.label} className="nf-f">
            <dt className="nf-t">
              {f.short ? (
                <>
                  <span className="nf-long">{f.label}</span>
                  <span className="nf-short" aria-hidden="true">
                    {f.short}
                  </span>
                </>
              ) : (
                f.label
              )}
            </dt>
            <dd className="nf-v">{f.figure}</dd>
          </div>
        ))}
      </dl>
      <p className="dg-l nf-foot" aria-hidden="true">
        {d.foot}
      </p>
    </Frame>
  )
}

/* Days -------------------------------------------------------------------- */

/**
 * A week on a line: the days under it, the moments above and below, the
 * stretch from the first moment to the last drawn heavier. On the phone
 * square it stands upright, one moment under the other.
 */
export function Days({ d }: { d: DiagramOf<"days"> }) {
  const n = d.days.length
  const pos = (at: number) => `${((at / n) * 100).toFixed(2)}%`
  const first = d.moments[0].at
  const last = d.moments[d.moments.length - 1].at
  return (
    <Frame d={d} className="nd">
      <div className="nd-art">
        <span className="nd-line" aria-hidden="true" />
        <span
          className="nd-run"
          aria-hidden="true"
          style={{ "--from": pos(first), "--to": pos(last) } as CSSProperties}
        />
        <p className="nd-days" aria-hidden="true">
          {d.days.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </p>
        <ol className="nd-ol">
          {d.moments.map((m, i) => {
            const end = i === d.moments.length - 1
            return (
              <li
                key={m.title}
                className="nd-m"
                data-side={m.side}
                data-end={end ? "" : undefined}
                style={{ "--at": pos(m.at) } as CSSProperties}
              >
                <span className="dg-l">{m.when}</span>
                <span className="nd-t">{m.title}</span>
                {m.note && <span className="nd-d">{m.note}</span>}
              </li>
            )
          })}
        </ol>
      </div>
    </Frame>
  )
}
