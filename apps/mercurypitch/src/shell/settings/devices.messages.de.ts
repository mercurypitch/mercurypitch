// ============================================================
// The Devices screen, in German (de-DE): where this account is signed in
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// device's system stands in brackets after its browser: `Chrome (Mac)` needs
// neither an article nor a preposition, whatever the system is called.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DevicesMessages } from './devices.messages'

export const MESSAGES = registerCatalog('i18n:devices.de', {
  signedInOn: 'Angemeldete Geräte',
  thisDevice: select({
    phone: 'Dieses Handy',
    iPad: 'Dieses iPad',
    tablet: 'Dieses Tablet',
  }),
  deviceName: '{browser} ({system})',
  unknownDevice: 'Unbekanntes Gerät',
  inUseNow: '{device}, gerade in Benutzung',
  lastUsed: 'Zuletzt {when}',
  today: 'heute',
  yesterday: 'gestern',
  daysAgo: plural({
    one: 'vor\u00a0{n}\u00a0Tag',
    other: 'vor\u00a0{n}\u00a0Tagen',
  }),
  // Whole it would be 95 px, more than the row is sure to have.
  aMonthAgo: 'vor einem\u00a0Monat',
  monthsAgo: plural({
    one: 'vor\u00a0{n}\u00a0Monat',
    other: 'vor\u00a0{n}\u00a0Monaten',
  }),
  recently: 'vor\u00a0Kurzem',
  signOut: 'Abmelden',
  signingOut: 'Abmelden\u00a0…',
  signedOut: 'Abgemeldet: {device}.',
  failedLead: 'Deine Geräte konnten nicht geladen werden.',
  failedRest: 'Prüfe deine Verbindung und versuch es noch mal.',
  tryAgain: 'Noch mal versuchen',
} satisfies Translation<DevicesMessages>)
