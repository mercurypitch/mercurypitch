// ============================================================
// Piano hands: which part of a file each hand plays
// ============================================================
//
// No file says so outright. A part is a hand by its name first, and then, of
// two keyboard parts, by where they lie: the higher is the right one. Every
// other part plays underneath. A file with one keyboard part has one line of
// music for both hands, and nothing to choose.

import type { MidiSong, MidiSongPitchedTrack } from '@/lib/midi-song'
import { isPitchedMidiSongTrack } from '@/lib/midi-song'
import type { Hands } from '@/lib/room-songs/room-song'
import { trackOf } from '../song-facts'

export interface HandParts {
  /** The two hands, or null where the file has one line of music. */
  readonly hands: {
    readonly left: MidiSongPitchedTrack
    readonly right: MidiSongPitchedTrack
  } | null
  /** Played by both hands where there is no telling them apart. */
  readonly single: MidiSongPitchedTrack | null
  readonly underneath: readonly string[]
}

const LEFT = /\b(?:left|lh|l\.\s?h|bass clef|links|izquierda)\b/iu
const RIGHT = /\b(?:right|rh|r\.\s?h|treble|rechts|derecha)\b/iu
/** General MIDI's pianos and other keyboards. */
const isKeyboard = (track: MidiSongPitchedTrack): boolean =>
  track.sourceProgram === undefined
    ? /piano|key|clavi|harpsi/iu.test(`${track.name} ${track.instrumentName}`)
    : track.sourceProgram < 8

const middle = (track: MidiSongPitchedTrack): number =>
  track.notes.reduce((sum, note) => sum + note.midi, 0) / track.notes.length

export function handParts(
  song: MidiSong,
  chosenTrackId: string | null,
): HandParts {
  const parts = song.tracks.filter(
    (track): track is MidiSongPitchedTrack =>
      isPitchedMidiSongTrack(track) && track.notes.length > 0,
  )
  const except = (...used: readonly MidiSongPitchedTrack[]): string[] =>
    song.tracks
      .filter((track) => !used.some(({ id }) => id === track.id))
      .map(({ id }) => id)
  const pair = (
    left: MidiSongPitchedTrack,
    right: MidiSongPitchedTrack,
  ): HandParts => ({
    hands: { left, right },
    single: null,
    underneath: except(left, right),
  })

  const left = parts.find(({ name }) => LEFT.test(name))
  const right = parts.find((track) => track !== left && RIGHT.test(track.name))
  if (left !== undefined && right !== undefined) return pair(left, right)

  const keyboards = parts.filter(isKeyboard)
  if (keyboards.length === 2) {
    const [one, other] = keyboards as [
      MidiSongPitchedTrack,
      MidiSongPitchedTrack,
    ]
    return middle(one) < middle(other) ? pair(one, other) : pair(other, one)
  }
  const single = trackOf(song, chosenTrackId) ?? parts[0] ?? null
  return {
    hands: null,
    single,
    underneath: single === null ? [] : except(single),
  }
}

/** The parts asked for with this choice of hands. */
export function askedOf(parts: HandParts, hands: Hands): readonly string[] {
  if (parts.hands === null)
    return parts.single === null ? [] : [parts.single.id]
  const { left, right } = parts.hands
  if (hands === 'left') return [left.id]
  if (hands === 'right') return [right.id]
  return [left.id, right.id]
}
