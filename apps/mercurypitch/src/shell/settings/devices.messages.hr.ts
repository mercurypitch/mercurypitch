// ============================================================
// Devices signed in, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A device's name never stands behind a preposition, which would change
// it: the browser is followed by its system in brackets.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DevicesMessages } from './devices.messages'

export const MESSAGES = registerCatalog('i18n:devices.hr', {
  signedInOn: 'Aktivne prijave',
  thisDevice: select({
    phone: 'Ovaj telefon',
    iPad: 'Ovaj iPad',
    tablet: 'Ovaj tablet',
  }),
  deviceName: '{browser} ({system})',
  unknownDevice: 'Nepoznat uređaj',
  inUseNow: '{device}, sada u\u00a0upotrebi',
  lastUsed: 'Zadnja upotreba: {when}',
  today: 'danas',
  yesterday: 'jučer',
  // After "prije" the counted word is in the genitive: "prije 21 dana".
  daysAgo: plural({
    one: 'prije\u00a0{n}\u00a0dana',
    few: 'prije\u00a0{n}\u00a0dana',
    other: 'prije\u00a0{n}\u00a0dana',
  }),
  // Whole, the months would be 94 to 108 px, more than the row is sure to
  // have.
  aMonthAgo: 'prije mjesec\u00a0dana',
  monthsAgo: plural({
    one: 'prije {n}\u00a0mjeseca',
    few: 'prije {n}\u00a0mjeseca',
    other: 'prije {n}\u00a0mjeseci',
  }),
  recently: 'nedavno',
  signOut: 'Odjavi',
  signingOut: 'Odjava…',
  signedOut: 'Uređaj je odjavljen: {device}.',
  failedLead: 'Popis tvojih uređaja nije se učitao.',
  failedRest: 'Provjeri vezu i pokušaj ponovo.',
  tryAgain: 'Pokušaj ponovo',
} satisfies Translation<DevicesMessages>)
