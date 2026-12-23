// ============================================================
// The four kinds of run in English, pinned before they move into messages
// ============================================================
//
// What a pill, the guide and the Learn chapter read of each kind: its name
// and its one line. These cases were written before the words moved into
// their messages module and stay as they are through the move, so the move
// is seen to change no word.

import { describe, expect, it } from 'vitest'
import { countRunsByKind, RUN_KINDS, runKindMeta } from './run-kinds'

const SAID = [
  [
    'practice',
    'Practice',
    'Free singing over a melody you picked yourself. Scored for you, never ranked against anyone: the difficulty was your choice.',
  ],
  [
    'exercise',
    'Exercise',
    'A drill from the exercise library. Fixed material, so your own runs are comparable with each other over time.',
  ],
  [
    'challenge',
    'Challenge',
    'A set task with a fixed target. Everyone sings the same thing, so these are ranked.',
  ],
  [
    'weekly',
    'Legend',
    'Sing the Legend, one melody that everyone shares. Ranked, and the board starts over with each new Legend.',
  ],
] as const

describe('the four kinds of run', () => {
  it('are named and explained in the table every surface reads', () => {
    expect(
      RUN_KINDS.map(({ kind, label, blurb }) => [kind, label, blurb]),
    ).toEqual(SAID)
  })

  it.each(SAID)(
    'says %s the same when asked for alone',
    (kind, label, blurb) => {
      const meta = runKindMeta(kind)
      expect([meta.label, meta.blurb]).toEqual([label, blurb])
    },
  )

  it('are named the same beside their counts', () => {
    expect(countRunsByKind([]).map(({ meta }) => meta.label)).toEqual([
      'Practice',
      'Exercise',
      'Challenge',
      'Legend',
    ])
  })
})
