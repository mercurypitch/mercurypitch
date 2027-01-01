// ============================================================
// One song: what the visitor is doing, as the canvas reads it
// ============================================================
//
// Written by the taps and the voice, read once a frame by the scenes. Plain
// fields rather than signals: a strum writes six of them in a few
// milliseconds, and nothing outside the canvas follows them. What the page
// around it shows (a label, a button's state) is the controller's, in signals.

import { BOLT, HEART, SONG, STAR } from './guest-signs'
import type { ChordName, Drum } from './song'
import { NOTES } from './song'

/** The singers of the party: names of no one in particular, and English ones,
 *  for a page read all over the world. */
export const GUESTS = [
  { name: 'Grace', color: '#ff6fa8', offset: 0, sign: HEART },
  { name: 'Jack', color: '#57e3c8', offset: 5, sign: STAR },
  { name: 'Emily', color: '#b79bff', offset: -6, sign: BOLT },
  { name: 'Noah', color: '#c6ef6a', offset: 9, sign: SONG },
] as const

export interface DrumTap {
  at: number
  drum: Drum
  word: string
}

export interface Spark {
  at: number
  fromX: number
  fromY: number
  toX: number
  toY: number
  color: string
}

/** A guest's own sign, on its way from their card to the TV. */
export interface Cheer {
  at: number
  guest: number
  fromX: number
  fromY: number
}

export interface PlayState {
  /** The singer's volume in Karaoke Night, 1 to 0. */
  singer: number
  /** The pitch of the voice at a moment of the song clock, or null. */
  voiceAt: (at: number) => number | null
  /** When each note was last played on an instrument; -99 for never. */
  played: number[]
  /** The keys that were hit, and what is said over one that took a note. */
  keys: Array<{ midi: number; at: number; word: string | null }>
  /** When each string was last struck, the highest first. */
  strings: number[]
  taps: DrumTap[]
  sparks: Spark[]
  cheers: Cheer[]
  /** How many guests have come to the party so far. */
  guests: number
}

export const NEVER = -99

export const freshPlay = (): PlayState => ({
  singer: 1,
  voiceAt: () => null,
  played: NOTES.map(() => NEVER),
  keys: [],
  strings: Array.from({ length: 6 }, () => NEVER),
  taps: [],
  sparks: [],
  cheers: [],
  guests: 0,
})

/** The words the canvas writes, in the visitor's language. */
export interface CanvasWords {
  /** The name of the song on the TV. */
  title: string
  /** Under the code on the TV. */
  scan: string
}

export type { ChordName }
