// ============================================================
// The frame every exercise stands in, in the pseudo-language
// ============================================================
//
// Every screen of exercise-shell.fixture.tsx, opened in English and turned
// with it up: each line of the frame comes through the language layer, and
// only what the drill hands it stays as it was given. The walk is held to
// every message of the frame, so one that no screen shows would be named
// here.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./exercise-voice-take', () => ({ keepExerciseVoiceTake: vi.fn() }))
vi.mock('@/components/PitchOverTimeCanvas', () => ({
  PitchOverTimeCanvas: () => null,
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))
vi.mock('./exercise-shell.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:exercise-shell',
    'EXERCISE_SHELL',
    original,
  ),
)
vi.mock('./exercise-result.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:exercise-result',
    'EXERCISE_RESULT',
    original,
  ),
)
vi.mock('./stage/take-notice.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:take-notice',
    'TAKE_NOTICE',
    original,
  ),
)
vi.mock('@/components/exercise-pitch-tracker.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:exercise-pitch-tracker',
    'EXERCISE_PITCH_TRACKER',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { Screen } from './exercise-shell.fixture'
import { clearAway, GIVEN, SCREENS, unheardOn } from './exercise-shell.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]
const DEVICES = Object.keys(unheardOn) as (keyof typeof unheardOn)[]

/** The drill's own words, the best grade, which is a letter in every language,
 *  and a length that reads as a clock does. */
const AS_GIVEN = [...GIVEN, 'S', '1:30']

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe('the frame of an exercise, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name](), AS_GIVEN)
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it('writes how far off a note was the way the language writes cents', async () => {
    const line = await SCREENS['a run furthest off above its note']()
    const off = () => line.querySelector('strong')?.textContent
    expect(off()).toBe('41¢')

    setAppLocale('en-XA')

    // Every language but English has a space before the sign.
    expect(off()).toMatch(/\u00a0¢$/u)
  })

  it.each(DEVICES)('asks after the volume of the %s in hand', (device) => {
    setAppLocale('en-XA')
    const said = unheardOn[device]()
    expect(said).not.toBe('')
    expect(holdsPlain(said), said).toBe(false)
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      clearAway()
      await SCREENS[name]()
    }
    for (const device of DEVICES) unheardOn[device]()
    expect(neverAsked('i18n:exercise-shell')).toEqual([])
    expect(neverAsked('i18n:exercise-result')).toEqual([])
    expect(neverAsked('i18n:take-notice')).toEqual([])
    expect(neverAsked('i18n:exercise-pitch-tracker')).toEqual([])
  })
})
