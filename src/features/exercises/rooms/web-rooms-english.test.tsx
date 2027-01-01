// ============================================================
// The web's way in to the exercise rooms, in English
// ============================================================
//
// Every screen of web-rooms.fixture.tsx, word for word: what it shows and
// what it says to a screen reader.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./web-room-screens', async () => {
  const { createResource } = await import('solid-js')
  const Never = () => {
    const [never] = createResource(
      async () => await new Promise<string>(() => undefined),
    )
    return <>{never()}</>
  }
  return { WEB_ROOM_SCREENS: new Proxy({}, { get: () => Never }) }
})

import { saidIn } from '@/tests/helpers/said-in'
import type { Screen } from './web-rooms.fixture'
import { clearAway, SCREENS } from './web-rooms.fixture'

beforeEach(clearAway)
afterEach(clearAway)

const SAID: Record<Screen, string[]> = {
  'the strip of rooms': [
    'Sing with Merc',
    'Each exercise is a place of its own. Merc shows you how, and it lights up as you sing.',
    'picture: ',
    'Long note',
    'Hold one note and fill the lantern with light.',
    'Merc sings it first',
    'picture: ',
    'Echo',
    'Merc sings a phrase. Sing it back and light the stars.',
    'Merc sings it first',
    'picture: ',
    'Warm-up',
    'Four stops, about three minutes, then a song.',
    'picture: ',
    'Lip roll',
    'Buzz your lips over three waves and light the bay.',
    'Merc sings it first',
    'picture: ',
    'Ng slides',
    'Hum five slides up a fifth and back, and light the bridge.',
    'Merc sings it first',
    'picture: ',
    'Home note',
    'The band plays an intro. Sing the note that feels like home.',
    'Merc sings it first',
    'picture: ',
    'Leap',
    'Merc sings a note and names a leap. Sing his note, then leap.',
    'Merc sings it first',
    'picture: ',
    'Harmony',
    'Merc sings a short line. Sing it a third above him.',
    'Merc sings it first',
  ],
  'a room that is opening': [
    'name: Harmony',
    'name: Back',
    'Harmony',
    'Opening the room',
  ],
  'a room the catalogue does not know': [
    'name: Exercise',
    'name: Back',
    'Exercise',
    'Opening the room',
  ],
}

describe("the web's way in to the rooms, in English", () => {
  it.each(Object.entries(SAID))('says what %s says', (name, said) => {
    expect(saidIn(SCREENS[name as Screen]())).toEqual(said)
  })
})
