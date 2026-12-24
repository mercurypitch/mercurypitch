// ============================================================
// A run the app gave its name, in the pseudo-language
// ============================================================
//
// Every run is saved under a name in English, and most are the app's own
// words: one of the ten scales a library starts with, an exercise, a set
// task. Progress draws it in the app's language wherever a run is named: the
// best score, the latest attempt and a set task, on the page and on the
// share card, over a score's thread and in the history. The record keeps what
// it saved. What a singer named stays, and is walked with the rest
// (progress-record-pseudo.test.ts); each name by itself is held in
// run-name.test.ts.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { SessionRecord } from '@/db/entities'
import { appLocale, setAppLocale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import { registerShellApi } from '@/stores/native-shell-store'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { ProgressModel } from './model'
import { modelOf, run } from './progress-moments.fixture'
import { buildProgressShareMoment } from './progress-share-model'
import { buildProgressPageSnapshot, progressMomentToView, } from './progress-view-model'

/**
 * A run by the name it is saved under: what Progress calls it, and the part
 * of that which is a name of its own and stays.
 */
const RUNS = [
  [
    "on one of the app's scales",
    'C Major Scale (C4)',
    'C Major Scale (C4)',
    '',
  ],
  [
    "at one of Merc's exercises",
    'Exercise: Long Note Lantern',
    'Long note',
    '',
  ],
  [
    "at one of the web's",
    'Exercise: Chord Stacker · Triads',
    'Exercise: Chord Stacker · Triads',
    'Chord Stacker · Triads',
  ],
  [
    'at a set task',
    'Challenge: Hold the line',
    'Challenge: Hold the line',
    'Hold the line',
  ],
] as const

/** Three moments of it, and every line that names it. */
const MOMENTS = [
  [
    'a best and the way it was scored before',
    // Two scores a way, the last the best.
    (melodyName: string): SessionRecord[] =>
      (
        [
          ['07-20', 40, 'v1'],
          ['07-21', 45, 'v1'],
          ['08-01', 61, 'v2'],
          ['08-02', 82, 'v2'],
        ] as const
      ).map(([day, score, version]) =>
        run(day, {
          melodyName,
          score,
          comparabilityKey: `voice:exercise:scale:${version}`,
        }),
      ),
    (name: string) => [
      `A new like-for-like best on ${name}.`,
      `You completed ${name}.`,
      name,
      `${name} (earlier scoring)`,
      `A new best on ${name}`,
    ],
  ],
  [
    'a task with a score',
    (melodyName: string) => [run('08-09', { melodyName, source: 'challenge' })],
    (name: string) => [`You completed ${name}.`, name, `82% on ${name}`],
  ],
  [
    'a task with none',
    (melodyName: string) => [
      run('08-09', { melodyName, source: 'challenge', score: -1 }),
    ],
    (name: string) => [`You completed ${name}.`, name],
  ],
] as const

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

// The phone names a room by its bar's title, in the app's language.
let leave: () => void
beforeEach(() => {
  leave = registerShellApi({
    pushSettings: () => undefined,
    exerciseName: () =>
      appLocale() === 'en-XA' ? pseudoLocalize('Long note') : 'Long note',
  })
})
afterEach(() => leave())

describe.each(RUNS)('a run %s', (_, saved, name, stays) => {
  it.each(MOMENTS)(
    'is named in the language of the app: %s',
    (_moment, record, said) => {
      const records = record(saved)
      const model = modelOf({ records })
      const english = drawn(model)
      const named = [...english.keys()].filter((at) =>
        english[at].includes(name),
      )
      expect([...new Set(named.map((at) => english[at]))]).toEqual(said(name))

      setAppLocale('en-XA')
      const turned = drawn(model)
      expect(turned).toHaveLength(english.length)
      const lines = named.map((at) => turned[at])
      expect(lines.filter((line) => !line.includes(stays))).toEqual([])
      expect(lines.filter((line) => holdsPlain(line, [stays]))).toEqual([])
      // The record itself still holds what was saved.
      expect(model.recentHistory.map((item) => item.melodyName)).toEqual(
        records.map(() => saved),
      )
    },
  )
})
