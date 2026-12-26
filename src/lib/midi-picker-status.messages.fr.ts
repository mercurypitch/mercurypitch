// ============================================================
// The song picker's status, in French (fr-FR): what became of a song
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// track is `la piste évaluée` here and in the picker that offers it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerStatusMessages } from './midi-picker-status.messages'

export const MESSAGES = registerCatalog('i18n:midi-picker-status.fr', {
  selectSong: 'Choisir une chanson…',

  // ── A file the player imports ──
  parsing: 'Analyse du fichier…',
  noNotes: 'Aucune note dans le fichier MIDI',
  importFailed: 'Fichier non importé\u00a0: {reason}',
  drumsOnly:
    'Importée\u00a0: {song}. La batterie est conservée, mais cette vue ne la joue pas',

  // ── A song is loaded ──
  // No `de` at a million: the line has no room, and no song so many notes.
  loaded: plural({
    one: '{song} · Piste évaluée\u00a0: {track} ({n}\u00a0note)',
    many: '{song} · Piste évaluée\u00a0: {track} ({n}\u00a0notes)',
    other: '{song} · Piste évaluée\u00a0: {track} ({n}\u00a0notes)',
  }),
  loadedWithBacking:
    '{song} · Piste évaluée\u00a0: {track} ({notes}) + {backing}',
  scoredNotes: plural({
    one: '{n}\u00a0note',
    many: '{n}\u00a0notes',
    other: '{n}\u00a0notes',
  }),
  backingNotes: plural({
    one: '{n}\u00a0d’accompagnement',
    many: '{n}\u00a0d’accompagnement',
    other: '{n}\u00a0d’accompagnement',
  }),

  // ── The track to score ──
  choosePitched: 'Choisis d’abord une piste de notes pour le score',
  drumsNotScored: 'La vue des notes ne peut pas évaluer la batterie',
  trackNotSaved: 'Choix de la piste non gardé\u00a0: {reason}',
} satisfies Translation<MidiPickerStatusMessages>)
