// ============================================================
// The Ear rooms' bests, word for word, as their ways in say them
// ============================================================
//
// Home note, First note, Leap and Harmony each say their best at the
// singer's level the same way ("Best 5 of 6"): on the picker's card, in
// the exercise row and on the Ear Lab's cards. Each room's line is held
// whole, at two bests.

import { beforeEach, describe, expect, it } from 'vitest'
import { setExerciseLevel } from '@/stores/exercise-level'
import { recordFirstNoteBest, resetFirstNoteStoreForTests, } from '@/stores/first-note-store'
import { recordHarmonyBest, resetHarmonyStoreForTests, } from '@/stores/harmony-store'
import { recordHomeNoteBest, resetHomeNoteStoreForTests, } from '@/stores/home-note-store'
import { recordLeapBest, resetLeapStoreForTests } from '@/stores/leap-store'
import { firstEntry } from './first-entry'
import { harmonyEntry } from './harmony-entry'
import { homeEntry } from './home-entry'
import { leapEntry } from './leap-entry'

beforeEach(() => {
  localStorage.clear()
  resetFirstNoteStoreForTests()
  resetHarmonyStoreForTests()
  resetHomeNoteStoreForTests()
  resetLeapStoreForTests()
  setExerciseLevel('singer')
})

describe("the Ear rooms' bests", () => {
  it('Home note: the rounds whose home note was found', () => {
    recordHomeNoteBest('singer', { found: 5, rounds: 6, seconds: 1.1, at: 1 })
    recordHomeNoteBest('learning', { found: 1, rounds: 4, seconds: 2, at: 1 })

    expect(homeEntry().progress()).toBe('Best 5 of 6')
    setExerciseLevel('learning')
    expect(homeEntry().progress()).toBe('Best 1 of 4')
  })

  it('First note: the entries come in on the note', () => {
    recordFirstNoteBest('singer', {
      onNote: 4,
      found: 5,
      rounds: 6,
      cents: 12,
      at: 1,
    })
    recordFirstNoteBest('learning', {
      onNote: 1,
      found: 2,
      rounds: 3,
      cents: 20,
      at: 1,
    })

    expect(firstEntry().progress()).toBe('Best 4 of 6')
    setExerciseLevel('learning')
    expect(firstEntry().progress()).toBe('Best 1 of 3')
  })

  it('Leap: the leaps landed', () => {
    recordLeapBest('singer', { landed: 5, rounds: 6, seconds: 0.6, at: 1 })
    recordLeapBest('learning', { landed: 1, rounds: 6, seconds: 1.4, at: 1 })

    expect(leapEntry().progress()).toBe('Best 5 of 6')
    setExerciseLevel('learning')
    expect(leapEntry().progress()).toBe('Best 1 of 6')
  })

  it('Harmony: the lines sung in harmony', () => {
    recordHarmonyBest('singer', {
      inHarmony: 4,
      lines: 6,
      notesLanded: 21,
      notes: 24,
      at: 1,
    })
    recordHarmonyBest('learning', {
      inHarmony: 1,
      lines: 6,
      notesLanded: 9,
      notes: 24,
      at: 1,
    })

    expect(harmonyEntry().progress()).toBe('Best 4 of 6')
    setExerciseLevel('learning')
    expect(harmonyEntry().progress()).toBe('Best 1 of 6')
  })
})
