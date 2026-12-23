// ============================================================
// The card after a scored song in the pseudo-language
// ============================================================
//
// The score card by each grade and by what became of the replay, and what
// it says of that replay at every step, opened in English and then turned
// to the pseudo-language with the card still up: each word comes through
// the language layer (karaoke-score.messages.ts), and a line the card
// already shows follows the language too. What still reads the same is a
// grade's letter.
//
// The walk is held to every message of the module but the mixer's own
// notice of a take kept, which hosted-mixer-pseudo.test.tsx mounts the
// whole mixer for.

import { cleanup, fireEvent } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/lib/karaoke-score.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_SCORE } = await importOriginal<{ KARAOKE_SCORE: object }>()
  return { KARAOKE_SCORE: noteAsked('i18n:karaoke-score', KARAOKE_SCORE) }
})

import { setAppLocale } from '@/lib/i18n/locale'
import type { KaraokeVoiceCaptureState } from '@/lib/use-karaoke-voice-capture-controller'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import type { Replay } from './karaoke-score.fixture'
import { recorder, replayLine, SCORE, scoreCard, singThrough, } from './karaoke-score.fixture'

afterEach(cleanup)

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

const GRADES = ['S', 'A', 'B', 'C', 'D'] as const

/** A song long enough for more than ten thousand samples of the voice. */
const LONG_SONG = { matchedNotes: 10_240, totalNotes: 25_600 }

/** The card's own words by the replay's state, whatever its line says. */
const STATES: KaraokeVoiceCaptureState[] = [
  'idle',
  'unsupported',
  'processing',
  'ready',
  'saving',
  'saved',
]

/** Each way a replay can go: what it met, where that ends, and after Keep. */
const REPLAYS: Readonly<
  Record<string, [Replay, KaraokeVoiceCaptureState, KaraokeVoiceCaptureState?]>
> = {
  'a take kept': [
    { kept: { ok: true, quotaExceeded: false } },
    'ready',
    'saved',
  ],
  'a take that could not be kept': [
    { kept: { ok: false, quotaExceeded: false } },
    'ready',
    'ready',
  ],
  'a take with no room for it': [
    { kept: { ok: false, quotaExceeded: true } },
    'ready',
    'ready',
  ],
  'a recording with nothing in it': [
    { recorder: recorder({ stop: async () => Promise.resolve(null) }) },
    'error',
  ],
  'a recorder that would not start': [
    { recorder: recorder({ start: () => false }) },
    'error',
  ],
  'a device that cannot record': [{ recorder: null }, 'unsupported'],
  'a recording that cannot be read back': [{ readableMs: 0 }, 'error'],
}

/** The card's line in English, then turned, and back to English. */
function turned(card: HTMLElement): (string | null)[] {
  const english = replayLine(card)
  setAppLocale('en-XA')
  const pseudo = replayLine(card)
  expect(plainEnglish(card, { names: GRADES })).toEqual([])
  setAppLocale('en')
  return [english, pseudo]
}

/** Every line the card shows on the way, each read in both languages. */
async function walk([replay, until, after]: [
  Replay,
  KaraokeVoiceCaptureState,
  KaraokeVoiceCaptureState?,
]): Promise<(string | null)[][]> {
  const { card, capture } = singThrough(replay)
  const lines = [turned(card)]
  await vi.waitFor(() => expect(capture.state()).toBe(until))
  lines.push(turned(card))
  if (after !== undefined) {
    fireEvent.click(card.querySelector('.sm-mic-score-keep-btn')!)
    lines.push(turned(card))
    await vi.waitFor(() => expect(capture.state()).toBe(after))
    lines.push(turned(card))
  }
  cleanup()
  return lines
}

describe('the score card in the pseudo-language', () => {
  it.each(GRADES)('leaves only the letter of a grade %s', (grade) => {
    const card = scoreCard('idle', { ...SCORE, ...LONG_SONG, grade })
    // Its heading, its verdict, its percentage's label, three pills, Close.
    expect(plainEnglish(card).length).toBeGreaterThanOrEqual(7)
    setAppLocale('en-XA')
    expect(plainEnglish(card, { names: GRADES })).toEqual([])
    expect(card.querySelector('.sm-mic-grade')?.textContent).toBe(grade)
  })

  it.each(['song', 'little'] as const)(
    'turns every word of a card with no score: %s',
    (why) => {
      const card = scoreCard('idle', null, why)
      // Its name, its cross, its heading, the reason, Close.
      expect(plainEnglish(card).length).toBeGreaterThanOrEqual(5)
      setAppLocale('en-XA')
      expect(plainEnglish(card)).toEqual([])
    },
  )

  it.each(Object.entries(REPLAYS))(
    'turns every line about %s',
    async (_, replay) => {
      const lines = await walk(replay)
      for (const [english, pseudo] of lines) {
        expect(english).toMatch(/[a-z]{3}/u)
        expect(pseudo).toMatch(PSEUDO)
      }
    },
  )

  it('draws every message, on each device', async () => {
    forgetAsked()
    for (const why of ['song', 'little'] as const) {
      scoreCard('idle', null, why)
      cleanup()
    }
    for (const grade of GRADES) {
      scoreCard('idle', { ...SCORE, grade })
      cleanup()
    }
    for (const state of STATES) {
      scoreCard(state)
      cleanup()
    }
    const phone = (): (() => void) => () => undefined
    for (const act of [phone, actAsIpad, actAsAndroidTablet]) {
      const restore = act()
      for (const replay of Object.values(REPLAYS)) await walk(replay)
      restore()
    }
    expect(neverAsked('i18n:karaoke-score')).toEqual(['takeKept'])
  })
})
