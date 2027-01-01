// ============================================================
// What the mic check says in a state, beyond what it always says
// ============================================================
//
// For the English pins: a state's panel read as three lists, with the lines
// that stand there whatever it found left out.

import { saidIn } from '@/tests/helpers/said-in'
import { NAMES } from './check-states.fixture'

/** What a state says: the sentence on top, its explanation and its button;
 *  what changed, the newest first; and what it has beyond the usual. */
export interface Said {
  verdict: string[]
  changed?: string[]
  also?: string[]
}

/** What stands on the panel whatever it found. The two states that
 *  mic-check-english.test.tsx reads whole hold it line by line. */
export const AT_REST = [
  'Start mic check',
  'Inputs',
  'Scarlett 4i4 USB',
  'System default',
  'USB',
  'Realtek',
  'Built-in',
  'What we know',
  'Permission',
  'allowed',
  'Also using it here',
  'Nothing else in this tab',
  'A browser cannot see other apps. When one takes the microphone, it shows up here as a paused input, pure silence or a device that went away.',
  'What changed',
  "Nothing yet. Plug something in, switch your system's input, or start a call elsewhere, and it will show up here.",
]
const LISTENING = [
  'name: Microphone input level',
  'Stop',
  'Listening',
  'Listen',
  'Hearing',
  'Format',
  '48 kHz · no processing',
]
const KINDS = [
  'Bluetooth',
  'Webcam',
  'Headset',
  'Display',
  'Virtual',
  'Loopback',
]
const USUAL: ReadonlySet<string> = new Set([
  ...AT_REST,
  ...LISTENING,
  ...KINDS,
  ...Object.values(NAMES),
])

/** The panel's lines, the clock's times aside: those are the browser's. */
export function read(panel: HTMLElement): Required<Said> {
  const verdict = saidIn(
    panel.querySelector('[data-testid="mic-check-verdict"]')!,
  )
  const changed = [...panel.querySelectorAll('ol li > span')].map(
    (line) => line.textContent,
  )
  const aside = new Set([
    ...verdict,
    ...changed,
    ...[...panel.querySelectorAll('time')].map((time) => time.textContent),
  ])
  return {
    verdict,
    changed,
    also: saidIn(panel).filter((line) => !USUAL.has(line) && !aside.has(line)),
  }
}
