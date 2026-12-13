// ============================================================
// The Ear rooms on the Ear Lab tab: a card a room, its best on it
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isWebRoom } from '@/features/exercises/rooms/web-room-ids'
import { setExerciseLevel } from '@/stores/exercise-level'
import { recordHarmonyBest, resetHarmonyStoreForTests, } from '@/stores/harmony-store'
import { recordHomeNoteBest, resetHomeNoteStoreForTests, } from '@/stores/home-note-store'
import { recordLeapBest, resetLeapStoreForTests } from '@/stores/leap-store'
import { EarRoomsRow } from './EarRoomsRow'

/** The build, as each case has it: the web's until a case says. */
const build = vi.hoisted(() => ({ native: false, gate: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get PREMIUM_GATE() {
    return build.gate
  },
}))

function card(id: string): HTMLElement {
  const found = screen
    .getAllByTestId('ear-rooms-card')
    .find((one) => one.dataset.exercise === id)
  if (found === undefined) throw new Error(`no card for ${id}`)
  return found
}

describe('the Ear rooms row', () => {
  beforeEach(() => {
    localStorage.removeItem('pitchperfect_leap_bests')
    localStorage.removeItem('pitchperfect_home_note_bests')
    resetLeapStoreForTests()
    resetHarmonyStoreForTests()
    resetHomeNoteStoreForTests()
    setExerciseLevel('singer')
  })

  afterEach(() => {
    cleanup()
  })

  it('has a card for each Ear room, which opens it', () => {
    const onOpen = vi.fn()
    render(() => <EarRoomsRow onOpen={onOpen} />)
    expect(
      screen
        .getAllByTestId('ear-rooms-card')
        .map((one) => one.dataset.exercise),
    ).toEqual([
      'home-note-lighthouse',
      'first-note-stage',
      'leap-cliffs',
      'harmony-lake',
    ])
    fireEvent.click(card('leap-cliffs'))
    expect(onOpen).toHaveBeenCalledWith('leap-cliffs')
  })

  it('says the rooms are Premium on a build that sells them', () => {
    render(() => <EarRoomsRow onOpen={() => undefined} />)
    expect(screen.getByTestId('ear-rooms-row').textContent).toContain('Premium')
  })

  it('tags no room Premium, and counts no taste, in a native build without the gate', () => {
    // A native build without Cloud: every room opens, so nothing is for sale.
    build.native = true
    build.gate = false
    try {
      render(() => <EarRoomsRow onOpen={() => undefined} />)
      const row = screen.getByTestId('ear-rooms-row')
      expect(row.textContent).not.toContain('Premium')
      expect(screen.queryByTestId('ear-rooms-taste')).toBeNull()
      expect(screen.getAllByTestId('ear-rooms-card')).toHaveLength(4)
    } finally {
      build.native = false
    }
  })

  it("lists only the rooms the web opens, free, on the web's tab", () => {
    // Arrange: the web opens three of the four (web-room-ids.ts).
    const onOpen = vi.fn()
    render(() => <EarRoomsRow onOpen={onOpen} opens={isWebRoom} free />)

    // Assert
    expect(
      screen
        .getAllByTestId('ear-rooms-card')
        .map((one) => one.dataset.exercise),
    ).toEqual(['home-note-lighthouse', 'leap-cliffs', 'harmony-lake'])
    expect(screen.queryByText('Premium')).toBeNull()
    fireEvent.click(card('harmony-lake'))
    expect(onOpen).toHaveBeenCalledWith('harmony-lake')
  })

  it('shows no best on a room not yet run', () => {
    render(() => <EarRoomsRow onOpen={() => undefined} />)
    expect(screen.queryAllByTestId('ear-rooms-best')).toEqual([])
  })

  it("shows each room's best at the singer's level on its card", () => {
    recordLeapBest('singer', { landed: 5, rounds: 6, seconds: 0.6, at: 1 })
    recordHomeNoteBest('learning', { found: 6, rounds: 6, seconds: 1.1, at: 1 })
    render(() => <EarRoomsRow onOpen={() => undefined} />)
    expect(card('leap-cliffs').textContent).toContain('Best 5 of 6')
    recordHarmonyBest('singer', {
      inHarmony: 4,
      lines: 6,
      notesLanded: 21,
      notes: 24,
      at: 1,
    })
    expect(card('harmony-lake').textContent).toContain('Best 4 of 6')
    // Home note's best is at another level: not the singer's.
    expect(card('home-note-lighthouse').textContent).not.toContain('Best')
    setExerciseLevel('learning')
    expect(card('home-note-lighthouse').textContent).toContain('Best 6 of 6')
    expect(card('leap-cliffs').textContent).not.toContain('Best')
  })
})
