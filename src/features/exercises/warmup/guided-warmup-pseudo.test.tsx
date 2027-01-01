// ============================================================
// The guided warm-up, in the pseudo-language
// ============================================================
//
// Every screen of guided-warmup.fixture.tsx, opened in English and turned
// with it up, the canvas too: each line comes through the language layer, and
// each word on the canvas is painted again. The walk is held to every message,
// so one that no screen shows would be named here.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../exercise-voice-take', () => ({ keepExerciseVoiceTake: vi.fn() }))
vi.mock('@/components/NoteDial', () => ({
  NoteDial: (props: { label: string }) => <span>{props.label}</span>,
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))
vi.mock('@/lib/use-viewport', async (original) => ({
  ...(await original<object>()),
  isPhoneStage: vi.fn(),
}))
vi.mock('@/stores/exercise-history-store', async (original) => ({
  ...(await original<object>()),
  recordExerciseResult: vi.fn(),
}))
vi.mock('./guided-warmup.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:guided-warmup',
    'GUIDED_WARMUP',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { Screen } from './guided-warmup.fixture'
import { clearAway, painted, SCREENS } from './guided-warmup.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]

/** What the Zen page's canvas says of itself to a screen reader. */
const AS_GIVEN = ['Live singing pitch moving from left to right']

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe('the guided warm-up, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', async (name) => {
    const root = await SCREENS[name]()
    const words = painted(root).length

    const [before, after, plain] = turned(root, AS_GIVEN)
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])

    const turnedWords = painted(root)
    expect(turnedWords).toHaveLength(words)
    expect(turnedWords.filter((word) => holdsPlain(word))).toEqual([])
  })

  it('sets the note alone in bold in the line of a phone', () => {
    const line = SCREENS['the setup on a phone']().querySelector(
      '.exercise-idle-target-note',
    )
    setAppLocale('en-XA')

    expect(
      [...(line?.querySelectorAll('strong') ?? [])].map((b) => b.textContent),
    ).toEqual(['E3'])
  })

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      clearAway()
      painted(await SCREENS[name]())
    }
    expect(neverAsked('i18n:guided-warmup')).toEqual([])
  })
})
