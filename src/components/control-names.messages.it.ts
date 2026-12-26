// ============================================================
// Names for buttons that show none, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ControlNamesMessages } from './control-names.messages'

export const MESSAGES = registerCatalog('i18n:control-names.it', {
  // ── The dots of a rest, in a song's lyrics ──
  // A rest is `una pausa`, and so is the button that stops the song.
  rest: 'Conteggio fino alla riga successiva',
  // A moment of the song, by its number: the same words for every one.
  seek: plural({
    one: 'Vai al secondo {n}',
    many: 'Vai al secondo {n}',
    other: 'Vai al secondo {n}',
  }),

  // ── The count-in's switch ──
  precount: 'Conteggio',
  precountIs: select({
    on: 'Conteggio: attivato',
    off: 'Conteggio: disattivato',
  }),

  // ── The microphone's button, in the bars of Piano and Guitar ──
  micEnable: 'Accendi il microfono',
  micDisable: 'Spegni il microfono',

  // ── The first thing on every page ──
  skipToMain: 'Vai al contenuto principale',
} satisfies Translation<ControlNamesMessages>)
