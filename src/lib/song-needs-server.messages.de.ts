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
      'Die Stimme aus einem Song zu nehmen braucht mehr Speicher, als ein iPhone einer Webseite gibt.',
    iPad: 'Die Stimme aus einem Song zu nehmen braucht mehr Speicher, als ein iPad einer Webseite gibt.',
    tablet:
      'Die Stimme aus einem Song zu nehmen braucht mehr Speicher, als ein iPad einer Webseite gibt.',
  }),
  whyServers: select({
    phone:
      'Die Stimme aus einem Song zu nehmen braucht mehr Speicher, als ein iPhone einer Webseite gibt. Darum macht das unser Server.',
    iPad: 'Die Stimme aus einem Song zu nehmen braucht mehr Speicher, als ein iPad einer Webseite gibt. Darum macht das unser Server.',
    tablet:
      'Die Stimme aus einem Song zu nehmen braucht mehr Speicher, als ein iPad einer Webseite gibt. Darum macht das unser Server.',
  }),
  ours: plural({
    one: 'Unser Server macht das für {n}\u00a0Credit.',
    other: 'Unser Server macht das für {n}\u00a0Credits.',
  }),
  oursFrom: plural({
    one: 'Unser Server macht das ab {n}\u00a0Credit.',
    other: 'Unser Server macht das ab {n}\u00a0Credits.',
  }),
  oursNoPrice: 'Unser Server kann das machen.',
  costs: 'Was ein Song kostet',
  signIn: 'Anmelden',
  getCredits: 'Credits holen',
  separate: 'Song trennen',
  computer: 'Am Computer macht das diese Seite kostenlos.',
  sendLink: 'Link senden',
  linkCopied: 'Link kopiert',
  orSing: 'Oder sing gleich los.',
  example: 'Beispielsong singen',
  pickAgain: 'Du bist angemeldet. Wähl deinen Song noch mal.',
  creditsFirst:
    'Du bist angemeldet. Hol dir Credits und wähl deinen Song dann noch mal.',
  notYet: 'Noch nicht getrennt',
  remove: '{name} entfernen',
} satisfies Translation<SongNeedsServerMessages>)
