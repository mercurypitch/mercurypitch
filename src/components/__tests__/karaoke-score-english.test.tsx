// ============================================================
// The card after a scored song in English, word for word
// ============================================================
//
// The score card's own words, by the grade, the numbers and what became of
// the replay; and what the card says of that replay under "Private voice
// history", from the controller that prepares it. Two of those lines name
// the device in hand, so they are read on a phone, an iPad and an Android
// tablet, as the app says them; the web's name the browser and are held in
// useKaraokeVoiceCaptureController.test.ts.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import type { KaraokeVoiceCaptureState } from '@/lib/use-karaoke-voice-capture-controller'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import type { Replay } from './karaoke-score.fixture'
import { recorder, replayLine, SCORE, scoreCard, singThrough, } from './karaoke-score.fixture'

afterEach(cleanup)

const texts = (root: Element, selector: string): string[] =>
  [...root.querySelectorAll(selector)].map((node) => node.textContent)

describe('the score card', () => {
  it('has a verdict for each grade', () => {
    const verdicts = (['S', 'A', 'B', 'C', 'D'] as const).map((grade) => {
      const dialog = scoreCard('idle', { ...SCORE, grade })
      const said = texts(dialog, '.sm-mic-grade, .sm-mic-score-verdict')
      cleanup()
      return said
    })
    expect(verdicts).toEqual([
      ['S', 'Superb'],
      ['A', 'Great take'],
      ['B', 'Good take'],
      ['C', 'Getting there'],
      ['D', 'Keep practicing'],
    ])
  })

  it('names itself, its cross and each number', () => {
    const dialog = scoreCard()
    expect([
      dialog.getAttribute('aria-label'),
      dialog.querySelector('button')?.getAttribute('aria-label'),
    ]).toEqual(['Karaoke score', 'Close score'])
    expect(
      texts(dialog, '.sm-mic-score-accuracy, .sm-mic-score-accuracy-label'),
    ).toEqual(['40%', 'pitch accuracy'])
    expect(texts(dialog, '.sm-mic-score-pill')).toEqual([
      '5/12notes hit',
      '40/100samples in tune',
      '±62¢avg deviation',
    ])
  })

  it('says why there is no score, with no grade and no number', () => {
    const said = (['song', 'little'] as const).map((why) => {
      const dialog = scoreCard('idle', null, why)
      expect(dialog.textContent).not.toMatch(/\d/)
      const words = texts(dialog, '.sm-mic-score-verdict, .sm-mic-score-why')
      const buttons = texts(dialog, '.sm-mic-score-actions button')
      expect(dialog).toHaveAccessibleDescription(words[1])
      cleanup()
      return [...words, ...buttons]
    })
    expect(said).toEqual([
      [
        'No score this time',
        'The microphone heard the song more than you. Headphones fix that.',
        'Close',
      ],
      [
        'No score this time',
        'The microphone heard very little singing. Get closer, or sing a bit longer.',
        'Close',
      ],
    ])
  })

  it('names its buttons, by what became of the replay', () => {
    const states: KaraokeVoiceCaptureState[] = [
      'idle',
      'unsupported',
      'processing',
      'ready',
      'saving',
      'saved',
    ]
    const said = states.map((state) => {
      const buttons = texts(scoreCard(state), '.sm-mic-score-actions button')
      cleanup()
      return buttons
    })
    expect(said).toEqual([
      ['Close'],
      ['Close'],
      ['Preparing replay', 'Close'],
      ['Keep in Hear Yourself', 'Not now'],
      ['Keeping take', 'Close'],
      ['Kept in Hear Yourself', 'Close'],
    ])
  })

  it('heads what became of the replay', () => {
    expect(texts(scoreCard('ready'), '.sm-mic-score-take > *')).toEqual([
      'Private voice history',
      'What became of the replay.',
    ])
  })
})

describe('what the card says of the replay', () => {
  const PREPARING = 'Preparing your private microphone replay on this device.'
  const READY =
    'Dry microphone audio is ready. Nothing is saved until you keep it.'
  const KEEPING = 'Keeping this take in Hear Yourself on this device.'

  /** The card's line at each step, from the last note to the state it ends in. */
  async function said(
    replay: Replay,
    until: KaraokeVoiceCaptureState,
    after?: KaraokeVoiceCaptureState,
  ): Promise<(string | null)[]> {
    const { card, capture } = singThrough(replay)
    const lines = capture.state() === until ? [] : [replayLine(card)]
    await vi.waitFor(() => expect(capture.state()).toBe(until))
    lines.push(replayLine(card))
    if (after !== undefined) {
      fireEvent.click(card.querySelector('.sm-mic-score-keep-btn')!)
      lines.push(replayLine(card))
      await vi.waitFor(() => expect(capture.state()).toBe(after))
      lines.push(replayLine(card))
    }
    cleanup()
    return lines
  }

  it('from the last note to the take kept', async () => {
    const kept = { ok: true, quotaExceeded: false }
    expect(await said({ kept }, 'ready', 'saved')).toEqual([
      PREPARING,
      READY,
      KEEPING,
      'Kept in Hear Yourself. The song audio was not stored.',
    ])
  })

  it('when the take could not be kept', async () => {
    const last = async (kept: Replay['kept']): Promise<unknown> =>
      (await said({ kept }, 'ready', 'ready')).at(-1)
    const stillReady =
      'The take could not be kept. Your temporary replay is still ready.'
    expect([
      await last({ ok: false, quotaExceeded: false }),
      await last(undefined),
      await last({ ok: false, quotaExceeded: true }),
    ]).toEqual([
      stillReady,
      stillReady,
      'This device does not have enough local space for the take.',
    ])
  })

  it('when there is no recording to keep', async () => {
    const none = recorder({ stop: async () => Promise.resolve(null) })
    expect(await said({ recorder: none }, 'error')).toEqual([
      PREPARING,
      'Your score is safe, but no replay audio was captured. Check the selected microphone and try again.',
    ])
    const refused = recorder({ start: () => false })
    expect(await said({ recorder: refused }, 'error')).toEqual([
      'The microphone replay could not start. Your score still works.',
    ])
  })

  it.each([
    ['a phone', () => () => undefined, 'phone'],
    ['an iPad', actAsIpad, 'iPad'],
    ['an Android tablet', actAsAndroidTablet, 'tablet'],
  ])('names %s where it cannot make one', async (_device, act, noun) => {
    const restore = act()
    try {
      expect(await said({ recorder: null }, 'unsupported')).toEqual([
        `Pitch scoring worked, but this ${noun} cannot prepare an audio replay.`,
      ])
      expect((await said({ readableMs: 0 }, 'error')).at(-1)).toBe(
        `Your score is safe, but the replay could not be prepared on this ${noun}.`,
      )
    } finally {
      restore()
    }
  })
})
