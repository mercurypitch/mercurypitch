// ============================================================
// Signing in with a phone, in Croatian (hr-HR): a code on this screen
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The phone's button says `Odobri` (device-link.messages.hr.ts), so the
// lines here speak of `odobriti` as well. The picture is `ova slika`: the
// code is the one that is typed.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PhoneSignInMessages } from './phone-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:phone-sign-in.hr', {
  starting: 'Učitavanje koda…',
  unreachable:
    'MercuryPitch ne odgovara. Provjeri internetsku vezu ovog uređaja i\u00a0pokušaj\u00a0ponovo.',
  tryAgain: 'Pokušaj ponovo',
  expired: 'Taj kod je istekao.',
  newCode: 'Prikaži novi kod',
  scan: 'Skeniraj ovu sliku telefonom ili na njemu otvori {address} i\u00a0upiši\u00a0kod.',
  qrName: 'Skeniraj ovu sliku za prijavu na ovom uređaju',
  expires: 'Vrijedi još {time}',
  waiting: 'Ovaj uređaj čeka odobrenje s\u00a0tvog\u00a0telefona…',
  note: 'Telefon će te pitati odobravaš li prijavu. Tko samo pročita ovaj kod, ne može se ovdje\u00a0prijaviti.',
} satisfies Translation<PhoneSignInMessages>)
