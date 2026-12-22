// ============================================================
// GravityDrill — Home on the chromatic twelve.
//
// The same controller, cadence and mic path as Home, over the
// GRAVITY_SET: twelve degrees, twelve pads, rated under 'gravity'
// (tap) and 'gravity-sing' (mic) with a 1/12 guess floor. Function
// hearing past the diatonic seven — where does ♭6 sit, where ♯4.
//
// A lesson's link can narrow it to some of the twelve (Lesson 25's Te
// and Ti, lib/ear/subsets.ts): the set's pads only, rated on the set's
// own tracks.
// ============================================================

import type { JSX } from 'solid-js'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { degreeLabel, GRAVITY_SET } from '@/lib/ear/item-bank'
import type { EarSubset } from '@/lib/ear/subsets'
import { listWords, narrowDegreeSet } from '@/lib/ear/subsets'
import { GRAVITY_DRILL } from './gravity-drill.messages'
import type { HomeDrillCopy } from './HomeDrill'
import { HomeDrill } from './HomeDrill'

type SetSize = Parameters<typeof GRAVITY_DRILL.questionOf>[0]

/** The sizes of a lesson's set the question says in words, as its cases
 *  name them: two of the twelve or more, and never all. */
const SIZES_IN_WORDS: readonly SetSize[] = [
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
]

/** "Which of the two was that?" */
function questionOf(size: number): string {
  const inWords = SIZES_IN_WORDS.find((entry) => entry === String(size))
  return inWords === undefined
    ? GRAVITY_DRILL.questionOfMany(size)
    : GRAVITY_DRILL.questionOf(inWords)
}

/** Gravity's words over the twelve, or over a lesson's set: a set's note is
 *  one of its own (`asked`, by their labels), not any of the twelve. */
function gravityCopy(asked: readonly string[] | null): HomeDrillCopy {
  return {
    drillId: 'gravity',
    get name() {
      return EAR_DRILLS.gravity
    },
    get measures() {
      return GRAVITY_DRILL.measures({ faculty: EAR_DRILLS.facultyFunction })
    },
    micConsumer: 'ear-gravity-drill',
    get padLabel() {
      return asked === null ? GRAVITY_DRILL.question : questionOf(asked.length)
    },
    columns: 6,
    get prompt() {
      return asked === null
        ? GRAVITY_DRILL.prompt
        : GRAVITY_DRILL.promptOf({ list: listWords(asked, 'or') })
    },
    get description() {
      return GRAVITY_DRILL.description
    },
    get rates() {
      return EAR_DRILLS.gravity
    },
    keycaps: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  }
}

export function GravityDrill(props: {
  onBack: () => void
  /** A lesson's set of some of the twelve; the whole drill without. */
  subset?: EarSubset | null
}): JSX.Element {
  // A stage is mounted per drill and per set, never re-pointed.
  // eslint-disable-next-line solid/reactivity
  const subset = props.subset
  if (!subset) {
    return (
      <HomeDrill
        onBack={props.onBack}
        set={GRAVITY_SET}
        copy={gravityCopy(null)}
      />
    )
  }
  const set = narrowDegreeSet(GRAVITY_SET, subset)
  return (
    <HomeDrill
      onBack={props.onBack}
      set={set}
      copy={gravityCopy(set.degrees.map(degreeLabel))}
    />
  )
}
