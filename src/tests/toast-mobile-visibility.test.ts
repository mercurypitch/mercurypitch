import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/*
 * REQ-TMV-001..003 — Toast & Banner Mobile Visibility
 *
 * These tests statically verify the CSS source files contain the required
 * mobile-viewport rules so toasts and the verify-email banner are never
 * occluded by the bottom tab bar.  We parse the raw CSS because the JSDOM
 * test environment does not evaluate CSS modules into computed styles.
 */

const NOTIFICATIONS_CSS = readFileSync(
  resolve(__dirname, '../styles/Notifications.module.css'),
  'utf-8',
)

const BANNER_CSS = readFileSync(
  resolve(__dirname, '../components/account/VerifyEmailBanner.module.css'),
  'utf-8',
)

/** Extract the body of the first `@media (max-width: …)` block whose
 *  breakpoint is at most `maxPx`. Handles single-level nesting only. */
function extractMobileBlock(css: string, maxPx: number): string {
  const re = new RegExp(`@media\\s*\\(max-width:\\s*(\\d+)px\\)\\s*\\{`, 'g')
  let m: RegExpExecArray | null
  while ((m = re.exec(css)) !== null) {
    const bp = parseInt(m[1], 10)
    if (bp > maxPx) continue
    // Walk braces to find matching close.
    let depth = 1
    let i = re.lastIndex
    while (i < css.length && depth > 0) {
      if (css[i] === '{') depth++
      else if (css[i] === '}') depth--
      i++
    }
    return css.slice(re.lastIndex, i - 1)
  }
  return ''
}

