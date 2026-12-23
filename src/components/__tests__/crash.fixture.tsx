// ============================================================
// The crash screen in each of its states, for its copy tests
// ============================================================
//
// The screen a singer meets when the app has fallen over, with the log it
// opens in place. The tests of its English and of its words in the
// pseudo-language both mount it from here.

import { fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { vi } from 'vitest'
import { APP_VERSION } from '@/lib/defaults'
import { setAppError } from '@/stores/app-store'
import { addConsoleLog, clearConsoleLogs } from '@/stores/console-store'
import { saidIn } from '@/tests/helpers/said-in'
import { CrashModal } from '../CrashModal'

/** What fell over, in the words of the code that threw it. */
export const THROWN = 'song.beats is undefined'
export const STACK = `TypeError: ${THROWN}\n    at drawSong (song.ts:12:3)`

/** The crash, with the stack the browser kept of it, or none. */
export function crashed(stack: string | undefined = STACK): void {
  const error = new TypeError(THROWN)
  error.stack = stack
  setAppError({ error, time: new Date(2026, 0, 5, 14, 3, 27).getTime() })
}

/** What the singer's own machine makes of the crash's time and the app's. */
export const OWN = {
  time: new Date(2026, 0, 5, 14, 3, 27).toLocaleTimeString(),
  version: APP_VERSION,
}

/** The screen, over nothing or over the page that fell. */
export function openCrash(page?: () => JSX.Element): HTMLElement {
  return render(() => (
    <>
      {page?.()}
      <CrashModal />
    </>
  )).container
}

export const words = (): string[] => saidIn(document.body)

/** Presses the button that says `label`, and waits for what it says next. */
export async function press(label: string, then?: string): Promise<void> {
  fireEvent.click(screen.getByText(label))
  if (then !== undefined) await screen.findByText(then)
}

/** The clipboard of the browser: it takes the text, or refuses it. */
export function clipboard(gives: 'takes' | 'refuses'): {
  text: () => string
} {
  let held = ''
  vi.stubGlobal('navigator', {
    ...navigator,
    userAgent: navigator.userAgent,
    clipboard: {
      writeText: async (text: string) => {
        if (gives === 'refuses') throw new Error('not allowed')
        held = text
        return Promise.resolve()
      },
    },
  })
  return { text: () => held }
}

/** The log with these lines in it, and none else. */
export function logged(...lines: string[]): void {
  clearConsoleLogs()
  for (const line of lines) addConsoleLog('error', [line])
}
