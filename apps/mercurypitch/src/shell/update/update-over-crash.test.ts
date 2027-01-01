// ============================================================
// The update screen over the crash screen, when both could show
// ============================================================
//
// A build the API refuses and an error the app cannot go on from can meet:
// a refused build is old, and a call the API refuses can be what broke. The
// update screen is on top, because it is the one way on. The crash card's
// Reload App starts the same build, which the next check refuses again, and
// its Reset App Data would clear the settings and the practice history that
// the update keeps. Without a block the update screen draws nothing, and the
// crash card is what shows, as before.
//
// Both are fixed layers in the document's own stacking: the crash card is
// drawn inside #root, with <App />, and the update screen in the shell's
// portal to <body>. So their z-indexes decide, and these are read off the
// stylesheets the bundle carries. A browser walk of the built app checks the
// same thing with a point on the screen.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), 'utf8')

const SHELL_CSS = read('../shell.css')
const CRASH_CSS = read('../../../../../src/components/CrashModal.module.css')
const KIT_CSS = read('../../../../../src/styles/mobile-kit.css')
const NATIVE_SHELL = read('../NativeShell.tsx')

/** The declarations of the first rule for `selector` in `css`. */
function rule(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`)
  expect(start, `no rule for ${selector}`).toBeGreaterThan(-1)
  return css.slice(start, css.indexOf('}', start))
}

/** A whole number a custom property is set to in `css`. */
function token(css: string, name: string): number {
  const match = new RegExp(`${name}:\\s*(\\d+);`, 'u').exec(css)
  expect(match, `no ${name}`).not.toBeNull()
  return Number(match![1])
}

describe('the update screen and the crash screen', () => {
  it('stands the update screen over the crash card, the notices and every sheet, under the always-on-top band', () => {
    const update = rule(SHELL_CSS, '.mp-update')
    const crash = rule(CRASH_CSS, '.crashModalOverlay')
    const crashZ = Number(/z-index:\s*(\d+)/u.exec(crash)![1])
    const updateZ = token(SHELL_CSS, '--z-update')

    expect(update).toMatch(/position:\s*fixed/u)
    expect(update).toMatch(/inset:\s*0/u)
    expect(update).toMatch(/z-index:\s*var\(--z-update\)/u)
    expect(crash).toMatch(/position:\s*fixed/u)
    expect(updateZ).toBeGreaterThan(crashZ)
    expect(updateZ).toBeGreaterThan(token(KIT_CSS, '--z-toast'))
    expect(updateZ).toBeLessThan(2_147_483_000)
  })

  it('draws the update screen last in the shell, outside the app the crash card is drawn in', () => {
    const notices = NATIVE_SHELL.indexOf('<NoticeHost />')
    const screen = NATIVE_SHELL.indexOf('<UpdateRequired />')
    const rootEnd = NATIVE_SHELL.indexOf('</ShellRoot>')

    expect(notices).toBeGreaterThan(-1)
    expect(screen).toBeGreaterThan(notices)
    expect(screen).toBeLessThan(rootEnd)
    // Nothing of the shell's is drawn after it.
    expect(
      NATIVE_SHELL.slice(screen + '<UpdateRequired />'.length, rootEnd),
    ).not.toMatch(/<[A-Z]/u)
  })

  it('keeps its way out in view when the words are taller than the screen: they scroll, the button does not', () => {
    const alert = rule(SHELL_CSS, '.mp-update__alert')
    const words = rule(SHELL_CSS, '.mp-update__alert .mp-alert__body')

    expect(alert).toMatch(/display:\s*flex/u)
    expect(alert).toMatch(/flex-direction:\s*column/u)
    expect(alert).toMatch(/max-height:\s*100%/u)
    expect(words).toMatch(/min-height:\s*0/u)
    expect(words).toMatch(/overflow-y:\s*auto/u)
    expect(rule(SHELL_CSS, '.mp-update')).not.toMatch(/overflow/u)
  })

  it('shows nothing of the app behind it: its layer is opaque, the app’s own background', () => {
    const update = rule(SHELL_CSS, '.mp-update')

    expect(update).toMatch(/background:\s*var\(--bg-primary\)/u)
  })
})