describe('REQ-TMV-001 — Mobile toast container respects tab bar clearance', () => {
  const block = extractMobileBlock(NOTIFICATIONS_CSS, 768)

  it('has a max-width 768px media query for the notification container', () => {
    expect(block).toBeTruthy()
  })

  // The stack stands on its floor: the tab bar, or the cookie consent banner
  // while it is open and taller. The banner sits at the top of the page's
  // z-order, so a toast raised under it was never seen
  // (src/e2e/toast-above-consent-banner.spec.ts).
  it('stands on the tab bar or the consent banner, whichever is taller', () => {
    // [\s\S] so the match survives Prettier wrapping the max() value.
    expect(block).toMatch(
      /--toast-floor\s*:\s*max\([\s\S]*?--tabbar-total[\s\S]*?--consent-banner-space[\s\S]*?\)/,
    )
  })

  // The confirm-email pill is the layer under the toasts, and publishes its
  // room while it is pinned (lib/foot-space.ts). A toast drew over 56 px of
  // it on Karaoke Night at 390x844 before the floor counted it.
  it('stands on the confirm-email pill too', () => {
    expect(block).toMatch(
      /--toast-floor\s*:\s*max\([\s\S]*?--verify-banner-space[\s\S]*?\)/,
    )
  })

  // The first visit's card, rooms and doors are the layer a new visitor has
  // there (src/e2e/toast-clear-of-first-visit.spec.ts).
  it("stands on the first visit's controls too", () => {
    expect(block).toMatch(
      /--toast-floor\s*:\s*max\([\s\S]*?--first-visit-space[\s\S]*?\)/,
    )
  })

  // With the cookie question open in a low window the layers were taller than
  // the window, and the stack's height came out at 0.
  it('keeps room for one notice however much the layers take', () => {
    expect(block).toMatch(
      /--toast-foot\s*:\s*min\(\s*var\(--toast-floor\),\s*calc\(100dvh - env\(safe-area-inset-top\) - 4\.6rem\)\s*\)/,
    )
  })

  // `bottom` reads the cap through a var(), so a browser without dvh would
  // lose the whole declaration, and every notice with it.
  it('stands on the plain floor in a browser without dvh', () => {
    expect(block).toMatch(
      /@supports not \(height: 1dvh\) \{\s*\.notificationContainer \{\s*--toast-foot\s*:\s*var\(--toast-floor\);/,
    )
  })

  it('sets max-height using the toast floor', () => {
    expect(block).toMatch(/max-height\s*:[\s\S]*?--toast-foot/)
  })

  it('uses dynamic viewport height (dvh)', () => {
    expect(block).toMatch(/100dvh/)
  })

  // The header is full width on a phone, so a toast anchored to the top hides
  // the menu, the wordmark, the mic and the account chip at once — the whole
  // of the app's chrome, none of it tappable while the toast is up.
  //
  // Below the header is not the fix: that lands on the top row of page
  // content, and toasts carry buttons. On the piano page the tour prompt's
  // "Start tour" covered the Piano Room chip exactly, so a tap meant for the
  // room started a tour instead — src/e2e/room-chip-busy.spec.ts catches it.
  // The bottom edge is the strip a phone already reserves for chrome.
  it('anchors to the bottom, not the top', () => {
    expect(block).toMatch(/top\s*:\s*auto/)
    expect(block).toMatch(/bottom\s*:[\s\S]*?--toast-foot/)
  })

  // Two specs pin this from opposite ends of the screen: room-chip-busy taps
  // a chip near the top, stem-mixer-controls hit-tests the music level at the
  // bottom. Both read the toast as the element at the point unless its body is
  // transparent to hit-testing.
  it('lets taps reach the control the toast is sitting on', () => {
    expect(block).toMatch(/\.notification\s*\{[^}]*pointer-events\s*:\s*none/)
  })

  it('keeps the toast own buttons pressable', () => {
    expect(block).toMatch(
      /\.notification button\s*\{[^}]*pointer-events\s*:\s*auto/,
    )
  })

  it('does not anchor to the top edge at all', () => {
    // A leftover `top` alongside `bottom` stretches the container over the
    // whole screen, which puts a toast back on the chrome by a different route.
    expect(block).not.toMatch(/top\s*:\s*calc/)
  })
})

describe('REQ-TMV-002 — Overflowing toasts are scrollable', () => {
  const block = extractMobileBlock(NOTIFICATIONS_CSS, 768)

  it('enables vertical scrolling', () => {
    expect(block).toMatch(/overflow-y\s*:\s*auto/)
  })

  it('contains scroll overscroll behaviour', () => {
    expect(block).toMatch(/overscroll-behavior\s*:\s*contain/)
  })
})

describe('REQ-TMV-003 — Banner sits above the tab bar on mobile', () => {
  const block = extractMobileBlock(BANNER_CSS, 600)

  it('has a max-width 600px media query for the banner', () => {
    expect(block).toBeTruthy()
  })

  // The floor is the tab bar's room, or the cookie banner's while it is
  // open and taller: the banner sits at the top of the page's z-order and
  // covered the pill's Resend and Dismiss (src/e2e/toast-above-confirm-bar).
  it('stands on the tab bar or the consent banner, whichever is taller', () => {
    expect(block).toMatch(
      /--verify-floor\s*:\s*max\([\s\S]*?--tabbar-total[\s\S]*?--consent-banner-space[\s\S]*?\)/,
    )
    expect(block).toMatch(/bottom\s*:\s*var\(--verify-floor\)/)
  })

  it('caps height so buttons remain visible', () => {
    expect(block).toMatch(/max-height\s*:[\s\S]*?--verify-floor/)
  })

  it('enables vertical scrolling for long content', () => {
    expect(block).toMatch(/overflow-y\s*:\s*auto/)
  })
})

describe('The desktop confirm-email pill stands on the consent banner', () => {
  // Outside the phone block: the pill is pinned bottom-centre at every width
  // on Karaoke Night and on a desktop studio, where the banner sits too.
  const base = BANNER_CSS.slice(BANNER_CSS.indexOf('.banner {')).slice(0, 1200)

  it('floors at the banner while it is open', () => {
    expect(base).toMatch(
      /--verify-floor\s*:\s*max\(\s*18px\s*,\s*calc\(var\(--consent-banner-space, 0px\) \+ 8px\)\s*\)/,
    )
    expect(base).toMatch(/bottom\s*:\s*var\(--verify-floor\)/)
  })
})

/*
 * The toast used to be a two-row grid with an uppercase heading, a gradient
 * wash and a glowing left accent bar. These pin the plain version: one row, no
 * stripe, no severity-derived heading.
 */
describe('Toast is a plain single-row rectangle', () => {
  it('lays out in one flex row, not a stacked grid', () => {
    const notif = NOTIFICATIONS_CSS.slice(
      NOTIFICATIONS_CSS.indexOf('.notification {'),
    ).slice(0, 900)
    expect(notif).toMatch(/display:\s*flex/)
    expect(notif).not.toMatch(/grid-template-areas/)
  })

  it('has no left accent bar', () => {
    expect(NOTIFICATIONS_CSS).not.toMatch(/\.notification::before/)
  })

  it('keeps the action button on the message row', () => {
    const action = NOTIFICATIONS_CSS.slice(
      NOTIFICATIONS_CSS.indexOf('.actionBtn {'),
    ).slice(0, 400)
    expect(action).not.toMatch(/grid-area/)
    expect(action).not.toMatch(/margin-top/)
  })

  it('sizes a title prefix the same as the message it prefixes', () => {
    const size = (selector: string): string => {
      const block = NOTIFICATIONS_CSS.slice(
        NOTIFICATIONS_CSS.indexOf(selector),
      ).slice(0, 400)
      return /font-size:\s*([^;]+);/.exec(block)?.[1].trim() ?? ''
    }
    expect(size('.notificationBody > strong')).toBe(size('.notificationText'))
  })
})

// A page's bar can stand high up: Piano's does over the open cookie question,
// and the stack on it came out 5 px high at 568x320
// (src/e2e/piano-phone-stage-notices.spec.ts).
describe('REQ-TMV-004 — Notices on a phone on its side', () => {
  const block = NOTIFICATIONS_CSS.slice(
    NOTIFICATIONS_CSS.indexOf(
      '@media (pointer: coarse) and (orientation: landscape) and (max-height: 500px)',
    ),
    NOTIFICATIONS_CSS.indexOf('@media (prefers-reduced-motion'),
  )

  it("stands on the page's bar as far as one notice still fits over it", () => {
    expect(block).toMatch(
      /--toast-dock\s*:\s*min\(\s*var\(--page-dock-space, 0px\),\s*calc\(100dvh - [^;]*\)\s*\);/,
    )
    expect(block).toMatch(
      /--toast-floor\s*:\s*max\([^;]*var\(--toast-dock\)[^;]*\);/,
    )
  })

  // As for the upright phone above: `bottom` reads it through a var().
  it('stands on the whole bar in a browser without dvh', () => {
    expect(block).toMatch(
      /@supports not \(height: 1dvh\) \{\s*\.notificationContainer \{\s*--toast-dock\s*:\s*var\(--page-dock-space, 0px\);/,
    )
  })
})
