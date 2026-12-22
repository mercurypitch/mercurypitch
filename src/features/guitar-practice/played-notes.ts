// ============================================================
// The notes a player plays, out of what the listening loop hears
// ============================================================
//
// The loop reads the last 40 ms or so of sound, so for a moment after a
// string is picked it still hears the one before it, and its detector
// smooths each reading with the last few. A note taken at the pick itself is
// the note before. So a note is played once its pitch stands: it has to be
// read again after a moment.

/** How long a pitch has to stand: two frames of a 60 Hz screen. */
const STANDS_AFTER_MS = 15

/** Frames without a pitch after which nothing sounds any more. Fewer are a
 *  dropout in a string that still rings. */
const SILENT_FRAMES = 3

/** What one frame of the loop heard. */
export interface HeardFrame {
  /** The pitch, or null where the frame has none. */
  readonly midi: number | null
  /** The level jumped, as it does when a string is picked. */
  readonly picked: boolean
  /** When it was heard, in ms. */
  readonly atMs: number
}

/**
 * Hears the loop's frames one by one, and says when a new note has been
 * played: the frame's own pitch is that note.
 *
 * After a pick any pitch that stands is a new note, the same one again too.
 * Without a pick only another pitch is, as in a hammer-on, and never the same
 * one an octave off: that is the detector slipping on a string that dies away
 * or rings with others.
 */
export function createPlayedNotes(): (frame: HeardFrame) => boolean {
  let sounding: number | null = null
  let reading: number | null = null
  let readSinceMs = 0
  let picked = false
  let silentFrames = 0

  return (frame) => {
    if (frame.picked) {
      picked = true
      reading = null
    }

    if (frame.midi === null) {
      reading = null
      silentFrames += 1
      if (silentFrames >= SILENT_FRAMES) sounding = null
      return false
    }
    silentFrames = 0

    if (frame.midi !== reading) {
      reading = frame.midi
      readSinceMs = frame.atMs
    }
    if (frame.atMs - readSinceMs < STANDS_AFTER_MS) return false

    const ringsOn = sounding !== null && (frame.midi - sounding) % 12 === 0
    if (!picked && ringsOn) return false

    picked = false
    sounding = frame.midi
    return true
  }
}
