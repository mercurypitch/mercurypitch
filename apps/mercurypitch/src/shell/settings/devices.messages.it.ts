// ============================================================
// The Devices screen, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// device's name stands before a comma or after a colon, so that nothing has
// to agree with it. Each phrase of `{when}` holds together, as the English
// does.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DevicesMessages } from './devices.messages'

export const MESSAGES = registerCatalog('i18n:devices.it', {
  signedInOn: 'Accesso attivo su',
  thisDevice: select({
    phone: 'Questo telefono',
    iPad: 'Questo iPad',
    tablet: 'Questo tablet',
  }),
  deviceName: '{browser} ({system})',
  unknownDevice: 'Dispositivo sconosciuto',
  inUseNow: '{device}, in uso ora',
  lastUsed: 'Ultimo uso: {when}',
  today: 'oggi',
  yesterday: 'ieri',
  daysAgo: plural({
    one: '{n}\u00a0giorno\u00a0fa',
    many: '{n}\u00a0di\u00a0giorni\u00a0fa',
    other: '{n}\u00a0giorni\u00a0fa',
  }),
  aMonthAgo: 'un\u00a0mese\u00a0fa',
  monthsAgo: plural({
    one: '{n}\u00a0mese\u00a0fa',
    many: '{n}\u00a0di\u00a0mesi\u00a0fa',
    other: '{n}\u00a0mesi\u00a0fa',
  }),
  recently: 'recente',
  signOut: 'Disconnetti',
  signingOut: 'Disconnessione…',
  signedOut: 'Disconnessione riuscita: {device}.',
  failedLead: 'L’elenco dei tuoi dispositivi non si è caricato.',
  failedRest: 'Controlla la connessione e riprova.',
  tryAgain: 'Riprova',
} satisfies Translation<DevicesMessages>)
