// ============================================================
// Signing in with a phone, in German (de-DE): a code on this screen
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The phone's button says `Erlauben` (device-link.messages.de.ts), so the
// lines here say `erlauben` as well. `Handy` and `Gerät` are both neuter:
// each line names which one it means.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PhoneSignInMessages } from './phone-sign-in.messages'

export const MESSAGES = registerCatalog('i18n:phone-sign-in.de', {
  starting: 'Der Code wird geladen\u00a0…',
  unreachable:
    'MercuryPitch antwortet nicht. Prüfe die Verbindung dieses Geräts und versuch es noch\u00a0mal.',
  tryAgain: 'Noch mal versuchen',
  expired: 'Dieser Code ist abgelaufen.',
  newCode: 'Neuen Code anzeigen',
  scan: 'Scanne das hier mit deinem Handy, oder öffne {address} auf dem Handy und gib den Code dort\u00a0ein.',
  qrName: 'Scannen, um dieses Gerät anzumelden',
  expires: 'Läuft in {time}\u00a0min ab',
  waiting: 'Dieses Gerät wartet auf dein Handy\u00a0…',
  note: 'Dein Handy fragt dich, ob du die Anmeldung erlaubst. Allein mit diesem Code kann sich hier niemand\u00a0anmelden.',
} satisfies Translation<PhoneSignInMessages>)
