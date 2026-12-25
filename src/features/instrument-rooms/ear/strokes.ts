// ============================================================
// Strokes: the notes a player strikes at once
// ============================================================

import type { ScoreNote } from '../run/room-score'

/** Two notes this close start together. */
const TOGETHER_BEATS = 0.02

export interface Stroke {
  readonly startBeat: number
  readonly notes: readonly ScoreNote[]
}

/** The strokes of a list of notes; `notes` is by beat. */
export function strokesOf(notes: readonly ScoreNote[]): Stroke[] {
  const strokes: { startBeat: number; notes: ScoreNote[] }[] = []
  for (const note of notes) {
    const last = strokes.at(-1)
    if (last !== undefined && note.startBeat - last.startBeat < TOGETHER_BEATS)
      last.notes.push(note)
    else strokes.push({ startBeat: note.startBeat, notes: [note] })
  }
  return strokes
}
