// ============================================================
// Small controls many screens share, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ControlNamesMessages } from './control-names.messages'

export const MESSAGES = registerCatalog('i18n:control-names.de', {
  // ── The dots of a rest, in a song's lyrics ──
  rest: 'Pause bis zur nächsten Zeile',
  seek: plural({
    one: 'Zu Sekunde {n} springen',
    other: 'Zu Sekunde {n} springen',
  }),

  // ── The count-in's switch ──
  precount: 'Einzähler',
  precountIs: select({ on: 'Einzähler: an', off: 'Einzähler: aus' }),

  // ── The microphone's button, in the bars of Piano and Guitar ──
  micEnable: 'Mikrofon einschalten',
  micDisable: 'Mikrofon ausschalten',

  // ── The first thing on every page ──
  skipToMain: 'Zum Hauptinhalt springen',
} satisfies Translation<ControlNamesMessages>)
