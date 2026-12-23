// ============================================================
// The free taste on the cards in English, pinned before its words move
// ============================================================
//
// The line each card of the exercise picker has while the gate is on, and
// each card of the Ear rooms, as a singer finds them: some rooms untouched,
// some part used, some done. These cases were written before the words moved
// into their messages module and stay as they are through the move, so the
// move is seen to change no word.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as FreeTaste from '@/stores/free-taste-store'

/** Runs each room has given already; the rest are untouched. */
const USED: Readonly<Record<string, number>> = {
  'echo-stars': 1,
  'warm-up-path': 1,
  'first-note-stage': 1,
  'leap-cliffs': 2,
  'harmony-lake': 3,
}

// The gate on and no subscription, as a store build is before a purchase.
vi.mock('@/stores/free-taste-store', async (importOriginal) => ({
  ...(await importOriginal<typeof FreeTaste>()),
  tasteShows: () => true,
  tasteRunsUsed: (id: string) => USED[id] ?? 0,
}))

import { EarRoomsRow } from './EarRoomsRow'
import { ExercisePicker } from './ExercisePicker'

/** Each card's room and its line of the taste, in the order they stand. */
const lines = (testId: string): (string | null | undefined)[][] =>
  screen
    .getAllByTestId(testId)
    .map((line) => [
      line.closest<HTMLElement>('[data-exercise]')?.dataset.exercise,
      line.textContent,
    ])

afterEach(cleanup)

describe('the free taste on the cards', () => {
  it("reads on each of the picker's nine", () => {
    render(() => (
      <ExercisePicker isOpen close={() => undefined} onPick={() => undefined} />
    ))

    expect(lines('sing-exercise-taste')).toEqual([
      ['long-note-lantern', '1 free run'],
      ['echo-stars', 'Free runs used'],
      ['warm-up-path', 'Free warm-up used'],
      ['lip-roll-bay', '1 free run'],
      ['ng-slides-bridge', '1 free run'],
      ['home-note-lighthouse', '3 free runs'],
      ['first-note-stage', '2 free runs left'],
      ['leap-cliffs', '1 free run left'],
      ['harmony-lake', 'Free runs used'],
    ])
  })

  it('reads on each Ear room', () => {
    render(() => <EarRoomsRow onOpen={() => undefined} />)

    expect(lines('ear-rooms-taste')).toEqual([
      ['home-note-lighthouse', '3 free runs'],
      ['first-note-stage', '2 free runs left'],
      ['leap-cliffs', '1 free run left'],
      ['harmony-lake', 'Free runs used'],
    ])
  })
})
