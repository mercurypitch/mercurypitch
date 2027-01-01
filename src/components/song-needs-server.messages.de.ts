// ============================================================
// A song our servers separate, because this device can't,
// in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongNeedsServerMessages } from './song-needs-server.messages'

export const MESSAGES = registerCatalog('i18n:song-needs-server.de', {
  why: select({
    phone:
      'Einen Song zu trennen braucht mehr Speicher, als ein iPhone einer Webseite gibt.',
    iPad: 'Einen Song zu trennen braucht mehr Speicher, als ein iPad einer Webseite gibt.',
    tablet:
      'Einen Song zu trennen braucht mehr Speicher, als ein iPad einer Webseite gibt.',
  }),
  whyServers: select({
    phone:
      'Einen Song zu trennen braucht mehr Speicher, als ein iPhone einer Webseite gibt. Darum macht das unser Server.',
    iPad: 'Einen Song zu trennen braucht mehr Speicher, als ein iPad einer Webseite gibt. Darum macht das unser Server.',
    tablet:
      'Einen Song zu trennen braucht mehr Speicher, als ein iPad einer Webseite gibt. Darum macht das unser Server.',
  }),
  ours: plural({
    one: 'Unser Server trennt ihn für {n}\u00a0Credit.',
    other: 'Unser Server trennt ihn für {n}\u00a0Credits.',
  }),
  oursNoPrice: 'Unser Server kann ihn trennen.',
  costs: 'Was ein Song kostet',
  signIn: 'Anmelden',
  getCredits: 'Credits holen',
  separate: 'Song trennen',
  computer: 'Am Computer macht das diese Seite kostenlos.',
  sendAddress: 'Adresse senden',
  addressCopied: 'Adresse kopiert',
  example: 'Beispielsong singen',
  pickAgain: 'Du bist angemeldet. Wähl deinen Song noch mal.',
  remove: '{name} entfernen',
} satisfies Translation<SongNeedsServerMessages>)
