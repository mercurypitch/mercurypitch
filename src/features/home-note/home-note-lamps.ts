// ============================================================
// Home note's lamps — the intro's chords as they play, the run's keys after
// ============================================================
//
// Two rows of small lights, from the Ear rooms canvas (27 Oct 2026). While
// the band plays, one lamp a chord under the chip, I, IV and V as the
// level's intro has them: each lit as its chord reaches the speaker, left
// glowing once it has passed. At the result, one lamp a key of the run: lit
// for a home found, an empty ring for one missed. A lamp of the result is a
// button: it plays that key's intro again, and Merc sings its home.
//
// What the lamps show, as pure functions: HomeNoteLamps.tsx draws them.

import { midiToNoteNameOctave } from '@/lib/note-utils'
import { HOME_NOTE } from './home-note.messages'
import type { RoundOutcome } from './home-note-machine'
import type { Chord } from './home-note-rules'

/** A chord's lamp: still to come, sounding now, or passed. */
export type ChordLampState = 'toCome' | 'playing' | 'played'

/**
 * Lamp `index` of the intro, when `begun` of its chords have reached the
 * speaker and `over` says the band has stopped.
 */
export function chordLampState(
  index: number,
  begun: number,
  over: boolean,
): ChordLampState {
  if (index >= begun) return 'toCome'
  return index === begun - 1 && !over ? 'playing' : 'played'
}

/**
 * The intro's lamps in words, for a screen reader: each chord as a
 * musician says it ("the one"), and how it stands, in a list.
 */
export function chordLampsLabel(
  chords: readonly Chord[],
  begun: number,
  over: boolean,
): string {
  const lamps = chords.map((chord, i) =>
    HOME_NOTE.chordLamp({
      chord: HOME_NOTE.chord(chord),
      state: HOME_NOTE.chordState(chordLampState(i, begun, over)),
    }),
  )
  return HOME_NOTE.chordsSaid({ chords: lamps.join(', ') })
}

/** A note's name as it is said: "A#3" is "A sharp 3". */
export function saidNote(midi: number): string {
  const name = midiToNoteNameOctave(midi)
  const sharp = name.indexOf('#')
  return sharp === -1
    ? name
    : HOME_NOTE.sharpNote({
        letter: name.slice(0, sharp),
        octave: name.slice(sharp + 1),
      })
}

/** A key's lamp at the result, in words: what its button does. */
export function keyLampLabel(outcome: RoundOutcome): string {
  return HOME_NOTE.keySaid(outcome.landed ? 'found' : 'missed', {
    index: outcome.round.index + 1,
    note: saidNote(outcome.round.home),
  })
}
