// ============================================================
// A page asks for the microphone, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). Two
// pages show these lines, so no line names a glass or a mirror. What did not
// work is said of the microphone, and never of the singer.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicPanelMessages } from './mic-panel.messages'

export const MESSAGES = registerCatalog('i18n:mic-panel.it', {
  title: 'Prima di iniziare',
  waiting: 'In attesa dell’accesso al microfono…',

  // ── It listens ──
  checking: 'Verifica del microfono. Fai “aaa”…',
  listeningTo: 'Microfono in uso: {mic}',

  // ── It hears little ──
  quiet: 'Dal tuo microfono si sente molto poco.',
  picked: select({
    named:
      'Il browser ha scelto {mic}. Se non è il microfono che hai davanti, cambialo qui e\u00a0ripeti\u00a0il\u00a0test.',
    unnamed:
      'Il browser ha scelto un microfono predefinito. Se non è quello che hai davanti, cambialo qui e\u00a0ripeti\u00a0il\u00a0test.',
  }),
  microphone: 'Microfono',
  testAgain: 'Ripeti il test',
  continueAnyway: 'Continua comunque',

  // ── It did not open ──
  denied:
    'L’accesso al microfono è stato negato. Consentilo per\u00a0continuare.',
  notOpened: 'Quel microfono non si è acceso.',
  otherTab:
    'Un’altra scheda di Mercury Pitch sta usando il tuo microfono. Chiudila e\u00a0riprova.',
  tryAgain: 'Riprova',
  backToStart: 'Torna all’inizio',
} satisfies Translation<MicPanelMessages>)
