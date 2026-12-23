// ============================================================
// The song bar's status line, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A track is a `pista`. The one that is scored is said with `se puntúa`: alone,
// `Puntúa` is an order. The song's name can open its line, which stands there
// because the song is loaded.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { MidiPickerStatusMessages } from './midi-picker-status.messages'

export const MESSAGES = registerCatalog('i18n:midi-picker-status.es', {
  selectSong: 'Elegir una canción…',

  // ── A file the player imports ──
  parsing: 'Leyendo el archivo…',
  noNotes: 'No hay notas en el archivo MIDI',
  importFailed: 'No se ha importado: {reason}',
  drumsOnly:
    'Importada: {song}. La batería se guarda, pero esta vista de tono no la reproduce',

  // ── A song is loaded ──
  // No `de` at a million: the line has no room, and no song so many notes.
  loaded: plural({
    one: '{song}: se puntúa «{track}» ({n} nota)',
    many: '{song}: se puntúa «{track}» ({n} notas)',
    other: '{song}: se puntúa «{track}» ({n} notas)',
  }),
  loadedWithBacking: '{song}: se puntúa «{track}» ({notes}) + {backing}',
  scoredNotes: plural({
    one: '{n} nota',
    many: '{n} notas',
    other: '{n} notas',
  }),
  backingNotes: plural({
    one: '{n} de acompañamiento',
    many: '{n} de acompañamiento',
    other: '{n} de acompañamiento',
  }),

  // ── The track to score ──
  choosePitched: 'Antes de cargar, elige una pista melódica para puntuar',
  drumsNotScored: 'La batería no se puede puntuar en un carril de tono',
  trackNotSaved: 'No se ha guardado la elección de pista: {reason}',
} satisfies Translation<MidiPickerStatusMessages>)
