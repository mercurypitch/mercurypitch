// ============================================================
// Struck notes: which of them still ring
// ============================================================

/** What became of a stroke the player was asked for. */
export type TabStroke = 'landed' | 'missed'

/** Beats in which a struck note fades once it has ended. */
export const STRUCK_FADE_BEATS = 0.3

interface Ringing {
  readonly stringIndex: number
  readonly startBeat: number
  readonly durationBeats: number
  readonly isBacking: boolean
}

export interface StruckNote<Note> {
  readonly note: Note
  /** Beats until it ends; below zero, it has. */
  readonly endsInBeats: number
}

/**
 * The notes that ring or have just ended, the first struck first. A string
 * that was struck again holds the newer note alone.
 */
export function struckNotes<Note extends Ringing>(
  visible: readonly { readonly note: Note }[],
  playheadBeat: number,
): StruckNote<Note>[] {
  const newest = new Map<number, Note>()
  for (const { note } of visible) {
    if (note.isBacking || note.startBeat >= playheadBeat) continue
    const other = newest.get(note.stringIndex)
    if (other === undefined || other.startBeat < note.startBeat)
      newest.set(note.stringIndex, note)
  }
  return [...newest.values()]
    .map((note) => ({
      note,
      endsInBeats: note.startBeat + note.durationBeats - playheadBeat,
    }))
    .filter(({ endsInBeats }) => endsInBeats > -STRUCK_FADE_BEATS)
    .sort((left, right) => left.note.startBeat - right.note.startBeat)
}
