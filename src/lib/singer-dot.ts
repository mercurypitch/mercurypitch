// ============================================================
// Singer dot — where the dot at the end of the singer's line is
// ============================================================
//
// The karaoke stages draw what the singer sings as a line over the song's
// notes, with a dot at its end: the phone's ribbon (ZenPitchRibbon.tsx) and
// the TV's lane (tv-stage/lane.ts). What both hold to lives here.
//
// WHILE SOMEBODY SINGS, the dot is the line's end, and the line goes on where
// the voice does. On a note the voice is drawn in the note's octave, so a
// singer an octave from the record rides the notes. Past the note's end
// nothing says which octave to draw it in, and it must not be another one
// than a moment before: held a little too long, as everybody does, a note
// used to end in a leap of an octave.
//
// WHILE NOBODY SINGS, it waits at the height of the next note, so the singer
// sees where they come in.
//
// Tests: singer-dot.test.ts, tv-stage/lane-dot.test.ts,
// components/ZenPitchRibbon.test.tsx.

/** How long a silence may last before it is one, in seconds: a consonant is shorter. */
export const DOT_HOLD_SEC = 0.3

/** How long the dot takes from one height to the next, in seconds. */
export const DOT_GLIDE_SEC = 0.25

/** `midi` moved by whole octaves to lie nearest `by`. */
export function nearestOctave(midi: number, by: number): number {
  return midi + 12 * Math.round((by - midi) / 12)
}

/**
 * How far a glide has come after `seconds`: 0 to 1, setting off and arriving
 * softly. Where there is less time `within` which to arrive, it goes faster.
 */
export function glided(seconds: number, within = DOT_GLIDE_SEC): number {
  const share = Math.min(
    1,
    Math.max(0, seconds / Math.min(within, DOT_GLIDE_SEC)),
  )
  return share * share * (3 - 2 * share)
}

/** The notes either side of a silent singer. */
export interface NotesAround {
  /** The last note that is over, and when it ended; null before the first. */
  readonly over: { readonly end: number; readonly midi: number } | null
  /** The note sounding, or the next to come: when it came into view, and its end, which is still ahead. Null after the last. */
  readonly next: {
    readonly seen: number
    readonly end: number
    readonly midi: number
  } | null
}

/**
 * The height the dot waits at, at `time`, or null where the song has no
 * notes. It goes on to the next note once the last is over and the next can
 * be seen: through a long break it stays where the last one was. It is there
 * by the time that note ends, however short it is, so the way to the one
 * after it begins where this one ended.
 */
export function waitingMidi(
  { over, next }: NotesAround,
  time: number,
): number | null {
  if (next === null) return over?.midi ?? null
  if (over === null) return next.midi
  const from = Math.max(over.end, next.seen)
  const share = glided(time - from, next.end - from)
  return over.midi + (next.midi - over.midi) * share
}
