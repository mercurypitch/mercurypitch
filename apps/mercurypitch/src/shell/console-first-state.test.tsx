// ============================================================
// A test build starts with the console folded away
// ============================================================
//
// A fresh test build opened with the portable console's bar along the
// bottom of the screen, over the first run's "Your voice stays on this
// phone." and the rail's labels, so the owner and the testers never saw the
// first run the way a singer does. It starts minimized now, as its dot
// alone, and keeps capturing from the first line. Only the first state
// changed: a tester who opens it gets it open on the next launch, as
// before, and the Developer screen's switch still takes even the dot away.
// A store build carries no console at all (floating-console-build.test.ts,
// scripts/assert-no-portable-console.mjs).
//
// The native entry is main.tsx, which cannot be imported here, so the
// options it starts the console with are read from its source and handed
// to the same setupPortableConsole it calls.

import { fireEvent } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setupPortableConsole } from '@/components/PortableConsole'
import { portableConsoleEntries, portableConsoleVisible, recordPortableConsole, resetPortableConsoleForTests, } from '@/lib/portable-console'
// As text: the entry runs the whole app when it is imported.
import MAIN from '../main.tsx?raw'

/** A block of main.tsx behind the console flag: from its `if` to the brace
 *  that closes it at the margin (as in floating-console-build.test.ts). */
const FLAG_BLOCK =
  /^if \(import\.meta\.env\.VITE_PORTABLE_CONSOLE === 'true'\) \{\n[\s\S]*?^\}/gmu

/** The console's host on <body> (PortableConsole.tsx). */
const HOST_ID = 'mp-portable-console'
/** The tester's choice, open or minimized, kept across launches. */
const VISIBLE_KEY = 'mp:portableConsole'
/** The Developer screen's Show the debug console switch. */
const ON_SCREEN_KEY = 'mp:portableConsole:onScreen'

/** What the native entry passes to setupPortableConsole, as written. */
function entryOptions(): string {
  const calls = (MAIN.match(FLAG_BLOCK) ?? []).flatMap((block) => [
    ...block.matchAll(/setupPortableConsole\(([^)]*)\)/gu),
  ])
  // One call, inside the flag: the parser still matches main.tsx.
  expect(calls).toHaveLength(1)
  return calls[0][1]
}

/** A launch of a test build: the console set up as the native entry does. */
function launch(): void {
  const minimised = /\bminimised:\s*true\b/u.test(entryOptions())
  setupPortableConsole({ minimised })
}

/** Gone, as a new launch finds it: the host, the capture, the panel's state. */
function quit(): void {
  document.getElementById(HOST_ID)?.remove()
  resetPortableConsoleForTests()
}

const bar = () => document.querySelector('[data-testid="portable-console"]')
const dot = () =>
  document.querySelector<HTMLButtonElement>(
    '[data-testid="portable-console-handle"]',
  )

beforeEach(() => {
  quit()
  localStorage.clear()
})

afterEach(() => {
  quit()
  localStorage.clear()
})

describe('the console on a fresh test build', () => {
  it('starts minimized: its dot, and no bar over the screen', () => {
    launch()

    expect(bar()).toBeNull()
    expect(dot()).not.toBeNull()
    expect(portableConsoleVisible()).toBe(false)
  })

  it('keeps capturing while it is folded away, and the dot counts it', () => {
    launch()
    recordPortableConsole('warn', ['heard while minimized'])

    expect(portableConsoleEntries().map((entry) => entry.text)).toContain(
      'heard while minimized',
    )
    expect(dot()?.textContent).toBe('1')
  })

  it("keeps a tester's choice: opened once, it opens on the next launch", () => {
    launch()
    const handle = dot()
    if (handle === null) throw new Error('no console dot on a fresh launch')
    fireEvent.click(handle)
    expect(bar()).not.toBeNull()

    quit()
    launch()

    expect(localStorage.getItem(VISIBLE_KEY)).toBe('1')
    expect(bar()).not.toBeNull()
  })

  it("still draws nothing at all once the Developer screen's switch is off", () => {
    localStorage.setItem(ON_SCREEN_KEY, '0')

    launch()

    expect(bar()).toBeNull()
    expect(dot()).toBeNull()
  })
})
