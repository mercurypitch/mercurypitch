// ============================================================
// The MIDI song picker without a page, for its tests
// ============================================================
//
// The picker's hook in a root of its own, over notes that need no
// converting, and songs of a melody, strings and a drum kit to hand it.

import { createRoot } from 'solid-js'
import type { MidiSongPicker, MidiSongPickerOptions, } from './use-midi-song-picker'
import { useMidiSongPicker } from './use-midi-song-picker'

/** A song as the picker takes one. Its type is a store's, and nothing under
 *  src/lib may read a store. */
type SavedMidiSong = Parameters<MidiSongPicker['loadSavedSong']>[0]
type Track = SavedMidiSong['tracks'][number]

/** A pitched track of `count` notes, a note a beat. */
export const pitched = (id: string, name: string, count: number): Track => ({
  id,
  kind: 'pitched',
  name,
  instrumentName: 'Flute',
  noteCount: count,
  notes: Array.from({ length: count }, (_, beat) => ({
    midi: 60,
    startBeat: beat,
    duration: 1,
  })),
})

/** A drum kit's track, which has hits and no notes. */
export const DRUMS: Track = {
  id: 'drums',
  kind: 'percussion',
  name: 'Drums',
  instrumentName: 'General MIDI Drum Kit',
  noteCount: 1,
  notes: [],
  percussionHits: [{ gmKey: 38, startBeat: 0, velocity: 104 }],
  droppedHitCount: 0,
}

/** A song of `tracks`, its first pitched one scored and the rest heard. */
export function songOf(name: string, tracks: Track[]): SavedMidiSong {
  const scored = tracks.find((track) => track.kind === 'pitched')?.id ?? null
  return {
    id: name,
    name,
    bpm: 96,
    tracks,
    scoreTrackId: scored,
    backingTrackIds: tracks
      .map((track) => track.id)
      .filter((id) => id !== scored),
    importedAt: 1,
  }
}

/** The hook on its own, and what ends it. No library melody loads by itself. */
export function pickerWith(
  over: Partial<MidiSongPickerOptions<unknown>> = {},
): { picker: MidiSongPicker; dispose: () => void } {
  return createRoot((dispose) => ({
    dispose,
    picker: useMidiSongPicker<unknown>({
      currentSong: () => null,
      fromMelodyItems: (items) => items,
      fromScoreNotes: (notes) => notes,
      fromBackingNotes: (notes) => notes,
      onSongLoaded: () => undefined,
      skipAutoLoad: () => true,
      ...over,
    }),
  }))
}
