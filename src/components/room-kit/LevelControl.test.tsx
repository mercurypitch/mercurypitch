// ============================================================
// The level control: the pill's name, at each level, and its sheet's line
// ============================================================
//
// The pill shows the level's name alone; its accessible name says what the
// pill is as well ("Level: Singer"), so a screen reader hears more than a
// word. The name follows the level picked here or in Settings.
//
// The sheet says that the other exercises use the level too. On the web it
// names the setting that holds it. The app's Settings has no such row, so
// there it names none.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import { EXERCISE_LEVELS, setExerciseLevel } from '@/stores/exercise-level'
import { LevelControl } from './LevelControl'

const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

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
  build.native = false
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

describe("the line under the sheet's heading", () => {
  const lineIn = (native: boolean): string | null | undefined => {
    build.native = native
    render(() => <LevelControl lines={LINES} testId="room-level" />)
    fireEvent.click(screen.getByTestId('room-level'))
    return screen.getByRole('heading', { name: 'Level' }).nextElementSibling
      ?.textContent
  }

  it('names the setting on the web, where Settings has it', () => {
    expect(lineIn(false)).toBe(
      'This is the Accuracy Tier from Settings, so your other exercises use it too.',
    )
  })

  it('names no setting in the app, whose Settings has none', () => {
    expect(lineIn(true)).toBe('Your other exercises use this level too.')
  })
})
