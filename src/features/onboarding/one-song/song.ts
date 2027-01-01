// ============================================================
// One song: the song itself, as numbers (pure)
// ============================================================
//
// An eight-bar song of our own, twenty seconds long, that goes round and
// round while the visitor walks through the rooms. It has one word to sing,
// "oh", so there is nothing to read and nothing to translate. The melody, the
// chords, the left hand, the drum hits and the loudness of each part are in
// one-song.json; the sound files beside it were made from the same numbers.
//
// Every time in here is in seconds from the start of the loop, and `until`
// answers across its end: a note at 0.0 is 0.2 s ahead at 19.8.

import file from './one-song.json'

/** The length of the loop, a bar and a beat, in seconds (96 to the minute). */
export const LOOP_SEC = 20
export const BEAT_SEC = 0.625
export const BAR_SEC = 2.5

/** The parts of the song that sound, one file each. */
export const PARTS = [
  'voice',
  'piano',
  'guitar',
  'band',
  'bass',
  'crowd',
] as const
export type Part = (typeof PARTS)[number]

/** The drums of the kit in the picture. */
export const DRUMS = [
  'kick',
  'snare',
  'hat',
  'tomh',
  'tom2',
  'toml',
  'crash',
  'ride',
] as const
export type Drum = (typeof DRUMS)[number]

export type ChordName = 'G' | 'Em' | 'C' | 'D'

export interface SongNote {
  index: number
  at: number
  length: number
  midi: number
  bar: number
  /** What is sung on it, as the lyrics write it: "Oh," or "ohhh". */
  word: string
}

/** The song starts over: any number of seconds, brought into the loop. */
export function wrap(value: number, span: number = LOOP_SEC): number {
  return ((value % span) + span) % span
}

/** Seconds until `at` comes round, below zero once it has passed. */
export function until(at: number, now: number): number {
  return wrap(at - now + LOOP_SEC / 2) - LOOP_SEC / 2
}

/** The longer the note, the more of the "oh" is written. */
function held(beats: number): string {
  if (beats < 1.2) return 'h'
  if (beats < 2) return 'hh'
  return beats < 2.8 ? 'hhh' : 'hhhhh'
}

const barOf = (beat: number): number => Math.floor(beat / 4)

export const NOTES: readonly SongNote[] = file.melody.map(
  ([beat, beats, midi], index) => {
    const bar = barOf(beat)
    const before = file.melody.at(index - 1)
    const after = file.melody.at(index + 1)
    const opens =
      index === 0 || before === undefined || barOf(before[0]) !== bar
    const closes =
      index === file.melody.length - 1 ||
      after === undefined ||
      barOf(after[0]) !== bar
    return {
      index,
      at: beat * BEAT_SEC,
      length: beats * BEAT_SEC,
      midi,
      bar,
      word: `${opens ? 'O' : 'o'}${held(beats)}${closes ? '' : ','}`,
    }
  },
)

/** The piano's left hand, shown where the keyboard is wide enough for it. */
export const LEFT_HAND: ReadonlyArray<
  Pick<SongNote, 'at' | 'length' | 'midi'>
> = file.left.map(([beat, beats, midi]) => ({
  at: beat * BEAT_SEC,
  length: beats * BEAT_SEC * 0.94,
  midi,
}))

/** What the drummer of the song plays. */
export const DRUM_HITS: ReadonlyArray<{ at: number; drum: Drum }> =
  file.hits.map(([beat, drum]) => ({
    at: Number(beat) * BEAT_SEC,
    drum: drum as Drum,
  }))

export const CHORDS: ReadonlyArray<{ at: number; name: ChordName }> =
  file.chords.map(([beat, name]) => ({
    at: Number(beat) * BEAT_SEC,
    name: name as ChordName,
  }))

/** Which chord sounds at `now`, as an index into CHORDS. */
export function chordAt(now: number): number {
  let found = CHORDS.length - 1
  CHORDS.forEach((chord, index) => {
    if (chord.at <= now) found = index
  })
  return found
}

/** The bar the song is in. */
export const barAt = (now: number): number => Math.floor(now / BAR_SEC)

/** The note that is sung at `now`, or null in a rest. */
export function noteAt(now: number): SongNote | null {
  return (
    NOTES.find((note) => now >= note.at && now < note.at + note.length) ?? null
  )
}

