// ============================================================
// The song picker's status, in German (de-DE): what became of a song
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md), and
// the song bar's own (midi-picker.messages.de.ts).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerStatusMessages } from './midi-picker-status.messages'

export const MESSAGES = registerCatalog('i18n:midi-picker-status.de', {
  selectSong: 'Song wählen\u00a0…',

  // ── A file the player imports ──
  parsing: 'Datei wird gelesen\u00a0…',
  noNotes: 'Keine Noten in der MIDI-Datei gefunden',
  importFailed: 'Nicht importiert: {reason}',
  drumsOnly:
    '{song} importiert. Das Schlagzeug bleibt erhalten, ist hier aber nicht zu hören',

  // ── A song is loaded ──
  loaded: plural({
    one: '{song}: „{track}“ wird gewertet ({n} Note)',
    other: '{song}: „{track}“ wird gewertet ({n} Noten)',
  }),
  loadedWithBacking: '{song}: „{track}“ wird gewertet ({notes}) + {backing}',
  scoredNotes: plural({ one: '{n} Note', other: '{n} Noten' }),
  backingNotes: plural({
    one: '{n} Note der Begleitung',
    other: '{n} Noten der Begleitung',
  }),

  // ── The track to score ──
  choosePitched: 'Wähle vor dem Laden eine Spur mit Noten, die gewertet wird',
  drumsNotScored:
    'Das Schlagzeug lässt sich auf einer Tonhöhenspur nicht werten',
  trackNotSaved: 'Auswahl der Spur nicht gespeichert: {reason}',
} satisfies Translation<MidiPickerStatusMessages>)
