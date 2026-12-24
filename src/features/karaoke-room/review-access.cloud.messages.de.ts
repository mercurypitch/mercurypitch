// ============================================================
// Google Play's review access, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ReviewAccessMessages } from './review-access.cloud.messages'

export const MESSAGES = registerCatalog('i18n:review-access-cloud.de', {
  // ── In Settings, Karaoke ──
  group: 'App-Prüfung',
  row: 'Zugang für die App-Prüfung',
  rowNote: 'Für die Prüfung durch Google Play',
  code: 'Prüfcode',
  redeem: 'Einlösen',
  checking: 'Wird geprüft\u00a0…',

  // ── What the server answered ──
  granted: plural({
    one: 'Du hast {n} Song bekommen.',
    other: 'Du hast {n} Songs bekommen.',
  }),
  already: 'Dieses Konto hat seine Songs für die App-Prüfung schon.',
  wrongCode: 'Dieser Code stimmt nicht.',
  tooManyTries: 'Zu viele Versuche. Versuch es in einer Stunde noch mal.',
  usedUp: 'Der Zugang für die App-Prüfung ist aufgebraucht.',
  notAvailable: 'Der Zugang für die App-Prüfung ist noch nicht verfügbar.',
  notChecked: 'Der Code konnte nicht geprüft werden. Versuch es noch mal.',
  noAnswer: 'Mercury Pitch antwortet nicht. Versuch es noch mal.',
} satisfies Translation<ReviewAccessMessages>)
