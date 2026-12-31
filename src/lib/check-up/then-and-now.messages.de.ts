// ============================================================
// Then and now: what a week of Check-ups moved, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.9). A change is said with its direction and nothing else:
// `gestiegen`, `gefallen`, `mehr`, `weniger`. Practice is counted as
// `5-mal geübt`: a count of `Sitzungen` reads as meetings.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ThenAndNowMessages } from './then-and-now.messages'

export const MESSAGES = registerCatalog('i18n:then-and-now.de', {
  // ── The panel ──
  title: 'Vorher und jetzt',
  side: select({ then: 'Vorher', now: 'Jetzt' }),
  noRange: 'Nicht eindeutig',
  notMeasured: 'Nicht gemessen',
  wider: plural({ one: '{n} Halbton mehr', other: '{n} Halbtöne mehr' }),
  narrower: plural({
    one: '{n} Halbton weniger',
    other: '{n} Halbtöne weniger',
  }),
  up: 'Um {n} gestiegen',
  down: 'Um {n} gefallen',
  sameScore: 'Fast unverändert, {then} und {now}',
  sameSpan: plural({
    one: 'Fast unverändert, {then} und {n} Halbton',
    other: 'Fast unverändert, {then} und {n} Halbtöne',
  }),
  aboutTheSame: 'Fast unverändert',
  practice: plural({
    one: 'Dazwischen {n}-mal geübt',
    other: 'Dazwischen {n}-mal geübt',
  }),
  thisBrowser:
    'Diese Ergebnisse gehören zu diesem Browser. Singt hier noch jemand, zählt das\u00a0mit.',
  share: 'Vergleich teilen',
  singAgain: 'Noch mal singen',
  better:
    'Für deinen Wochen-Check zählt der bessere deiner letzten zwei Durchgänge dieser\u00a0Woche.',
  delivered: select({
    shared: 'Geteilt.',
    downloaded: 'Als Bild gespeichert.',
    failed: 'Die Karte konnte nicht erstellt werden. Versuch es noch\u00a0mal.',
  }),
  staysHere:
    'Deine Wochen-Checks bleiben in diesem Browser. Mit einem kostenlosen Konto bleiben alle gespeichert, auf allen deinen Geräten.',
  createAccount: 'Kostenloses Konto erstellen',

  // ── The picture ──
  claim: 'Meine Stimme, vorher\u00a0und\u00a0jetzt',
  shareText: 'Meine Stimme, vorher und jetzt: {link}',
  scoreMoved: select({
    'accuracy-up': 'Genauigkeit um {n} gestiegen',
    'accuracy-down': 'Genauigkeit um {n} gefallen',
    'steadiness-up': 'Stabilität um {n} gestiegen',
    'steadiness-down': 'Stabilität um {n} gefallen',
  }),
  practiceUnder: plural({
    one: 'Mal dazwischen geübt',
    other: 'Mal dazwischen geübt',
  }),
  readingNow: select({
    range: 'Stimmumfang jetzt',
    accuracy: 'Genauigkeit jetzt',
    steadiness: 'Stabilität jetzt',
  }),
} satisfies Translation<ThenAndNowMessages>)
