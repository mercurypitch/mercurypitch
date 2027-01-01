// ============================================================
// The daily routine, its panel and its ribbon, in the pseudo-language
// ============================================================
//
// Every screen of daily-routine.fixture.tsx, opened in English and turned
// with it up: each line of it comes through the language layer, but the name
// of a routine that came by a link. Then the row of every drill and of every
// warm-up. The notice is raised in the pseudo-language, for it is said in the
// language of its moment. The walk is held to every message of the modules
// it opens.

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'

vi.mock('@/features/routines/daily-routine.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:daily-routine',
    'DAILY_ROUTINE',
    original,
  ),
)
vi.mock('@/features/routines/manual-complete.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:manual-complete',
    'MANUAL_COMPLETE',
    original,
  ),
)
vi.mock('@/features/routines/routine-names.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:routine-names',
    'ROUTINE_NAMES',
    original,
  ),
)
vi.mock('@/features/routines/routine-ribbon.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:routine-ribbon',
    'ROUTINE_RIBBON',
    original,
  ),
)
vi.mock('@/features/routines/segment-labels.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:segment-labels',
    'SEGMENT_LABELS',
    original,
  ),
)

import { fireEvent } from '@solidjs/testing-library'
import type { SegmentLabelsMessages } from '@/features/routines/segment-labels.messages'
import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { definedCopies } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { loadMarkWords } from '@/lib/mark-words'
import * as ShareCodec from '@/lib/share-codec'
import { exerciseSessionPayload } from '@/stores/exercise-history-store'
import type { Screen } from './daily-routine.fixture'
import { clearAway, named, NAMES, NOTICES, patternRowOf, raised, rowOf, SCREENS, } from './daily-routine.fixture'
import { DRILL_NAMES } from './helpers/drill-names'
import { turned } from './helpers/language-turned'
import { forgetAsked, neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'

const EVERY = Object.keys(SCREENS) as Screen[]
const EVERY_NOTICE = Object.keys(NOTICES) as (keyof typeof NOTICES)[]
const GIVEN = [NAMES.routine]

// Each drill and each pattern of a warm-up, by the ids their names stand
// under. That every drill has a name there, the types hold.
const { pattern } = definedCopies().get('i18n:segment-labels')!
  .english as SegmentLabelsMessages
const DRILLS = Object.keys(DRILL_NAMES) as ExerciseType[]
const PATTERNS = Object.keys(pattern.cases)

beforeAll(async () => {
  await loadMarkWords()
})
beforeEach(() => {
  setAppLocale('en')
})
afterEach(clearAway)

describe('the daily routine, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name](), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(DRILLS)('turns the row of %s', (id) => {
    const [before, after, plain] = turned(rowOf(id), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(PATTERNS)('turns the row of the warm-up %s', (id) => {
    const [before, after, plain] = turned(patternRowOf(id), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  // What is stored or handed on is data, and stays as it is in English.
  it('saves a run of each drill under the name it always had', () => {
    const saved = (): string[] =>
      DRILLS.map((type) => {
        const entry = { type, score: 80, metrics: {}, completedAt: 1 }
        return exerciseSessionPayload(entry, 1000).melodyName
      })
    const before = saved()
    setAppLocale('en-XA')
    expect(saved()).toEqual(before)
  })

  it('puts a routine into a link under the name it is stored by', () => {
    const copied = vi.spyOn(ShareCodec, 'copyShareUrl')
    copied.mockReturnValue(new Promise<boolean>(() => undefined))
    const panel = named('Vibrato Focus')
    setAppLocale('en-XA')
    fireEvent.click([...panel.querySelectorAll('button')].at(-1)!)
    const [link = ''] = copied.mock.calls[0] ?? []
    expect(ShareCodec.decodeSharePayload(link)?.n).toBe('Vibrato Focus')
  })

  it.each(EVERY_NOTICE)('turns the notice that %s', async (name) => {
    const press = NOTICES[name]()
    setAppLocale('en-XA')
    await press()
    expect(raised()).toHaveLength(1)
    expect(raised().filter((line) => holdsPlain(line))).toEqual([])
  })

  it('has one message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      await SCREENS[name]()
      clearAway()
    }
    for (const id of DRILLS) {
      rowOf(id)
      clearAway()
    }
    for (const id of PATTERNS) {
      patternRowOf(id)
      clearAway()
    }
    for (const name of EVERY_NOTICE) {
      await NOTICES[name]()()
      clearAway()
    }
    const left = [
      'i18n:daily-routine',
      'i18n:manual-complete',
      'i18n:routine-names',
      'i18n:routine-ribbon',
      'i18n:segment-labels',
    ].flatMap((id) => neverAsked(id).map((key) => `${id} ${key}`))
    // A tick by hand asks only about a segment that has a drill.
    expect(left).toEqual(['i18n:manual-complete thisDrill'])
  })
})
