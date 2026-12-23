// ============================================================
// A whole run, as the mixer hears it: the song, and three microphones
// ============================================================
//
// Twelve phrases of eight quarter-second notes, a rest of two seconds after
// each, and a microphone that runs 0.2 s late, as Bluetooth ones do. For the
// tests that end a run: jsdom has nobody to sing one.

import type { HeardFrame } from './heard-run'

const NOTES = [60, 64, 67, 62, 65, 69, 59, 66]
const PHRASE = 64 + 60
const FRAMES = 12 * PHRASE
const LATE = 6

const songAt = (frame: number): number =>
  frame < 0 || frame % PHRASE >= 64
    ? 0
    : 440 * 2 ** ((NOTES[Math.floor((frame % PHRASE) / 8)] - 69) / 12)

const off = (freq: number, cents: number): number => freq * 2 ** (cents / 1200)

const heard = (mic: (frame: number) => number): HeardFrame[] =>
  Array.from({ length: FRAMES }, (_, frame) => ({
    time: frame / 30,
    ref: songAt(frame),
    mic: mic(frame - LATE),
  }))

/** In tune the way a person is, never dead on. */
const singer = (frame: number): number =>
  off(songAt(frame), Math.floor(frame / 8) % 2 === 0 ? 24 : -31)

/** Every note sung in tune. */
export const SUNG = heard(singer)

/** Two seconds of it, and then nothing. */
export const HARDLY_SUNG = heard((frame) => (frame < 60 ? singer(frame) : 0))

/** Nobody sings: the song from the speakers, exact, and at times lost under
    its band, which is heard in the rests as well. */
export const FROM_THE_SPEAKERS = heard((frame) =>
  songAt(frame) === 0
    ? 110
    : off(songAt(frame), [2, -21, 4, 380][Math.floor(frame / 16) % 4]),
)
