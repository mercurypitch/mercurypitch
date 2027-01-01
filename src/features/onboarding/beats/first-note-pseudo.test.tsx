// ============================================================
// First Light's first note, in the pseudo-language
// ============================================================
//
// Every state of first-note.fixture.tsx, opened in English and turned with it
// up: each line of it comes through the language layer, but the names their
// makers gave the microphones, and what the Mic Check says of an input, which
// this panel says after it. The walk is held to every message of
// first-light-note.messages.ts and first-light-mic.messages.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./first-light-note.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:first-light-note',
    'FIRST_LIGHT_NOTE',
    original,
  ),
)
vi.mock('./first-light-mic.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:first-light-mic',
    'FIRST_LIGHT_MIC',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { BeatState, PanelState } from './first-note.fixture'
import { BEAT_STATES, begin, clearAway, MICS, PANEL_STATES, } from './first-note.fixture'

const EVERY_STATE = Object.keys(BEAT_STATES) as BeatState[]
const EVERY_PANEL = Object.keys(PANEL_STATES) as PanelState[]

/** Words of others: what the Mic Check says of an input, and of which kind it
 *  is. The sentences come first, for one of them says "Bluetooth" too. */
const OF_OTHERS = [
  'Bluetooth headsets drop into a low-quality call mode while their microphone is open, which makes pitch noisier. A wired or built-in mic hears more.',
  'The browser is processing this input (noise suppression), which smooths a voice for calls and blurs its pitch.',
  'This input runs at call quality. A Bluetooth headset does that while its microphone is open.',
  'Built-in',
  'USB',
  'Bluetooth',
]
const GIVEN = [...Object.values(MICS), ...OF_OTHERS]

beforeEach(begin)
afterEach(() => {
  clearAway()
  setAppLocale('en')
})

describe("First Light's first note, in the pseudo-language", () => {
  it.each(EVERY_STATE)('turns %s', async (name) => {
    expect(leftBehind(await BEAT_STATES[name](), GIVEN)).toEqual(NOTHING)
  })

  it.each(EVERY_PANEL)("turns the microphone's panel: %s", (name) => {
    expect(leftBehind(PANEL_STATES[name](), GIVEN)).toEqual(NOTHING)
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY_STATE) {
      await BEAT_STATES[name]()
      clearAway()
      begin()
    }
    for (const name of EVERY_PANEL) {
      PANEL_STATES[name]()
      clearAway()
      begin()
    }
    expect([
      ...neverAsked('i18n:first-light-note'),
      ...neverAsked('i18n:first-light-mic'),
    ]).toEqual([])
  })
})
