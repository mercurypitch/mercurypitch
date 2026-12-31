// ============================================================
// A page asks for the microphone, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). Two
// pages show these lines, so no line names a glass or a mirror. `aaa` is how a
// German writes the sound.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicPanelMessages } from './mic-panel.messages'

export const MESSAGES = registerCatalog('i18n:mic-panel.de', {
  title: 'Kurz vorab',
  waiting: 'Warten auf die Erlaubnis für das Mikrofon\u00a0…',

  // ── It listens ──
  checking: 'Das Mikrofon wird geprüft. Sag „aaa“\u00a0…',
  listeningTo: 'Aktives Mikrofon: {mic}',

  // ── It hears little ──
  quiet: 'Über dein Mikrofon ist kaum etwas zu\u00a0hören.',
  picked: select({
    named:
      'Der Browser hat {mic} gewählt. Wenn das nicht das Mikrofon vor dir ist, wähle hier ein anderes und teste noch\u00a0mal.',
    unnamed:
      'Der Browser hat ein Standardmikrofon gewählt. Wenn es nicht das vor dir ist, wähle hier ein anderes und teste noch\u00a0mal.',
  }),
  microphone: 'Mikrofon',
  testAgain: 'Noch mal testen',
  continueAnyway: 'Trotzdem weiter',

  // ── It did not open ──
  denied:
    'Der Zugriff auf das Mikrofon wurde abgelehnt. Erlaube ihn, um weiterzumachen.',
  notOpened: 'Dieses Mikrofon konnte nicht geöffnet werden.',
  otherTab:
    'Ein anderer Tab mit Mercury Pitch benutzt dein Mikrofon. Schließ ihn und versuch es noch\u00a0mal.',
  tryAgain: 'Noch mal versuchen',
  backToStart: 'Zurück zum Anfang',
} satisfies Translation<MicPanelMessages>)
