// ============================================================
// The names of buttons drawn as a symbol, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ControlNamesMessages } from './control-names.messages'

export const MESSAGES = registerCatalog('i18n:control-names.hr', {
  // ── The dots of a rest, in a song's lyrics ──
  // It says what the dots count to.
  rest: 'Pauza do sljedećeg retka',
  // A moment of the song, by its number: the same words for every one.
  seek: plural({
    one: 'Prijeđi na sekundu {n}',
    few: 'Prijeđi na sekundu {n}',
    other: 'Prijeđi na sekundu {n}',
  }),

  // ── The count-in's switch ──
  precount: 'Uvodno brojanje',
  precountIs: select({
    on: 'Uvodno brojanje: uključeno',
    off: 'Uvodno brojanje: isključeno',
  }),

  // ── The microphone's button, in the bars of Piano and Guitar ──
  micEnable: 'Uključi mikrofon',
  micDisable: 'Isključi mikrofon',

  // ── The first thing on every page ──
  skipToMain: 'Preskoči na glavni sadržaj',
} satisfies Translation<ControlNamesMessages>)
