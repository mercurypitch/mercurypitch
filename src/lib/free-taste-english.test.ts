// ============================================================
// The free taste's line in English, pinned before it moves into messages
// ============================================================
//
// What a room's card says of its free runs, at every count each room can be
// at and past its last. These cases were written before the words moved into
// their messages module and stay as they are through the move, so the move
// is seen to change no word.

import { describe, expect, it } from 'vitest'
import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { EXERCISE_ECHO_STARS, EXERCISE_FIRST_NOTE_STAGE, EXERCISE_HARMONY_LAKE, EXERCISE_HOME_NOTE_LIGHTHOUSE, EXERCISE_LEAP_CLIFFS, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_NG_SLIDES_BRIDGE, EXERCISE_WARM_UP_PATH, } from '@/lib/domain/exercise-contracts'
import { tasteLine } from './free-taste'

/** What a room of one free run says: before it, after it, and past it. */
const ONE_RUN = ['1 free run', 'Free runs used', 'Free runs used']

/** What a room of three says, one run after another. */
const THREE_RUNS = [
  '3 free runs',
  '2 free runs left',
  '1 free run left',
  'Free runs used',
  'Free runs used',
]

describe("the line of the free taste on a room's card", () => {
  it.each<[PremiumExerciseId, string[]]>([
    [EXERCISE_LONG_NOTE_LANTERN, ONE_RUN],
    [EXERCISE_ECHO_STARS, ONE_RUN],
    [EXERCISE_NG_SLIDES_BRIDGE, ONE_RUN],
    [EXERCISE_LIP_ROLL_BAY, ONE_RUN],
    [
      EXERCISE_WARM_UP_PATH,
      ['Your free warm-up', 'Free warm-up used', 'Free warm-up used'],
    ],
    [EXERCISE_HOME_NOTE_LIGHTHOUSE, THREE_RUNS],
    [EXERCISE_FIRST_NOTE_STAGE, THREE_RUNS],
    [EXERCISE_LEAP_CLIFFS, THREE_RUNS],
    [EXERCISE_HARMONY_LAKE, THREE_RUNS],
  ])('counts down the runs of %s', (id, lines) => {
    expect(lines.map((_, used) => tasteLine(id, used))).toEqual(lines)
  })
})
