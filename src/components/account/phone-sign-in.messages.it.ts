// ============================================================
// Signing in with a phone, in Italian (it-IT): a code on this screen
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The phone's button says `Autorizza` (device-link.messages.it.ts), so the
// lines here speak of `autorizzare` as well. The picture is `questa
// immagine`: the code is the one that is typed.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PhoneSignInMessages } from './phone-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:phone-sign-in.it', {
  starting: 'Caricamento del codice…',
  unreachable:
    'MercuryPitch non risponde. Controlla la connessione di questo dispositivo e\u00a0riprova.',
  tryAgain: 'Riprova',
  expired: 'Questo codice è scaduto.',
  newCode: 'Mostra un nuovo codice',
  scan: 'Con il telefono, inquadra questa immagine oppure apri {address} e inserisci il\u00a0codice.',
  qrName: 'Inquadra questa immagine per accedere su questo dispositivo',
  expires: 'Scade tra {time}',
  waiting: 'In attesa della tua autorizzazione sul telefono…',
  note: 'Il telefono ti chiederà di autorizzare l’accesso. Leggere questo codice non basta per accedere\u00a0qui.',
} satisfies Translation<PhoneSignInMessages>)
