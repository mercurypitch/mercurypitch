// A drill has one name, and every list of them says it.

import { describe, expect, it } from 'vitest'
import { exerciseTitle } from '@/features/exercises/ExerciseMenu'
import { exerciseRecordName } from '@/lib/exercise-record-name'
import { DRILL_NAMES } from '@/tests/helpers/drill-names'
import { drillName } from './drill-name'

const EVERY = Object.entries(DRILL_NAMES)

describe("a drill's name", () => {
  it('is the one on its card, or in the bar of its room', () => {
    expect(
      Object.fromEntries(EVERY.map(([id]) => [id, drillName(id)])),
    ).toEqual(DRILL_NAMES)
  })

  it('is what the Exercises page calls it, for each drill with a card', () => {
    const onCards = EVERY.flatMap(([id]) => {
      const title = exerciseTitle(id as keyof typeof DRILL_NAMES)
      return title === undefined ? [] : [[id, title]]
    })
    expect(onCards).toHaveLength(21)
    expect(onCards).toEqual(onCards.map(([id]) => [id, drillName(id)]))
  })

  // A routine comes by a link as well, and anyone can write a link.
  it.each([
    ['moon-walk', 'Moon Walk'],
    ['constructor', 'Constructor'],
  ])('is its id in words where nobody knows it: %s', (id, words) => {
    expect(drillName(id)).toBe(words)
  })

  // What is stored says the same for good, whatever a screen calls a drill.
  it('leaves the name a run is saved under as it was', () => {
    expect(exerciseRecordName('call-response')).toBe('Call Response')
    expect(drillName('call-response')).toBe('Call & Response')
  })
})
