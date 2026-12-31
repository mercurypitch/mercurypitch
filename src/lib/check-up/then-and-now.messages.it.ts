// ============================================================
// Then and now: what a week of Check-ups moved, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.9). A change is `in più` or `in meno`, behind its number, and
// nothing says that one of the two is better. What was not measured is one of
// three readings, and all three are feminine: `Non misurata`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ThenAndNowMessages } from './then-and-now.messages'

export const MESSAGES = registerCatalog('i18n:then-and-now.it', {
  // ── The panel ──
  title: 'Prima e adesso',
  side: select({ then: 'Prima', now: 'Adesso' }),
  noRange: 'Poco chiara',
  notMeasured: 'Non misurata',
  wider: plural({
    one: '{n}\u00a0semitono in\u00a0più',
    many: '{n}\u00a0di semitoni in\u00a0più',
    other: '{n}\u00a0semitoni in\u00a0più',
  }),
  narrower: plural({
    one: '{n}\u00a0semitono in\u00a0meno',
    many: '{n}\u00a0di semitoni in\u00a0meno',
    other: '{n}\u00a0semitoni in\u00a0meno',
  }),
  up: '{n}\u00a0in\u00a0più',
  down: '{n}\u00a0in\u00a0meno',
  sameScore: 'Più o meno uguale: {then} e {now}',
  sameSpan: plural({
    one: 'Più o meno uguale: {then} e {n}\u00a0semitono',
    many: 'Più o meno uguale: {then} e {n}\u00a0di semitoni',
    other: 'Più o meno uguale: {then} e {n}\u00a0semitoni',
  }),
  aboutTheSame: 'Più o meno uguale',
  practice: plural({
    one: '{n}\u00a0sessione nel frattempo',
    many: '{n}\u00a0di sessioni nel frattempo',
    other: '{n}\u00a0sessioni nel frattempo',
  }),
  thisBrowser:
    'Questi risultati vengono da questo browser. Se qualcun altro canta qui, si aggiungono anche i\u00a0suoi.',
  share: 'Condividi il confronto',
  singAgain: 'Canta ancora una volta',
  better:
    'La prova voce conserva la migliore delle tue ultime due esecuzioni della\u00a0settimana.',
  delivered: select({
    shared: 'Immagine condivisa.',
    downloaded: 'Immagine salvata.',
    failed: 'La scheda non è stata creata. Riprova.',
  }),
  staysHere:
    'Le tue prove voce restano in questo browser. Con un account gratuito le conservi tutte, su ogni\u00a0dispositivo.',
  createAccount: 'Crea un account gratuito',

  // ── The picture ──
  claim: 'La mia prova voce, prima\u00a0e\u00a0adesso',
  shareText: 'La mia prova voce, prima e adesso: {link}',
  scoreMoved: select({
    'accuracy-up': 'precisione: {n}\u00a0in\u00a0più',
    'accuracy-down': 'precisione: {n}\u00a0in\u00a0meno',
    'steadiness-up': 'stabilità: {n}\u00a0in\u00a0più',
    'steadiness-down': 'stabilità: {n}\u00a0in\u00a0meno',
  }),
  practiceUnder: plural({
    one: 'sessione nel frattempo',
    many: 'di sessioni nel frattempo',
    other: 'sessioni nel frattempo',
  }),
  readingNow: select({
    range: 'estensione attuale',
    accuracy: 'precisione attuale',
    steadiness: 'stabilità attuale',
  }),
} satisfies Translation<ThenAndNowMessages>)
