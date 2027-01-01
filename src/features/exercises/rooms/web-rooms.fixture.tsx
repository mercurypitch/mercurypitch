// ============================================================
// The web's way in to the exercise rooms, state by state
// ============================================================
//
// The strip of rooms at the top of the Exercises tab, and the frame a room
// opens in, as it waits for the room. The English pins and the
// pseudo-language walk read the same screens.
//
// A test that uses this mocks the rooms themselves (web-room-screens.tsx)
// with one that never comes.

import { cleanup, render } from '@solidjs/testing-library'
import { EXERCISE_HARMONY_LAKE } from '@/lib/domain/exercise-contracts'
import RoomsStrip from './RoomsStrip'
import type { WebRoomId } from './web-room-ids'
import WebRoomHost from './WebRoomHost'

const nothing = (): void => undefined

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  localStorage.clear()
}

const frameOf = (id: WebRoomId): HTMLElement => {
  render(() => <WebRoomHost id={id} onBack={nothing} onSong={nothing} />)
  // The frame is portalled to the body.
  const frame = document.querySelector<HTMLElement>('[data-testid="web-room"]')
  if (frame === null) throw new Error('no room is open')
  return frame
}

export const SCREENS = {
  'the strip of rooms': () =>
    render(() => <RoomsStrip onOpen={nothing} />).container,
  'a room that is opening': () => frameOf(EXERCISE_HARMONY_LAKE),
  // No way leads here: a room has its name from the catalogue it came from.
  'a room the catalogue does not know': () =>
    frameOf('a-room-of-tomorrow' as WebRoomId),
} satisfies Record<string, () => HTMLElement>

export type Screen = keyof typeof SCREENS
