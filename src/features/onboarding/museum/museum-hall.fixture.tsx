// ============================================================
// The Room Hall on a first visit, state by state
// ============================================================
//
// The hall fills the window: a title, a card for the room that is chosen,
// the rooms themselves, and the controls at its corners. The English pins
// and the pseudo-language walk read the same states.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { RELEASED_LESSONS } from '@/lib/current-lesson'
import { LESSON_DONE_KEY } from '@/lib/lesson-done'
import { BeatMuseum } from './BeatMuseum'
import type { MuseumSelectionKey } from './museum-data'
import { MUSEUM_BAYS, MUSEUM_DOCK_ROOMS } from './museum-data'

const nothing = (): void => undefined

/** The hall, as somebody new finds it or somebody back from before. */
export const hall = (back = false): HTMLElement => {
  // The sky is a canvas, which the test's page cannot draw.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  const { container } = render(() => (
    <BeatMuseum
      voiceIntroDone={() => back}
      onContinue={nothing}
      onEnterRoom={nothing}
      onAnotherVoiceprint={nothing}
      onSkip={nothing}
    />
  ))
  return container
}

/** Every room one can choose: the six arches, then the three at the foot. */
export const ROOMS_OF_THE_HALL: readonly MuseumSelectionKey[] = [
  ...MUSEUM_BAYS.map((bay) => bay.key),
  ...MUSEUM_DOCK_ROOMS.map((room) => room.key),
]

/** The card of a room, chosen in the hall. */
export const chosen = (key: MuseumSelectionKey, back = false): HTMLElement => {
  const root = hall(back)
  const bay = root.querySelector<HTMLElement>(`[data-museum-bay="${key}"]`)
  const at = MUSEUM_DOCK_ROOMS.findIndex((room) => room.key === key)
  const inTheDock = screen
    .getByRole('group', { name: 'More surfaces' })
    .querySelectorAll('button')
  fireEvent.click(bay ?? inTheDock[at])
  const card = root.querySelector('h2')?.parentElement
  if (card == null) throw new Error(`no card for ${key}`)
  return card
}

/** Puts back what a state left behind it. Call it after each. */
export function clearAway(): void {
  cleanup()
  vi.restoreAllMocks()
  window.localStorage.removeItem(LESSON_DONE_KEY)
}

/** A visitor who has done every lesson there is. */
export function allLessonsDone(): void {
  window.localStorage.setItem(
    LESSON_DONE_KEY,
    JSON.stringify(RELEASED_LESSONS.map((lesson) => lesson.n)),
  )
}

/** The places behind the arches: names, which stay in English. */
export const VENUES = [
  'Chronometer Workshop',
  'Afterglow Studio',
  'Tracking Room',
  'Mercury Theater',
  'Vocal Sanctuary',
  'Rehearsal Hall',
]
