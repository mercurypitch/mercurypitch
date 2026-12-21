// ============================================================
// Merc's demos: the notes of a slide, either way and near either end
// ============================================================

import { describe, expect, it } from 'vitest'
import { GLIDE_HIGHEST, GLIDE_LOWEST, MOVE_SEC, } from '@/features/echo/merc-glide'
import type { SlideWay } from './merc-demos'
import { SLIDE_SEMITONES, SLIDE_STEP_SEC, slideNotes } from './merc-demos'

const midis = (from: number, way: SlideWay): number[] =>
  slideNotes(from, way).map((note) => note.midi)

describe("the notes of Merc's slides", () => {
  it('go down, or up, from the note the singer held, a semitone at a time', () => {
    expect(midis(52, 'down')).toEqual([52, 51, 50, 49, 48, 47, 46, 45, 44, 43])
    expect(midis(52, 'up')).toEqual([52, 53, 54, 55, 56, 57, 58, 59, 60, 61])
  })

  it('join each to the next, so the voice never rests', () => {
    const notes = slideNotes(57, 'up')

    for (const [i, note] of notes.slice(1).entries()) {
      expect(note.at).toBeCloseTo(notes[i].at + notes[i].seconds, 9)
    }
  })

  it('come evenly, two to a move: what makes the steps one slide', () => {
    expect(MOVE_SEC).toBeCloseTo(2 * SLIDE_STEP_SEC, 9)
  })

  it('are as many near either end of his voice, and stay inside it', () => {
    for (const from of [20, 38, 60, 80, 100]) {
      for (const way of ['down', 'up'] as const) {
        const notes = midis(from, way)

        expect(notes).toHaveLength(SLIDE_SEMITONES + 1)
        expect(Math.min(...notes)).toBeGreaterThanOrEqual(GLIDE_LOWEST)
        expect(Math.max(...notes)).toBeLessThanOrEqual(GLIDE_HIGHEST)
      }
    }
  })
})
