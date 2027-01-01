// ============================================================
// First Light's Map, in English
// ============================================================
//
// Every state of map.fixture.tsx, word for word: the rooms and what each one
// is, the room that is lit and why, the doors, the lessons, and the lines
// about the launch gift and the voiceprint to save.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import type { MapState } from './map.fixture'
import { begin, clearAway, MAPS } from './map.fixture'

beforeEach(begin)
afterEach(clearAway)

const LIT = 'Your first stop'
const TOUR = 'Take the tour'

const EXERCISES =
  'A library of twenty-one short drills for range, agility, intervals and control.'
const ASCENT = 'A seven-week guided course: one themed week at a time.'
const KARAOKE =
  'Your own songs turned into karaoke: the vocal split out, with lyrics and scoring.'
const OFFER =
  'Use all 5 by 14 January and your next credit pack comes with 10 extra credits.'

/** The lit room's card, which ends with its tour where it has one. */
const lit = (
  title: string,
  line: string,
  reason: string,
  tour: string[] = [TOUR],
): string[] => ['picture: ', title, LIT, line, reason, ...tour]

const SAID: Record<MapState, string[]> = {
  'a first run, with nothing measured': [
    'Your map',
    'Choose your next room',
    "Everything here is free and runs on your own device. Start where we've pointed you, or go anywhere you like: nothing is locked.",
    ...lit(
      'Singing',
      'The live singing stage: every note you sing, drawn and scored as it happens.',
      'Start here: everything else branches off it.',
    ),
    'picture: ',
    'Exercises',
    EXERCISES,
    TOUR,
    'picture: ',
    'The Ascent',
    ASCENT,
    TOUR,
    'picture: ',
    'Karaoke',
    KARAOKE,
    'picture: ',
    'Jam',
    'A shared room for singing together in real time. Send someone the code.',
    TOUR,
    'picture: ',
    'Analysis',
    'A plain-language read of your voice: where your pitch went, how steady you held it, and what your tone is made of.',
    TOUR,
    'And also',
    'Challenges',
    'Guitar',
    'Piano',
    'Voice Mirror',
    'Lessons',
    'Start singing',
    'picture: ',
    'Lessons',
    'What is a note?',
    'Find Your Pitch: free lessons on notes and singing',
    'name: MercuryPitch phone apps',
    'name: Coming soon: App Store. Opens a video of the app on YouTube, in a new tab.',
    'Coming soon',
    'App Store',
    'name: Coming soon: Google Play. Opens a video of the app on YouTube, in a new tab.',
    'Coming soon',
    'Google Play',
  ],
  'the button, when the Map is opened again': ['Done'],
  'the room for a note that wavers': lit(
    'Exercises · Long Note',
    EXERCISES,
    "Your tone wavers when you hold. Let's steady it.",
  ),
  'the room for an ear that is close': lit(
    'Exercises · Interval Trainer',
    EXERCISES,
    'Your ear is close but not yet locked onto the note.',
  ),
  'the room for a narrow range': lit(
    'The Ascent · Range week',
    ASCENT,
    "There's more voice up there than you're using.",
  ),
  'the room for a solid take': lit(
    'Karaoke',
    KARAOKE,
    "That was solid. You're ready to sing a real song.",
    [],
  ),
  'Karaoke, with the gift on it': [
    'picture: ',
    'Launch gift',
    'Karaoke',
    KARAOKE,
  ],
  // The offer's line stands under the gift's: its own line on the screen, and
  // no letter between the two here.
  'a gift to sign up for': [
    `Launch gift: up to 5 free song separations with a free account. Get my gift ${OFFER}`,
  ],
  'a gift of one song to sign up for': [
    'Launch gift: 1 free song separation with a free account. Get my gift',
  ],
  'a gift that waits': [
    `Your launch gift is waiting: up to 5 free song separations. Claim my gift ${OFFER}`,
  ],
  'a gift of one song that waits': [
    'Your launch gift is waiting: 1 free song separation. Claim my gift',
  ],
  'a voiceprint to save': [
    'Your voiceprint is saved in this browser only. Save it to a free account',
  ],
  'a voiceprint to save, with the gift': [
    'Your voiceprint is saved in this browser only. Save it and get the launch gift',
  ],
}

describe("First Light's Map, in English", () => {
  it.each(Object.keys(MAPS) as MapState[])('says it in %s', (name) => {
    expect(saidIn(MAPS[name]())).toEqual(SAID[name])
  })
})
