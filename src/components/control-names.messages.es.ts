// ============================================================
// Small controls many screens share, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ControlNamesMessages } from './control-names.messages'

export const MESSAGES = registerCatalog('i18n:control-names.es', {
  // ── The dots of a rest, in a song's lyrics ──
  rest: 'Cuenta atrás hasta el siguiente verso',
  // The moment is a second of the song, the same words for every number.
  seek: plural({
    one: 'Ir al segundo {n}',
    many: 'Ir al segundo {n}',
    other: 'Ir al segundo {n}',
  }),

  // ── The count-in's switch ──
  precount: 'Cuenta de entrada',
  precountIs: select({
    on: 'Cuenta de entrada: activada',
    off: 'Cuenta de entrada: desactivada',
  }),

  // ── The microphone's button ──
  micEnable: 'Activar el micrófono',
  micDisable: 'Desactivar el micrófono',

  // ── The first thing on every page ──
  skipToMain: 'Ir al contenido principal',
} satisfies Translation<ControlNamesMessages>)
