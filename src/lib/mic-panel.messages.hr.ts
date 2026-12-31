// ============================================================
// A page asks for the microphone, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). Two
// pages show these lines, so no line names a glass or a mirror. What did not work
// is said of the microphone, and never of the singer. The microphone's own name
// stands behind its noun or a colon, so it needs no ending.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicPanelMessages } from './mic-panel.messages'

export const MESSAGES = registerCatalog('i18n:mic-panel.hr', {
  title: 'Prvo jedna sitnica',
  waiting: 'Čeka se dopuštenje za\u00a0mikrofon…',

  // ── It listens ──
  checking: 'Provjera mikrofona. Reci\u00a0„aaa”…',
  listeningTo: 'Mikrofon u upotrebi: {mic}',

  // ── It hears little ──
  quiet: 'Tvoj mikrofon jedva išta\u00a0čuje.',
  picked: select({
    named:
      'Preglednik je odabrao mikrofon {mic}. Ako to nije mikrofon ispred tebe, promijeni ga ovdje i\u00a0ponovi\u00a0provjeru.',
    unnamed:
      'Preglednik je odabrao zadani mikrofon. Ako to nije mikrofon ispred tebe, promijeni ga ovdje i\u00a0ponovi\u00a0provjeru.',
  }),
  microphone: 'Mikrofon',
  testAgain: 'Ponovi provjeru',
  continueAnyway: 'Svejedno nastavi',

  // ── It did not open ──
  denied: 'Pristup mikrofonu nije dopušten. Dopusti ga za\u00a0nastavak.',
  notOpened: 'Taj mikrofon se nije\u00a0uključio.',
  otherTab:
    'Tvoj mikrofon koristi druga kartica sa stranicom Mercury\u00a0Pitch. Zatvori je i\u00a0pokušaj\u00a0ponovo.',
  tryAgain: 'Pokušaj ponovo',
  backToStart: 'Natrag na početak',
} satisfies Translation<MicPanelMessages>)
