// ============================================================
// Room score: what a song asks for, and what sounds underneath
// ============================================================
//
// One song and one choice of part come to three lists: the notes the player
// is asked for, every note that sounds, and the bars both are counted in.
// The notes are the piano scheduler's own shape (piano-project-stage.ts), a
// pitch on a beat, so both rooms play on one clock and one scheduler. What a
// note sounds like is its part's, looked up by the note's id.

import type { PianoProjectStageNote } from '@/features/piano/runtime/piano-project-stage'
import type { CompiledPianoTempoMap } from '@/features/piano/runtime/piano-tempo-map'
import { compilePianoTempoMap } from '@/features/piano/runtime/piano-tempo-map'
import type { MidiBar } from '@/lib/midi-bars'
import { buildBars } from '@/lib/midi-bars'
import type { MidiProgramFamily } from '@/lib/midi-program-family'
import type { MidiSong, MidiSongTrack } from '@/lib/midi-song'
import { isPitchedMidiSongTrack } from '@/lib/midi-song'
import { lastBeat } from '../reading/song-file'

export interface ScoreNote extends PianoProjectStageNote {
  readonly id: string
  readonly trackId: string
  /** Where the file puts it on the neck: string 0 is the highest. */
  readonly stringIndex?: number
  readonly fret?: number
}

/** How a part sounds. */
export interface PartSound {
  readonly drums: boolean
  readonly family: MidiProgramFamily | undefined
}

export interface RoomScore {
  /** What the player is asked for, by beat. */
  readonly asked: readonly ScoreNote[]
  /** Everything that sounds, by beat. */
  readonly sounding: readonly ScoreNote[]
  readonly soundOf: ReadonlyMap<string, PartSound>
  readonly bars: readonly MidiBar[]
  /** The beats one count of the song is long: a crotchet, a quaver in 6/8. */
  readonly countAt: (beat: number) => { counts: number; beats: number }
  readonly tempoMap: CompiledPianoTempoMap
  readonly totalBeats: number
}

/** A hit of a drum is over at once; the drum rings by itself. */
const DRUM_BEATS = 0.05
/** Let the last note be heard, and marked, before the song is over. */
const TAIL_BEATS = 0.5

const byBeat = (left: ScoreNote, right: ScoreNote): number =>
  left.startBeat - right.startBeat || left.midi - right.midi

function trackNotes(track: MidiSongTrack): ScoreNote[] {
  const common = { name: '', targetFreq: 0, releaseVelocity: 0.5, channel: 0 }
  if (!isPitchedMidiSongTrack(track)) {
    return track.percussionHits.map((hit, index) => ({
      ...common,
      id: `${track.id}/${index}`,
      trackId: track.id,
      midi: hit.gmKey,
      startBeat: hit.startBeat,
      duration: DRUM_BEATS,
      velocity: hit.velocity / 127,
    }))
  }
  return track.notes.map((note, index) => ({
    ...common,
    id: `${track.id}/${index}`,
    trackId: track.id,
    midi: note.midi,
    startBeat: note.startBeat,
    duration: note.duration,
    velocity: (note.velocity ?? 90) / 127,
    ...(note.stringIndex === undefined
      ? {}
      : { stringIndex: note.stringIndex }),
    ...(note.fret === undefined ? {} : { fret: note.fret }),
  }))
}

export interface ScoreChoice {
  /** The parts the player plays: one for guitar, one or two hands for piano. */
  readonly askedOf: readonly string[]
  /** The parts to be heard, the player's own among them or not. */
  readonly heard: readonly string[]
}

export function roomScore(song: MidiSong, choice: ScoreChoice): RoomScore {
  const notes = new Map(
    song.tracks.map((track) => [track.id, trackNotes(track)] as const),
  )
  const of = (ids: readonly string[]): ScoreNote[] =>
    song.tracks
      .filter((track) => ids.includes(track.id))
      .flatMap((track) => notes.get(track.id) ?? [])
      .sort(byBeat)
  const end = lastBeat(song)
  const signatures = song.timeSignatures ?? []
  return {
    asked: of(choice.askedOf),
    sounding: of(choice.heard),
    soundOf: new Map(
      song.tracks.map((track) => [
        track.id,
        {
          drums: !isPitchedMidiSongTrack(track),
          family: isPitchedMidiSongTrack(track)
            ? track.instrumentFamily
            : undefined,
        },
      ]),
    ),
    bars: buildBars(end, song.timeSignatures),
    countAt: (beat) => {
      const now = signatures.filter((entry) => entry.beat <= beat).at(-1)
      return {
        counts: now?.numerator ?? 4,
        beats: 4 / (now?.denominator ?? 4),
      }
    },
    tempoMap: compilePianoTempoMap([
      { beat: 0, bpm: song.bpm },
      ...(song.tempoChanges ?? []).map((change) => ({
        beat: change.beat,
        bpm: 60_000_000 / change.usPerBeat,
      })),
    ]),
    totalBeats: end + TAIL_BEATS,
  }
}

/** Where the notes that start at `beat` or later begin. */
export function firstFrom(
  notes: readonly { readonly startBeat: number }[],
  beat: number,
): number {
  let low = 0
  let high = notes.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (notes[middle]!.startBeat < beat) low = middle + 1
    else high = middle
  }
  return low
}
