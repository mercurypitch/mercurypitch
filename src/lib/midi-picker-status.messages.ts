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
// The line wraps. A phone held upright draws some sixty letters on a row, and
// each row more takes its height from the notes below.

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
    one: 'Loaded: {song}, scoring "{track}" ({n} note)',
    other: 'Loaded: {song}, scoring "{track}" ({n} notes)',
  }),
  // With more tracks that play along: `{notes}` and `{backing}` are the two
  // counts under it.
  loadedWithBacking: 'Loaded: {song}, scoring "{track}" ({notes}) + {backing}',
  scoredNotes: plural({ one: '{n} note', other: '{n} notes' }),
  backingNotes: plural({
    one: '{n} backing note',
    other: '{n} backing notes',
  }),

  // ── The track to score ──
  choosePitched: 'Choose a pitched track to score before loading',
  drumsNotScored: 'Drum parts cannot be scored on a pitch lane',
  trackNotSaved: 'Track choice not saved: {reason}',
} as const

export type MidiPickerStatusMessages = typeof EN

/**
 * The longest text the song bar holds, measured in a store-contents build:
 * in the Guitar room, which draws the bar on a phone held upright too, at 390
 * by 844, and in both rooms on one held sideways, at 844 by 390.
 *
 *   selectSong   the song's button is 240 px at most: 202 px of Inter 700 at
 *                13.12 px (6.64 px a character)
 *   the line     Inter 400 at 10.88 px (5.37), which wraps: a row is 336 px
 *                upright, 62 drawn, and 728 px sideways between the insets of
 *                a phone with a notch, 135 drawn
 *
 * Upright, a song's name of thirty letters already takes the English to a
 * second row, so `loaded`, `loadedWithBacking` and `drumsOnly` have its own
 * length, no more. The two counts have what still ends on one row sideways:
 * 12 drawn and 32, beside a song's name of 30, a track's of 20 and numbers of
 * four digits. The words before a reason have half a row upright
 * (`importFailed`). Only the Piano room says `trackNotSaved`, sideways, before
 * 88 of a reason: a sentence of piano-project-import.messages.ts.
 */
const BUDGETS = {
  selectSong: 30,
  parsing: 62,
  noNotes: 62,
  importFailed: 39,
  drumsOnly: 80,
  loaded: 45,
  loadedWithBacking: 55,
  scoredNotes: 11,
  backingNotes: 31,
  choosePitched: 62,
  drumsNotScored: 62,
  trackNotSaved: 55,
} as const

export const MIDI_PICKER_STATUS = /* @__PURE__ */ defineCopy(
  'i18n:midi-picker-status',
  EN,
  {
    es: () => import('./midi-picker-status.messages.es'),
    de: () => import('./midi-picker-status.messages.de'),
    fr: () => import('./midi-picker-status.messages.fr'),
    it: () => import('./midi-picker-status.messages.it'),
    hr: () => import('./midi-picker-status.messages.hr'),
  },
  { budgets: BUDGETS },
)
