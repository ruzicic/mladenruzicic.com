import { defineDiagrams } from "@/lib/content/schema-diagrams"

/**
 * The nauvid diagrams (design "nauvid case study · mladenruzicic.com",
 * nauvid.com/c/dP2hGgKTsT, 29 Nov 2026). Captions and text alternatives are
 * the approved copy, word for word (docs: the career sources,
 * nauvid-case-study/copy.md, "Column"); titles, leads and the words inside
 * the drawings are the design's. Sample data, as the design's notes say:
 * the version numbers, the height and the comment counts in the tool call,
 * and versions 7 and 8 in "Comments that hold". "Agent 1" to "Agent 4" stay
 * as drawn. Every figure (69, 98.7%, 2,663, the dates and times) is from
 * the case study's sources.
 */
export const NAUVID_DIAGRAMS = defineDiagrams("content/diagrams/nauvid.ts", [
  {
    id: "nauvid/loop",
    form: "lanes",
    accent: true,
    title: "The loop",
    lead: "The agent designs. People prompt, point and decide.",
    caption:
      "A person asks, the agent makes the screens, a person points at one element, the agent fixes it. Every save is a version.",
    alt: "A flow in three lanes, Person, nauvid and Agent. The person prompts. The agent makes the screens through MCP. They appear on the canvas as live HTML. The person comments on one element and mentions the agent. The agent sees the mention on its next run, fixes that element and replies. nauvid saves a new version.",
    lanes: { person: "Person", system: "nauvid", agent: "Agent" },
    steps: [
      {
        who: "person",
        title: "Asks for a screen, in plain words",
        short: "Asks",
      },
      {
        who: "agent",
        title: "Makes a real HTML page, through MCP",
        short: "Makes the page",
      },
      {
        who: "system",
        title: "Shows it live on the shared canvas",
        short: "Shows it live",
      },
      {
        who: "person",
        title: "Comments on one element",
        short: "Comments",
        pin: true,
      },
      {
        who: "agent",
        title: "Sees it on its next run, fixes that element",
        short: "Fixes it",
      },
      {
        who: "system",
        title: "Saves a new version, keeps the old one",
        short: "New version",
      },
    ],
  },
  {
    id: "nauvid/tool-call",
    form: "exchange",
    accent: true,
    title: "One tool call",
    lead: "A mistake comes back as something the agent can fix on its own.",
    caption:
      "A wrong input comes back as an error the agent can fix on its own. A save answers with a few facts, never the page it was just sent.",
    alt: "An exchange between an agent and nauvid. The agent calls a tool with an input that does not exist. nauvid answers with an error that names the accepted inputs. The agent calls again, correctly. nauvid answers with the new version number and the comment counts.",
    messages: [
      {
        from: "agent",
        label: "The agent calls",
        code: 'edit_artboard { base_version: 7,\n  text: "Start free" }',
        mark: "text",
      },
      {
        from: "system",
        label: "nauvid answers",
        code: 'bad_request: unknown argument "text".\nAccepted: edits, old_text, new_text',
      },
      {
        from: "agent",
        label: "The agent calls again",
        code: "edit_artboard { base_version: 7,\n  edits: [{ old_text, new_text }] }",
      },
      {
        from: "system",
        label: "nauvid answers with facts, not the page",
        code: "{ version: 8, content_height: 1840,\n  comments: { open: 2, outdated: 0 } }",
      },
    ],
  },
  {
    id: "nauvid/anchors",
    form: "anchors",
    accent: true,
    title: "Comments that hold",
    lead: "The agent rewrites the page. The comment stays on its button.",
    caption:
      "When an agent rewrites a page, each comment looks for its element by id, then by where it sits, then by its text. If it finds nothing, it says so.",
    alt: "Two versions of one page side by side. The agent has moved things around in the second, and the comment pin is still on the same button. Below: by id, then by selector, then by text, otherwise marked outdated. 98.7% stay on the right element, none on a wrong one.",
    before: "Version 7",
    after: "Version 8",
    afterNote: ", rewritten by the agent",
    button: "Start free",
    pin: "1",
    figure: "98.7%",
    figureLines: ["stay on the right element", "None land on a wrong one"],
    steps: ["1 by id", "2 by selector", "3 by text"],
    otherwise: "or marked outdated",
  },
  {
    id: "nauvid/gate",
    form: "gate",
    accent: true,
    title: "The gate",
    lead: "Many hands, one way out. Nothing goes live on a red run.",
    caption:
      "Up to four agents work side by side, each in its own copy of the code. One gate runs all 2,663 tests, and only a green run goes live.",
    alt: "Four agents, each on its own line, meet at one gate that runs the type check and 2,663 tests. A green run goes on to the live product. A red run stops at the gate.",
    group: "Claude Code",
    lanes: ["Agent 1", "Agent 2", "Agent 3", "Agent 4"],
    laneNote: "own copy of the code",
    gate: {
      label: "The gate",
      figure: "2,663",
      text: "tests and a type check",
      more: ", on every deploy",
      stop: "A red run stops here",
    },
    out: "Live",
  },
  {
    id: "nauvid/trust",
    form: "rows",
    title: "Taken seriously",
    lead: "Security and data protection were a first-week job.",
    caption:
      "Hosted in Germany. Encrypted backups every hour, with a restore test every month. Agent-made pages run in a sandbox with no network. The security page also says what is missing.",
    alt: "Six rows. Hosting: Germany, backups in the EU. In transit: TLS. Backups: encrypted, the key is not on the server, hourly and daily, restore tested monthly. Tokens and keys: stored as hashes only. Agent-made pages: sandboxed on their own domain, no network. Sign-in: Google only, no passwords exist.",
    rows: [
      { label: "Hosting", text: "Germany. Backups in the EU." },
      { label: "In transit", text: "TLS" },
      {
        label: "Backups",
        text: "Encrypted, key not on the server. Hourly and daily. Restore tested monthly.",
      },
      { label: "Tokens and keys", text: "Stored as hashes only" },
      {
        label: "Agent-made pages",
        text: "Sandboxed on their own domain, no network",
      },
      { label: "Sign-in", text: "Google only. No passwords exist." },
    ],
    foot: "nauvid.com/security also says what is missing.",
  },
  {
    id: "nauvid/first-week",
    form: "figures",
    title: "First week",
    lead: "Dogfooding: five of my own projects, by 29 November 2026.",
    caption:
      "By 29 November 2026, my own five projects: 86 designs, 821 artboards, 290 comments.",
    alt: "Three figures side by side: 86 designs, 821 artboards, 290 comments, with the line “By 29 November 2026, my own projects”.",
    figures: [
      { figure: "86", label: "designs" },
      { figure: "821", label: "artboards" },
      { figure: "290", label: "review comments", short: "comments" },
    ],
    foot: "By 29 November 2026 · my own projects",
  },
  {
    id: "nauvid/six-days",
    form: "days",
    title: "Six days",
    lead: "5 days and 21 hours from the first commit to live billing.",
    caption:
      "22 to 28 November 2026. The first commit was on Sunday at 11:58. Billing went live the next Saturday at 09:35.",
    alt: "A line across seven days. Sunday 22 November: first commit, and by the evening agents connect, comment threads work and every page has a version history. Monday 23: publish, embed and remix. Wednesday 25: out of beta. Saturday 28, 09:35: billing live.",
    days: [
      "Sun 22",
      "Mon 23",
      "Tue 24",
      "Wed 25",
      "Thu 26",
      "Fri 27",
      "Sat 28",
    ],
    moments: [
      {
        // 11:58 on the first day.
        at: 0.5,
        side: "up",
        when: "Sun 22 Nov, 11:58",
        title: "First commit",
        note: "By the evening: agents connect, comments work, every page has a history.",
      },
      // No time of day is drawn for these two; placed as the design does.
      {
        at: 1.67,
        side: "down",
        when: "Mon 23 Nov",
        title: "Publish, embed, remix",
      },
      { at: 3.78, side: "up", when: "Wed 25 Nov", title: "Out of beta" },
      // 09:35 on the seventh day.
      {
        at: 6.4,
        side: "down",
        when: "Sat 28 Nov, 09:35",
        title: "Billing live",
      },
    ],
  },
])
