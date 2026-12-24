// ============================================================
// The level control: the pill's name, at each level
// ============================================================
//
// The pill shows the level's name alone; its accessible name says what the
// pill is as well ("Level: Singer"), so a screen reader hears more than a
// word. The name follows the level picked here or in Settings.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { EXERCISE_LEVELS, setExerciseLevel } from '@/stores/exercise-level'
import { LevelControl } from './LevelControl'

const LINES = {
  learning: 'Wide band',
  singer: 'Middle band',
  professional: 'Narrow band',
} as const

beforeEach(() => {
  setExerciseLevel('singer')
})

afterEach(() => {
  cleanup()
  setExerciseLevel('singer')
})

describe("the level pill's name", () => {
  it('names the pill and the level it shows, at each level', () => {
    render(() => <LevelControl lines={LINES} testId="room-level" />)
    const pill = screen.getByTestId('room-level')

    expect([pill.getAttribute('aria-label'), pill.textContent]).toEqual([
      'Level: Singer',
      'Singer',
    ])
    setExerciseLevel('professional')
    expect([pill.getAttribute('aria-label'), pill.textContent]).toEqual([
      'Level: Professional',
      'Professional',
    ])
    setExerciseLevel('learning')
    expect([pill.getAttribute('aria-label'), pill.textContent]).toEqual([
      'Level: Learning',
      'Learning',
    ])
  })

  it('says the short name beside another pill, and the whole one to a screen reader', () => {
    render(() => <LevelControl lines={LINES} short testId="room-level" />)
    const pill = screen.getByTestId('room-level')
    const said = EXERCISE_LEVELS.map((level) => {
      setExerciseLevel(level)
      return [pill.getAttribute('aria-label'), pill.textContent]
    })

    expect(said).toEqual([
      ['Level: Learning', 'Learning'],
      ['Level: Singer', 'Singer'],
      ['Level: Professional', 'Pro'],
    ])
    fireEvent.click(pill)
    expect(
      screen.getAllByTestId('room-level-option').map((one) => one.textContent),
    ).toEqual([
      `Learning${LINES.learning}`,
      `Singer${LINES.singer}`,
      `Professional${LINES.professional}`,
    ])
  })
})