/** The note sung at `now`, or the next one: what a voice is aiming for. */
export function noteNear(now: number): SongNote {
  const sounding = noteAt(now)
  if (sounding !== null) return sounding
  return NOTES.reduce((best, note) =>
    Math.abs(until(note.at, now)) < Math.abs(until(best.at, now)) ? note : best,
  )
}

/** The example voice's pitch at `now`, glides and vibrato with it, or null. */
export function examplePitch(now: number): number | null {
  const note = noteAt(now)
  if (note === null) return null
  const into = now - note.at
  const before = NOTES[(note.index + NOTES.length - 1) % NOTES.length]
  const joined = Math.abs(before.at + before.length - note.at) < 0.09
  const glide = joined
    ? (before.midi - note.midi) * Math.exp(-((into / 0.05) ** 1.4)) * 0.9
    : -0.9 * Math.exp(-into / 0.045)
  const settled = Math.min(1, Math.max(0, (into - 0.28) / 0.35))
  const vibrato = settled * 0.13 * Math.sin(Math.PI * 2 * 5.3 * into)
  return note.midi + glide + vibrato + 0.05 * Math.sin(into * 4.4 + note.index)
}

/** How finely the loudness of a part is written down, over the whole loop. */
export const WAVE_POINTS = 160

/** How loud a part is at `now`, 0 to about 0.2. */
export function loudness(part: Part, now: number): number {
  const at = Math.floor((wrap(now) / LOOP_SEC) * WAVE_POINTS) % WAVE_POINTS
  return file.waves[part][at]
}

/**
 * How loud the music under the Sing step is around `now`, as a small speaker
 * plays it: what the microphone hears of it (bleed-gate.ts). A little around
 * `now`, because a microphone hears it up to a quarter of a second later.
 */
export function singBed(now: number): number {
  const at = Math.floor((wrap(now) / LOOP_SEC) * WAVE_POINTS)
  return Math.max(
    ...[-1, 0, 1, 2].map(
      (back) => file.singBed[(at - back + WAVE_POINTS) % WAVE_POINTS],
    ),
  )
}

/** The single sounds of shots.mp3: where each begins and how long it is. */
export type ShotName = keyof typeof file.shots
export const SHOTS = file.shots as unknown as Readonly<
  Record<ShotName, readonly [number, number]>
>

/** Every sound file starts with a click at `mark`, and the loop at `lead`. */
export const SOUND_MARK_SEC = file.mark
export const SOUND_LEAD_SEC = file.lead

/** A pitch that the song has beside its tune: where, how long it is heard,
 *  and which of the twelve semitones, with its cents. */
export interface OtherPitch {
  at: number
  length: number
  tone: number
}

const CHORD_TONES: Readonly<Record<ChordName, readonly number[]>> = {
  G: [7, 11, 2],
  Em: [4, 7, 11],
  C: [0, 4, 7],
  D: [2, 6, 9],
}
/** A string rings on after the next chord, and a slide is heard late. */
const STRINGS_RING_SEC = 0.5
const SLIDES_RING_SEC = 0.3

/**
 * What a microphone hears in the music under the Sing step where it does not
 * hear the tune. Which part of it that is depends on the speaker: a phone's
 * has no bass, a computer's has. So it is all of them: the piano's left hand
 * and the guitar's chords as they are written, and the slides between notes,
 * which are written nowhere and were noted down from recordings.
 *
 * Measured on the song played through 60 modeled speakers and rooms (1 Jan
 * 2027): with the tune alone 49 to 67% of what is heard is known to be the
 * song, with all of these 95%. Of somebody who sings beside the tune or in a
 * key of their own it is 3 to 24%.
 */
export const OTHER_PITCHES: readonly OtherPitch[] = [
  ...LEFT_HAND.map(({ at, length, midi }) => ({
    at,
    length: length + STRINGS_RING_SEC,
    tone: midi % 12,
  })),
  ...CHORDS.flatMap(({ at, name }, index) => {
    const next = CHORDS.at(index + 1)?.at ?? LOOP_SEC
    const length = next - at + STRINGS_RING_SEC
    return CHORD_TONES[name].map((tone) => ({ at, length, tone }))
  }),
  ...(file.singOthers as Array<[number, number, number]>).map(
    ([at, length, tone]) => ({ at, length: length + SLIDES_RING_SEC, tone }),
  ),
]
