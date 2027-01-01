// ============================================================
// The hall First Light opens on, in English
// ============================================================
//
// Every state of museum-hall.fixture.tsx, word for word: the title, the card
// of the chosen room, the arches and what a screen reader hears of them, and
// the two switches at the bottom.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, describe, expect, it } from 'vitest'
import { LESSON_DONE_KEY } from '@/lib/lesson-done'
import { saidIn } from '@/tests/helpers/said-in'
import { allLessonsDone, chosen, clearAway, hall, ROOMS_OF_THE_HALL, } from './museum-hall.fixture'

afterEach(clearAway)

/** The chosen room's card: what it is for, its name and place, one line and
 *  its button. */
const CARD: Record<(typeof ROOMS_OF_THE_HALL)[number], string[]> = {
  ear: [
    'Train your ear',
    'Ear Lab · Chronometer Workshop',
    'Cents, milliseconds and chords. Measured in real units.',
    'Open Ear Lab',
  ],
  piano: [
    'Play piano',
    'Piano · Afterglow Studio',
    'Falling notes, staff or keys. Connect a MIDI keyboard or play on screen.',
    'Enter Piano Night',
  ],
  drums: [
    'Play drums',
    'Drums · Tracking Room',
    'Touch, keys or an e-kit. See every hit timed in milliseconds.',
    'Enter Drum Night',
  ],
  karaoke: [
    'Sing songs',
    'Karaoke · Mercury Theater',
    'Lift the vocal from your songs, sing with synced lyrics and live pitch.',
    'Enter Karaoke Night',
  ],
  sing: [
    'Voice & pitch',
    'Sing · Vocal Sanctuary',
    'Live pitch stage, 21 vocal drills and a 60-second Voice Mirror check.',
    'Start singing',
  ],
  guitar: [
    'Play guitar',
    'Guitar · Rehearsal Hall',
    'Guitar Pro and MIDI tabs on a highway, tuner and phrase listening.',
    'Enter Guitar Night',
  ],
  jam: [
    'Play together',
    'Jam Rooms · Live P2P Session',
    'Sing or plug in guitar, keys, bass or drums with live audio and video.',
    'Open Jam Rooms',
  ],
  studio: [
    'Record & mix',
    'Studio · Local Multitrack',
    'Layer kept takes and audio files, mix tracks and export WAV locally.',
    'Open Studio',
  ],
  lessons: [
    'Learn fundamentals',
    'Free Lessons · Find Your Pitch',
    'Short interactive lessons in music theory and singing with sound toys.',
    'Start Lesson 1',
  ],
}

/** The singing room for somebody who has sung here before. */
const SING_AGAIN = [...CARD.sing.slice(0, 3), 'Open Singing', 'New voiceprint']

/** The whole hall, with this card and this way out. */
const hallWith = (card: string[], leave: string): string[] => [
  'picture: ',
  'MercuryPitch',
  'Pick a room.Make a sound.',
  ...card,
  'name: Jump to room',
  'Ear Lab',
  'Piano',
  'Drums',
  'Karaoke',
  'Sing',
  'Guitar',
  'name: More surfaces',
  'Also open',
  'Jam Rooms',
  'Studio',
  'Free Lessons',
  'Terms',
  'Privacy',
  'picture: ',
  'picture: ',
  'name: Practice rooms',
  'name: Ear Lab, Chronometer Workshop',
  'Ear Lab',
  'name: Piano, Afterglow Studio',
  'Piano',
  'name: Drums, Tracking Room',
  'Drums',
  'name: Karaoke, Mercury Theater',
  'Karaoke',
  'name: Sing, Vocal Sanctuary',
  'Sing',
  'name: Guitar, Rehearsal Hall',
  'Guitar',
  'picture: ',
  'picture: ',
  'name: Sky atmosphere',
  'Auto',
  'Day',
  'Night',
  'name: Door sounds',
  'tip: Door sounds',
  'name: Skip the intro',
  leave,
]

describe("First Light's hall, in English", () => {
  it('says it all to somebody new', () => {
    expect(saidIn(hall())).toEqual(hallWith(CARD.sing, 'Skip to Home'))
  })

  it('offers a fresh voiceprint and the way home to somebody who is back', () => {
    expect(saidIn(hall(true))).toEqual(hallWith(SING_AGAIN, 'Home'))
  })

  it.each(ROOMS_OF_THE_HALL)('says what the room %s is', (room) => {
    expect(saidIn(chosen(room))).toEqual(CARD[room])
  })

  it('opens the lesson a visitor has come to, by its number', () => {
    window.localStorage.setItem(LESSON_DONE_KEY, '[1,2]')
    expect(saidIn(chosen('lessons')).at(-1)).toBe('Start Lesson 3')
  })

  it('opens the list of lessons once every one is done', () => {
    allLessonsDone()
    expect(saidIn(chosen('lessons')).at(-1)).toBe('Open the lessons')
  })

  it('keeps both buttons on the singing room chosen again', () => {
    expect(saidIn(chosen('sing', true))).toEqual(SING_AGAIN)
  })
})
