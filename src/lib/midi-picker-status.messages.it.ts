// ============================================================
// The song picker's status, in Italian (it-IT): what became of a song
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// track is `la traccia valutata` here and in the picker that offers it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerStatusMessages } from './midi-picker-status.messages'

export const MESSAGES = registerCatalog('i18n:midi-picker-status.it', {
  selectSong: 'Scegli una canzone…',

  // ── A file the player imports ──
  parsing: 'Lettura del file…',
  noNotes: 'Nessuna nota nel file MIDI',
  importFailed: 'File non importato: {reason}',
  drumsOnly:
    'Importata: {song}. La batteria resta nella canzone, ma qui non si\u00a0sente',

  // ── A song is loaded ──
  // No `di` at a million: the line has no room, and no song so many notes.
  loaded: plural({
    one: '{song} · Traccia valutata: {track}, {n}\u00a0nota',
    many: '{song} · Traccia valutata: {track}, {n}\u00a0note',
    other: '{song} · Traccia valutata: {track}, {n}\u00a0note',
  }),
  loadedWithBacking: '{song} · Traccia valutata: {track}, {notes} + {backing}',
  scoredNotes: plural({
    one: '{n}\u00a0nota',
    many: '{n}\u00a0di note',
    other: '{n}\u00a0note',
  }),
  backingNotes: plural({
    one: '{n}\u00a0di accompagnamento',
    many: '{n}\u00a0di accompagnamento',
    other: '{n}\u00a0di accompagnamento',
  }),

  // ── The track to score ──
  choosePitched: 'Prima di caricare, scegli una traccia di note da valutare',
  drumsNotScored: 'La vista delle note non può valutare la batteria',
  trackNotSaved: 'Scelta della traccia non salvata: {reason}',
} satisfies Translation<MidiPickerStatusMessages>)
