// ============================================================
// Either marks: a note lands on the room's keys or through the microphone
// ============================================================
//
// The Piano room can be played two ways at once. A note is landed when either
// says so. It is missed when the keys were not pressed and, while the room
// listens, the microphone was asked about it and did not hear it either: a
// note it cannot speak for is then left out of the count.

import type { ScoreNote } from '../run/room-score'
import type { NoteMark, RunLedger } from '../run/run-ledger'
import type { RunMarker } from '../run/run-marker'

export type MarkInto = Pick<RunLedger, 'mark' | 'notePlayed'>

export interface EitherMarksOptions {
  readonly ledger: MarkInto
  readonly keys: (into: MarkInto) => RunMarker
  readonly mic: (into: MarkInto) => RunMarker
  /** The room listens to this song now. */
  readonly listening: () => boolean
}

export function createEitherMarks(options: EitherMarksOptions): RunMarker {
  const { ledger, listening } = options
  let landed = new Set<string>()
  /** Missed by one of the two, which waits for the other's word. */
  let missed = { keys: new Set<string>(), mic: new Set<string>() }
  const other = { keys: 'mic', mic: 'keys' } as const

  const from = (source: 'keys' | 'mic'): MarkInto => ({
    notePlayed: () => ledger.notePlayed(),
    mark(note: ScoreNote, mark: NoteMark) {
      if (mark === 'landed') {
        landed.add(note.id)
        ledger.mark(note, mark)
        return
      }
      missed[source].add(note.id)
      if (landed.has(note.id)) return
      const alone = source === 'keys' && !listening()
      if (alone || missed[other[source]].has(note.id)) ledger.mark(note, mark)
    },
  })
  const both = [options.keys(from('keys')), options.mic(from('mic'))]

  return {
    begin(score, beat) {
      landed = new Set()
      missed = { keys: new Set(), mic: new Set() }
      for (const one of both) one.begin(score, beat)
    },
    frame(beat, speed) {
      for (const one of both) one.frame(beat, speed)
    },
    rest(beat) {
      for (const one of both) one.rest(beat)
    },
    finish(beat, speed) {
      for (const one of both) one.finish(beat, speed)
    },
  }
}
