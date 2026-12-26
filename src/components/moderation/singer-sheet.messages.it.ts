// ============================================================
// Report or block a singer, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// singer is `questa persona`, and a name stands where nothing agrees with
// it. What the two no longer see of each other is said one half at a time.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingerSheetMessages } from './singer-sheet.messages'

export const MESSAGES = registerCatalog('i18n:singer-sheet.it', {
  // ── The sheet ──
  sheetName: 'Segnala o blocca {name}',
  back: 'Indietro',
  close: 'Chiudi',

  // ── The first pane: two choices ──
  report: 'Segnala',
  reportLine:
    'Dicci cosa non va. Leggiamo ogni segnalazione entro\u00a024\u00a0ore.',
  block: 'Blocca',
  blockLine:
    'Questa persona non vedrà più il tuo nome né i tuoi post, e tu non vedrai più\u00a0i\u00a0suoi.',

  // ── The report ──
  reportTitle: 'Segnala {name}',
  reasons: 'Perché fai questa segnalazione?',
  reason: select({
    offensive: 'Nome o linguaggio offensivo',
    abuse: 'Bullismo o molestie',
    sexual: 'Contenuti sessuali',
    spam: 'Spam',
    impersonation: 'Finge di essere un’altra\u00a0persona',
    other: 'Un altro motivo',
  }),
  noteLabel: 'C’è altro che dobbiamo sapere? Facoltativo.',
  noteCount: plural({
    one: '{count} su {n}',
    many: '{count} su {n}',
    other: '{count} su {n}',
  }),
  send: 'Invia la segnalazione',
  sending: 'Invio…',
  tellUsMore: 'Vuoi dirci di più?',
  contactUs: 'Scrivici',

  // ── After the report ──
  sentTitle: 'Segnalazione inviata',
  sent: 'Grazie. Leggiamo ogni segnalazione entro\u00a024\u00a0ore.',
  alreadyTitle: 'Abbiamo già la tua\u00a0segnalazione',
  already:
    'La tua segnalazione precedente è ancora aperta, quindi non ne è stata inviata un’altra. Leggiamo ogni segnalazione entro\u00a024\u00a0ore.',
  done: 'Fine',

  // ── The block ──
  blockTitle: 'Bloccare {name}?',
  blockWords:
    'Questa persona non vedrà più il tuo nome né i tuoi post, e tu non vedrai più i suoi. Puoi sbloccarla nelle impostazioni, sotto “Persone\u00a0bloccate”.',
  blockName: 'Blocca {name}',
  blocking: 'Blocco…',
  cancel: 'Annulla',
  blockedTitle: 'Hai bloccato {name}',

  // ── What went wrong ──
  failedTitle: select({
    report: 'La segnalazione non è stata\u00a0inviata',
    block: 'Non è stato possibile bloccare {name}',
  }),
  accountTitle: 'Accedi per segnalare o\u00a0bloccare',
  account:
    'Per segnalare o bloccare qualcuno serve un account. Accedi, crea un account o scrivici con il modulo di\u00a0contatto.',
  refusedTitle: 'Accedi di nuovo',
  refused:
    'Il tuo account non è più attivo su questo dispositivo. Accedi di nuovo per segnalare o\u00a0bloccare.',
  suspendedTitle: 'Questo account è\u00a0sospeso',
  suspended:
    'Con un account sospeso non puoi segnalare né bloccare. Se pensi che sia un errore, scrivici con il modulo di\u00a0contatto.',
  missing: select({
    report:
      'Quello che vuoi segnalare non c’è più. Forse è già stato\u00a0rimosso.',
    block: 'Questa persona non è più su Mercury\u00a0Pitch.',
  }),
  self: select({
    report: 'Non puoi segnalarti.',
    block: 'Non puoi bloccarti.',
  }),
  invalid:
    'Una parte della segnalazione non è stata inviata. Controllala e\u00a0riprova.',
  busy: select({
    report:
      'Nell’ultima ora hai inviato molte segnalazioni. Riprova più\u00a0tardi.',
    block:
      'Nell’ultima ora hai bloccato o sbloccato molte persone. Riprova più\u00a0tardi.',
  }),
  full: 'Hai raggiunto il numero massimo di persone bloccate. Prima sblocca qualcuno nelle impostazioni, sotto “Persone\u00a0bloccate”.',
  unreachable:
    'Mercury Pitch non risponde. Controlla la connessione e\u00a0riprova.',
  server: 'Mercury Pitch ora non risponde. Riprova tra un\u00a0momento.',
  tryAgain: 'Riprova',
  signIn: 'Accedi',
  aboutAccount: 'Riguarda il tuo account?',
} satisfies Translation<SingerSheetMessages>)
