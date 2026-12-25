// ============================================================
// Song facts: the few things a row says about a song
// ============================================================

import { compilePianoTempoMap, pianoTempoBeatToSeconds, } from '@/features/piano/runtime/piano-tempo-map'
import { barIndexAtBeat, buildBars } from '@/lib/midi-bars'
import type { MidiSong, MidiSongPitchedTrack } from '@/lib/midi-song'
import { isPitchedMidiSongTrack } from '@/lib/midi-song'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { lastBeat } from './reading/song-file'

export interface SongFacts {
  readonly bars: number
  readonly seconds: number
  readonly parts: number
}

const known = new WeakMap<MidiSong, SongFacts>()

/** Worked out once a song: a long one has fourteen thousand notes. */
export function songFacts(song: MidiSong): SongFacts {
  const before = known.get(song)
  if (before !== undefined) return before
  const end = lastBeat(song)
  const map = compilePianoTempoMap([
    { beat: 0, bpm: song.bpm },
    ...(song.tempoChanges ?? []).map(({ beat, usPerBeat }) => ({
      beat,
      bpm: 60_000_000 / usPerBeat,
    })),
  ])
  const facts = {
    bars: buildBars(end, song.timeSignatures).length,
    seconds: pianoTempoBeatToSeconds(map, end),
    parts: song.tracks.length,
  }
  known.set(song, facts)
  return facts
}

/** The bar a song was left in, counted from 1, or null. */
export function barLeft(one: RoomSong): number | null {
  if (one.leftAt === null) return null
  const bars = buildBars(lastBeat(one.song), one.song.timeSignatures)
  return barIndexAtBeat(bars, one.leftAt) + 1
}

export const trackOf = (
  song: MidiSong,
  id: string | null,
): MidiSongPitchedTrack | null => {
  const track = song.tracks.find((candidate) => candidate.id === id)
  return track !== undefined && isPitchedMidiSongTrack(track) ? track : null
}

/** Of these parts, the drums: all a room that listens plays out loud. */
export const drumsAmong = (
  song: MidiSong,
  ids: readonly string[],
): readonly string[] =>
  song.tracks
    .filter((track) => ids.includes(track.id) && !isPitchedMidiSongTrack(track))
    .map(({ id }) => id)

const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']

export const pitchLetter = (midi: number): string => NAMES[midi % 12]!

/** "E A D G B E", the lowest string first; null where a file says nothing. */
export function tuningText(track: MidiSongPitchedTrack): string | null {
  if (track.sourceTuning === undefined || track.sourceTuning.length === 0)
    return null
  return [...track.sourceTuning].reverse().map(pitchLetter).join(' ')
}
