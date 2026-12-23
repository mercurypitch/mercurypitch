// ============================================================
// A moment and the record's coverage in the pseudo-language
// ============================================================
//
// The model is built once and kept, in whatever language the app had then.
// So each record here is read from a model built in English, once the app
// has turned to the pseudo-language: what is claimed of a moment and the
// line under it, the league's moment on the page, and what is said of each
// part the record could read. Every word comes through the language layer
// (progress-moment.messages.ts, progress-coverage.messages.ts) but what is
// named here, and the walk is held to every message of the two modules.
//
// What no screen draws stays in English in the model, and the walk says
// which: the two lines of a moment with nothing in it, and all that the
// coverage says of a part that a screen does not name.

import { describe, expect, it, vi } from 'vitest'

vi.mock('./progress-moment.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { PROGRESS_MOMENT } = await importOriginal<{
    PROGRESS_MOMENT: object
  }>()
  return { PROGRESS_MOMENT: noteAsked('i18n:progress-moment', PROGRESS_MOMENT) }
})
vi.mock('./progress-coverage.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { PROGRESS_COVERAGE } = await importOriginal<{
    PROGRESS_COVERAGE: object
  }>()
  return {
    PROGRESS_COVERAGE: noteAsked('i18n:progress-coverage', PROGRESS_COVERAGE),
  }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { holdsNumberByHand, withLocale } from '@/lib/i18n/testing'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { ProgressModel, ProgressModelInput } from './model'
import { leagueMoment, modelOf, MOMENT_NAMES, momentIn, run, } from './progress-moments.fixture'
import { progressMomentToView } from './progress-view-model'

/** What a run, a league and a singer are called, two notes, and two marks
 *  that no message names (seed-marks-pseudo.test.ts walks those that have
 *  one). */
const NAMES = [
  'Long Note',
  'Octave Leap',
  'First Light',
  'A first run.',
  'Ten runs',
  'Finish ten runs.',
  'Sparkwing',
  'Frank Sinatra',
  'C3',
  'A4',
]

/** A letter the pseudo-language did not write: it accents every one of a
 *  message's, so a plain one is a word that did not come through the layer,
 *  a value handed to a message among them. */
const PLAIN = /[a-z]/iu

/** The lines that still have a plain letter with the names taken out, or a
 *  number in the marks code types. */
const plain = (lines: readonly string[]): string[] =>
  lines.filter(
    (line) =>
      PLAIN.test(
        NAMES.reduce((rest, name) => rest.replaceAll(name, ''), line),
      ) || holdsNumberByHand(line, NAMES),
  )

const claimed = (name: (typeof MOMENT_NAMES)[number]) => {
  const { moment } = momentIn(name)
  return () => [moment.headline, moment.detail]
}

/** What a league's moment says on the page. */
const league = (overrides: Parameters<typeof leagueMoment>[0] = {}) => {
  const view = progressMomentToView(modelOf(), leagueMoment(overrides))
  return [
    view.kindLabel,
    view.title,
    view.reason,
    ...view.evidence.map(({ label }) => label),
  ]
}

const MADE = MOMENT_NAMES.filter((name) => name !== 'nothing yet')

describe("a moment's words once the app has turned", () => {
  it.each(MADE)('leave nothing in plain English of %s', (name) => {
    const lines = claimed(name)
    // The same moment has plain words in English, so the walk reads them.
    const english = lines()
    setAppLocale('en-XA')
    expect(plain(lines())).toEqual([])
    expect(lines()).not.toEqual(english)
  })

  it('stay in English of a moment with nothing in it, which no card has', () => {
    const lines = claimed('nothing yet')
    setAppLocale('en-XA')
    expect(plain(lines())).toEqual([
      'Your next moment starts here',
      'Complete a scored practice run to begin your progress story.',
    ])
  })

  it("leave nothing in plain English of the league's", () => {
    const read = () => [
      ...league(),
      ...league({ league: undefined, rank: null }),
    ]
    // Every one of them is plain in English, so the walk reads them.
    expect(plain(read())).toEqual(read())
    expect(withLocale('en-XA', () => plain(read()))).toEqual([])
  })

  it('are every message there is', () => {
    forgetAsked()
    setAppLocale('en-XA')
    for (const name of MADE) claimed(name)()
    league()
    league({ league: undefined })
    expect(neverAsked('i18n:progress-moment')).toEqual([])
  })
})

/** A run whose length was measured, so the record can say how long it was. */
const MEASURED = { records: [run('08-09', { durationMs: 60_000 })] }

/** What the model says of every part, and no screen draws. */
const UNDRAWN = [
  'the line of rhythm',
  'the label of scores',
  'the line of scores',
  'the label of streak',
  'the line of streak',
  'the line of voiceprints',
  'the line of account-activity',
  'the line of recognition',
  'the line of duration',
]

/** The label of a part that could be read, where a screen names the part
 *  only when it could not. */
const UNDRAWN_WHERE_READ = [
  'the label of voiceprints',
  'the label of account-activity',
  'the label of recognition',
  'the label of duration',
]

/** Every reading of a record that turns one of its labels. */
const READINGS: ReadonlyArray<
  [name: string, input: Partial<ProgressModelInput>, undrawn: string[]]
> = [
  ['a record read whole', MEASURED, [...UNDRAWN, ...UNDRAWN_WHERE_READ]],
  [
    'the latest of forty-two runs',
    {
      ...MEASURED,
      sessionHistory: { complete: false, totalAvailable: 42 },
    },
    [...UNDRAWN, ...UNDRAWN_WHERE_READ],
  ],
  [
    'the latest of twelve thousand runs',
    {
      ...MEASURED,
      sessionHistory: { complete: false, totalAvailable: 12_000 },
    },
    [...UNDRAWN, ...UNDRAWN_WHERE_READ],
  ],
  [
    'the latest of no one knows how many',
    {
      ...MEASURED,
      sessionHistory: { complete: false, totalAvailable: null },
    },
    [...UNDRAWN, ...UNDRAWN_WHERE_READ],
  ],
  [
    'a record of which nothing could be read',
    {
      availability: {
        sessions: false,
        voiceprints: false,
        activity: false,
        account: false,
      },
    },
    UNDRAWN,
  ],
]

/** The words of each part, the label and the line under it, that are plain. */
const plainParts = (model: ProgressModel): string[] =>
  model.coverage.flatMap(({ id, label, detail }) => [
    ...plain([label]).map(() => `the label of ${id}`),
    ...plain([detail]).map(() => `the line of ${id}`),
  ])

describe('what the record could read, once the app has turned', () => {
  it.each(READINGS)(
    'leaves in plain English of %s what no screen draws, and no more',
    (_, input, undrawn) => {
      const model = modelOf(input)
      // Eight parts, each with a label and a line, all of them plain.
      expect(plainParts(model)).toHaveLength(16)
      setAppLocale('en-XA')
      expect(plainParts(model).sort()).toEqual([...undrawn].sort())
    },
  )

  it('asks for every message there is', () => {
    forgetAsked()
    for (const [, input] of READINGS) plainParts(modelOf(input))
    expect(neverAsked('i18n:progress-coverage')).toEqual([])
  })
})
