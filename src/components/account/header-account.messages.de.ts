// ============================================================
// The account in the website's header, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The pill has a drawn gift before its word, and the app calls it a gift too,
// so it is `Geschenk`. Its tip says what the gift does.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { HeaderAccountMessages } from './header-account.messages'

export const MESSAGES = registerCatalog('i18n:header-account.de', {
  checking: 'Die Anmeldung wird geprüft',
  promo: 'Geschenk',
  claim: plural({
    one: '{n} Song kostenlos in Gesang und Musik trennen',
    other: 'Bis zu {n} Songs kostenlos in Gesang und Musik trennen',
  }),
  account: 'Konto',
  settings: 'Kontoeinstellungen',
  signOut: 'Abmelden',
  question: 'Abmelden?',
  questionText:
    'Was du geübt hast, bleibt auf diesem Gerät. Ohne Anmeldung kannst du weiterüben und siehst den Verlauf dieses Geräts. Du kannst dich jederzeit wieder anmelden, um den Verlauf deines Kontos zu sehen und zu synchronisieren.',
  signedOut: 'Abgemeldet',
} satisfies Translation<HeaderAccountMessages>)
