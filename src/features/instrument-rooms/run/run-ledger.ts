// ============================================================
// Run ledger: which of the notes asked for landed, so far
// ============================================================
//
// The one record of a run, whatever marked it: a key, a keyboard on a cable
// or the microphone. A player who goes back to an earlier bar is asked for
// its notes again, so what was marked from there on is struck out.

import type { Accessor } from 'solid-js'
import { createSignal } from 'solid-js'
import type { AskedNote } from '@/lib/room-songs/run-tally'
import type { ScoreNote } from './room-score'

export type NoteMark = 'landed' | 'missed'

export interface RunLedger {
  landed: Accessor<number>
  /** Anything was heard or pressed during this run. */
  played: Accessor<boolean>
  notePlayed(): void
  mark(note: ScoreNote, mark: NoteMark): void
  markOf(noteId: string): NoteMark | undefined
  /** Ask again for everything from this beat on. */
  strikeFrom(beat: number): void
  clear(): void
  notes(): AskedNote[]
}

export function createRunLedger(): RunLedger {
  const marks = new Map<string, { beat: number; mark: NoteMark }>()
  const [landed, setLanded] = createSignal(0)
  const [played, setPlayed] = createSignal(false)
  const count = (): void => {
    let sum = 0
    for (const { mark } of marks.values()) if (mark === 'landed') sum += 1
    setLanded(sum)
  }
  return {
    landed,
    played,
    notePlayed: () => void setPlayed(true),
    mark(note, mark) {
      const before = marks.get(note.id)?.mark
      marks.set(note.id, { beat: note.startBeat, mark })
      if (before === mark) return
      if (mark === 'landed') {
        setPlayed(true)
        setLanded((sum) => sum + 1)
      } else if (before === 'landed') setLanded((sum) => sum - 1)
    },
    markOf: (noteId) => marks.get(noteId)?.mark,
    strikeFrom(beat) {
      for (const [id, entry] of marks) if (entry.beat >= beat) marks.delete(id)
      count()
    },
    clear() {
      marks.clear()
      setLanded(0)
      setPlayed(false)
    },
    notes: () =>
      [...marks.values()]
        .sort((left, right) => left.beat - right.beat)
        .map(({ beat, mark }) => ({ beat, landed: mark === 'landed' })),
  }
}
