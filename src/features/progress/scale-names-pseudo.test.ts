// ============================================================
// A run on one of the app's own scales, in the pseudo-language
// ============================================================
//
// A library starts with ten scales the app names in English, and a run on
// one is saved under that name. Progress draws it in the app's language
// wherever a run is named: the best score, the latest attempt and a set
// task, on the page and on the share card, over a score's thread and in the
// history. The record keeps what it saved. What a singer named stays, and
// is walked with the rest (progress-record-pseudo.test.ts).

import { describe, expect, it } from 'vitest'
import type { SessionRecord } from '@/db/entities'
import { setAppLocale } from '@/lib/i18n/locale'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { ProgressModel } from './model'
import { modelOf, run } from './progress-moments.fixture'
import { buildProgressShareMoment } from './progress-share-model'
import { buildProgressPageSnapshot, progressMomentToView, } from './progress-view-model'

const SCALE = 'C Major Scale (C4)'
const onScale = (
  day: string,
  overrides: Partial<SessionRecord> = {},
): SessionRecord => run(day, { melodyName: SCALE, ...overrides })

/** Three scores on the scale, the last the best, over two ways to score. */
const SCORED = (
  [
    ['07-20', 40, 'v1'],
    ['07-21', 45, 'v1'],
    ['08-01', 61, 'v2'],
    ['08-02', 82, 'v2'],
  ] as const
).map(([day, score, version]) =>
  onScale(day, {
    score,
    comparabilityKey: `voice:exercise:scale:${version}`,
  }),
)
/** A set task on it, with a score and without. */
const TASK = onScale('08-09', { source: 'challenge' })
const UNSCORED = onScale('08-09', { source: 'challenge', score: -1 })

/** The lines of a view that a page or a card draws, ids left out. */
function linesOf(value: unknown, key = ''): string[] {
  if (typeof value === 'string')
    return /^(?:id|\w+Id|href)$/u.test(key) ? [] : [value]
  if (typeof value !== 'object' || value === null) return []
  return Object.entries(value).flatMap(([name, item]) => linesOf(item, name))
}

/** Every line Progress draws of a record: the page, each moment, its card. */
const drawn = (model: ProgressModel): string[] =>
  linesOf([
    buildProgressPageSnapshot(model, { accountHeld: true }),
    ...model.eligibleMoments.flatMap((moment) => [
      progressMomentToView(model, moment),
      buildProgressShareMoment(moment, model),
    ]),
  ])

describe("a run on one of the app's scales", () => {
  it.each([
    [
      'a best and the way it was scored before',
      SCORED,
      [
        'A new like-for-like best on C Major Scale (C4).',
        'You completed C Major Scale (C4).',
        'C Major Scale (C4)',
        'C Major Scale (C4) (earlier scoring)',
        'A new best on C Major Scale (C4)',
      ],
    ],
    [
      'a task with a score',
      [TASK],
      [
        'You completed C Major Scale (C4).',
        'C Major Scale (C4)',
        '82% on C Major Scale (C4)',
      ],
    ],
    [
      'a task with none',
      [UNSCORED],
      ['You completed C Major Scale (C4).', 'C Major Scale (C4)'],
    ],
  ])('is named in the language of the app: %s', (_, records, said) => {
    const model = modelOf({ records })
    const english = drawn(model)
    const named = [...english.keys()].filter((at) =>
      english[at].includes(SCALE),
    )
    expect([...new Set(named.map((at) => english[at]))]).toEqual(said)

    setAppLocale('en-XA')
    const turned = drawn(model)
    expect(turned).toHaveLength(english.length)
    expect(
      named.map((at) => turned[at]).filter((line) => holdsPlain(line)),
    ).toEqual([])
    // The record itself still holds what was saved.
    expect(model.recentHistory.map((item) => item.melodyName)).toEqual(
      records.map(() => SCALE),
    )
  })
})
