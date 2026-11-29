import { test as base } from "@playwright/test"

/**
 * Every spec imports `test` from here (and everything else Playwright
 * exports, unchanged). The one addition: a live nauvid design (`embed`,
 * /work/nauvid) is never loaded from nauvid.com. Every request to nauvid's
 * hosts gets a tiny local document instead, so the suite does not depend on
 * another site being reachable, fast or quiet (on a CI runner it logged a
 * console error that a desktop never sees).
 *
 * `tests/embed-live.spec.ts` turns this off (`liveNauvid`) and checks the
 * real embed; it runs only with `NAUVID_LIVE=1`.
 */

const STUB = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>nauvid embed (test stub)</title></head><body style="margin:0;background:#f8f8f6"></body></html>`

export const test = base.extend<{ liveNauvid: boolean; stubNauvid: void }>({
  liveNauvid: [false, { option: true }],
  stubNauvid: [
    async ({ context, liveNauvid }, use) => {
      if (!liveNauvid) {
        const stub = (
          route: Parameters<Parameters<typeof context.route>[1]>[0]
        ) =>
          route.fulfill({
            status: 200,
            contentType: "text/html; charset=utf-8",
            body: STUB,
          })
        await context.route(/^https:\/\/([a-z0-9-]+\.)?nauvid\.com\//, stub)
        await context.route(
          /^https:\/\/([a-z0-9-]+\.)?nauvidusercontent\.com\//,
          stub
        )
      }
      await use()
    },
    { auto: true },
  ],
})

export * from "@playwright/test"
