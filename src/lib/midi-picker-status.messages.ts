// ============================================================
// The song picker's status, the messages: what became of a song
// ============================================================
//
// TRANSLATOR NOTE. The Piano, Guitar and Sing rooms play a song from a MIDI
// file. Under the song bar one small line says how that went: a file is
// being read, a song is loaded, or a choice did not hold. The words it
// shares with the song bar and the track picker (to score, to import, a
// backing track, a drum part that is preserved) mean what they mean there,
// so write them alike: midi-picker.messages.ts explains them.
//
//   {song}         the song's name, as the player's file has it
//   {track}        the name of the track that is scored
//   {reason}       why it failed, as the error itself says it: in English
//                  where the phone or the file's reader wrote it, or one of
//                  the sentences of piano-project-import.messages.ts
//   a pitched      a track of notes, which a player can play or sing; a drum
//     track          part has none
//   a pitch lane   the row a note falls or runs in, one for each pitch
//
// "1 notes" is the English as it stands, with no form of its own for one; a
// language with one gives it its own form. The line never wraps: what does
// not fit is cut off at its end.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // On the song bar, in place of a song's name while none is chosen.
  selectSong: 'Select a song...',

  // ── A file the player imports ──
  // The file is being read.
  parsing: 'Parsing...',
  noNotes: 'No notes found in MIDI file',
  importFailed: 'Import failed: {reason}',
  // A song with drum parts and no other: it is kept, and not played.
  drumsOnly:
    'Imported: {song}. Drum parts are preserved, but this pitch view cannot play them',

  // ── A song is loaded ──
  // With one track, `{n}` its notes.
  loaded: plural({
    other: 'Loaded: {song}, scoring "{track}" ({n} notes)',
  }),
  // With more tracks that play along: `{notes}` and `{backing}` are the two
  // counts under it.
  loadedWithBacking: 'Loaded: {song}, scoring "{track}" ({notes}) + {backing}',
  scoredNotes: plural({ other: '{n} notes' }),
  backingNotes: plural({ other: '{n} backing notes' }),

  // ── The track to score ──
  choosePitched: 'Choose a pitched track to score before loading',
  drumsNotScored: 'Drum parts cannot be scored on a pitch lane',
  trackNotSaved: 'Track choice not saved: {reason}',
} as const

export type MidiPickerStatusMessages = typeof EN

export const MIDI_PICKER_STATUS = /* @__PURE__ */ defineCopy(
  'i18n:midi-picker-status',
  EN,
)
