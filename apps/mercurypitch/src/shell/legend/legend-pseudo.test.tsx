// ============================================================
// The Legend room in the pseudo-language: what is left in English
// ============================================================
//
// The door, a take at each moment of it and every way its result can stand,
// opened in English and then turned to the pseudo-language: every word the
// room writes itself comes through the language layer (legend-room.messages.ts,
// with the close and the best from legend-card.messages.ts, a result's
// headline from challenge-result.messages.ts and a few of the room kit's
// own), and is read again as the language changes, so none is left in plain
// English. What still reads the same is named below: each Legend's title and
// description, the singers' names, and the words of another surface. A
// message inside another's placeholder (the time left, the notes lit, a
// voice type) is bracketed twice, so the sweep is the one that reads it so.

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ChallengeResult } from '@/features/challenges/challenge-result-store'
import type { ArchivedWeeklyChallenge, WeeklyBoard, } from '@/features/challenges/weekly-service'
import type { VocalRangePreset } from '@/stores/settings-store'
import type { MissSide } from './legend-lane'

const session = vi.hoisted(() => ({ needsSignIn: false }))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  needsSignIn: () => session.needsSignIn,
}))

// No GPU here: Merc is his still, which says nothing.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  canRunLiveMerc: () => false,
}))

import { clearRoomChallengeResult, presentChallengeResult, } from '@/features/challenges/challenge-result-store'
import { setAppLocale } from '@/lib/i18n/locale'
import { setVocalRangePreset, VOCAL_RANGES } from '@/stores/settings-store'
import { outsideMessages, plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import type { TakeMoment } from './legend.fixture'
import { BOARD, legendWords, PAST, renderDoor, renderTake, RUNNING, voice, } from './legend.fixture'
import { askLine, closesLine, countsLine, endedLine, litLine, mercLine, missLine, notesLine, rangeLine, standingLine, } from './legend-lines'

/**
 * What stays as it is: the Legends' titles, a description and the singers, as
 * the server gave them, and the first words of a row's "..." ("More about
 * Ana"), which are the button's own (SingerMoreButton.tsx) and move with it.
 */
const NAMES = [
  'Vincero',
  'Nessun dorma',
  'The last line of the aria, held.',
  'Ana',
  'Luka',
  'Iva',
  'More about',
]

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** A past Legend that closed on a day the phone can write. */
const PAST_WITH_A_DATE = {
  ...PAST,
  id: 'legend-00',
  results: { ...PAST.results, closedAt: '2026-08-02T12:00:00Z' },
} as ArchivedWeeklyChallenge

let view: RenderedShell | null = null

/**
 * What a view opened in English still says in English once the app turns to
 * the pseudo-language, and how many lines it says then.
 */
function leftInEnglish(opened: RenderedShell): {
  left: string[]
  lines: number
} {
  view?.unmount()
  view = opened
  setAppLocale('en-XA')
  const found = {
    left: plainEnglish(opened.container, { names: NAMES }),
    lines: legendWords(opened.container).length,
  }
  setAppLocale('en')
  return found
}

afterEach(() => {
  view?.unmount()
  view = null
  clearRoomChallengeResult()
  session.needsSignIn = false
  setVocalRangePreset('tenor')
})

describe('the door in the pseudo-language', () => {
  it('leaves nothing but titles, a description and singers’ names in English', () => {
    // A soprano's range starts above this line, so the door says that too.
    setVocalRangePreset('soprano')
    const opened = renderDoor({
      running: () => RUNNING,
      board: () => BOARD,
      archive: () => [PAST, PAST_WITH_A_DATE],
    })
    const english = legendWords(opened.container)

    expect(english).toContain(
      'This Legend is written below your soprano range, a feat for another voice. Sing it anyway if you like: it is scored as written.',
    )
    expect(leftInEnglish(opened)).toEqual({ left: [], lines: english.length })
  })

  it('leaves nothing in English while it has none to show, or plays the line', () => {
    const nothing = { left: [], lines: 1 }

    expect(leftInEnglish(renderDoor({ reading: () => true }))).toEqual(nothing)
    expect(leftInEnglish(renderDoor())).toEqual(nothing)
    // The failure's two sentences are one line, and Try again another.
    expect(leftInEnglish(renderDoor({ unreachable: () => true }))).toEqual({
      left: [],
      lines: 2,
    })
    expect(
      leftInEnglish(renderDoor({ running: () => RUNNING }, true)).left,
    ).toEqual([])
  })
})

describe('a take in the pseudo-language', () => {
  const points = voice({ 1: -1, 2: 1, 3: null })
  const MOMENTS: [string, TakeMoment, number][] = [
    ['the mic opens', { phase: 'starting' }, 4],
    ['a ranked take counts in', { phase: 'live', clock: 1 }, 6],
    ['practice counts in', { phase: 'live', kind: 'practice', clock: 1 }, 6],
    [
      'practice counts in with no Legend and no notes at hand',
      { phase: 'live', kind: 'practice', targets: [], challenge: null },
      6,
    ],
    ['a ranked take runs', { phase: 'live', clock: 4.5, points }, 5],
    [
      'practice runs',
      { phase: 'live', kind: 'practice', clock: 4.5, points },
      5,
    ],
    ['the phone refuses the mic', { phase: 'blocked', block: 'denied' }, 2],
    ['the mic fails', { phase: 'blocked', block: 'unavailable' }, 2],
  ]

  it.each(MOMENTS)('leaves nothing in English as %s', (_name, now, lines) => {
    expect(leftInEnglish(renderTake(now))).toEqual({ left: [], lines })
  })
})

describe('a result in the pseudo-language', () => {
  /** A take on the board, as the save hands it to the room. */
  function post(tier: ChallengeResult['tier'], score: number): RenderedShell {
    presentChallengeResult({
      challengeId: RUNNING.id,
      title: RUNNING.title,
      score,
      targetScore: 70,
      tier,
      badgeGranted: tier === 'beat-founder',
      presenter: 'native-room',
    })
    return renderTake({ phase: 'result', saveState: 'posted', score })
  }

  it('leaves nothing in English for a take on the board, however far it went', () => {
    expect(leftInEnglish(post('beat-founder', 96))).toEqual({
      left: [],
      lines: 14,
    })
    expect(leftInEnglish(post('completed', 82))).toEqual({
      left: [],
      lines: 13,
    })
    expect(leftInEnglish(post('attempted', 55))).toEqual({
      left: [],
      lines: 13,
    })
  })

  it('leaves nothing in English for practice, a save under way and one that failed', () => {
    const points = voice({ 1: -1, 2: 1, 3: null })
    const saving: TakeMoment = { phase: 'result', saveState: 'saving', points }
    const failed: TakeMoment = { phase: 'result', saveState: 'failed' }

    expect(
      leftInEnglish(renderTake({ phase: 'result', kind: 'practice' })),
    ).toEqual({ left: [], lines: 10 })
    expect(leftInEnglish(renderTake(saving))).toEqual({ left: [], lines: 10 })
    expect(leftInEnglish(renderTake(failed))).toEqual({ left: [], lines: 9 })
    session.needsSignIn = true
    expect(leftInEnglish(renderTake(failed))).toEqual({ left: [], lines: 10 })
  })
})

describe('the room’s lines in the pseudo-language', () => {
  const SIDES: MissSide[] = ['flat', 'sharp', 'unsung', 'unsteady']
  const NOW = Date.parse('2026-10-31T12:00:00Z')

  function board(you: Partial<NonNullable<WeeklyBoard['you']>>): WeeklyBoard {
    if (BOARD.you === null) throw new Error('no standing on the board')
    return { ...BOARD, you: { ...BOARD.you, ...you } }
  }

  it('says every line a Legend, a board or a take can be told in through the layer', () => {
    const presets = Object.keys(VOCAL_RANGES) as VocalRangePreset[]
    const e4 = { label: 'E4', side: 'flat' } as const
    setAppLocale('en-XA')
    const lines = [
      closesLine('2026-11-03T12:00:00Z', NOW),
      closesLine('2026-10-31T12:10:00Z', NOW),
      closesLine('2026-10-31T11:00:00Z', NOW),
      endedLine(PAST),
      endedLine(PAST_WITH_A_DATE),
      ...presets.flatMap((preset) => [
        rangeLine('above', preset),
        rangeLine('below', preset),
      ]),
      countsLine({ ...BOARD, attemptedCount: 1, completedCount: 0 }),
      countsLine(BOARD),
      standingLine(board({ ranked: false })),
      standingLine(board({ beatFounder: true })),
      standingLine(BOARD),
      standingLine({ ...BOARD, rankedCount: 0 }),
      notesLine([{ midi: 60 }]),
      notesLine([{ midi: 60 }, { midi: 60 }]),
      notesLine([{ midi: 60 }, { midi: 67 }]),
      askLine(82, 70),
      askLine(null, 70),
      litLine(3, 4),
      ...SIDES.flatMap((side) => [
        missLine([{ label: 'E4', side }]),
        missLine([e4, { label: 'F4', side }]),
        missLine([e4, { label: 'F4', side }, e4]),
      ]),
      mercLine('beat-founder'),
      mercLine('completed'),
      mercLine('attempted'),
    ]
    setAppLocale('en')

    expect(lines).toHaveLength(44)
    for (const line of lines) {
      expect(line).toMatch(PSEUDO)
      expect(outsideMessages(line ?? '').trim()).toBe('')
    }
  })
})
