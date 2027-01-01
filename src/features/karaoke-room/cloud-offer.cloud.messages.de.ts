// ============================================================
// The Cloud offer, in German (de-DE): what a singer reads before paying
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// "Unser Server" is the English "our servers", as it is wherever a song is
// split. The first two steps read as First note's do
// (first-note-songs.cloud.messages.de.ts).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { CloudOfferMessages } from './cloud-offer.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-offer.de', {
  // ── The top of the sheet ──
  notNow: 'Nicht jetzt',
  title: 'Sing deine Songs',
  roomTitle: 'Übe weiter mit Merc',
  roomRuns: select({
    one: 'Du hast deine Gratisrunde in „{room}“ genutzt.',
    more: 'Du hast deine Gratisrunden in „{room}“ genutzt.',
  }),
  roomWarmUp: 'Du hast dein kostenloses Einsingen genutzt.',
  roomOpens:
    'Alle Räume von Merc, so oft du willst, und deine eigenen Songs zum Singen.',

  // ── The three steps, numbered on screen ──
  // Short, so that at 320 by 568 the terms still stand under Subscribe: only
  // the second step's name takes two lines there.
  pickFromFiles: 'Wähle einen Song aus „Dateien“',
  pickFromDevice: select({
    phone: 'Wähle einen Song vom Handy',
    iPad: 'Wähle einen Song vom iPad',
    tablet: 'Wähle einen Song vom Tablet',
  }),
  pickDetail: 'MP3, M4A, WAV oder FLAC, bis zu 12 Minuten',
  split: 'Unser Server nimmt den Gesang heraus',
  splitDetail: 'Leise zum Mitsingen oder ganz aus',
  sing: select({
    phone: 'Sing auf diesem Handy',
    iPad: 'Sing auf diesem iPad',
    tablet: 'Sing auf diesem Tablet',
  }),
  singDetail: 'Hier gespeichert. Läuft offline.',

  // ── The plan, and its price ──
  staysFree:
    'Der Sing-Raum, die Übungen im Ear Lab und die Beispielsongs sind ohne Abo kostenlos.',
  // It stands under "20 Songs im Monat", and takes its noun from there.
  carryOver: plural({
    one: 'Ungenutzte bleiben dir erhalten, bis zu\u00a0{n}',
    other: 'Ungenutzte bleiben dir erhalten, bis zu\u00a0{n}',
  }),
  perMonth: 'im Monat',
  askingPrice: 'Der Preis wird geladen',
  retry: 'Noch mal',

  // ── The line over the Subscribe button ──
  waiting: select({
    store: 'Die App wartet auf die Bestätigung vom Store\u00a0…',
    appStore: 'Die App wartet auf die Bestätigung vom App Store\u00a0…',
    googlePlay: 'Die App wartet auf die Bestätigung von Google Play\u00a0…',
  }),
  stillWaiting: select({
    store:
      'Die App wartet noch auf den Store. Bei langsamer Verbindung dauert es länger; deine Songs kommen, sobald die Bestätigung da ist.',
    appStore:
      'Die App wartet noch auf den App Store. Bei langsamer Verbindung dauert es länger; deine Songs kommen, sobald die Bestätigung da ist.',
    googlePlay:
      'Die App wartet noch auf Google Play. Bei langsamer Verbindung dauert es länger; deine Songs kommen, sobald die Bestätigung da ist.',
  }),
  notAvailable: 'Abos sind noch nicht verfügbar.',
  priceFailed:
    'Der Preis konnte nicht geladen werden. Prüfe deine Verbindung und versuch es noch mal.',
  offline:
    'Du bist offline. Verbinde dich mit dem Internet und versuch es noch mal.',
  heldElsewhere:
    'Du hast schon ein Abo, aber es gehört zu einem anderen Konto. Tippe auf „Käufe wiederherstellen“, um das Abo hierherzuholen.',
  heldElsewhereSignIn:
    'Du hast schon ein Abo, aber es gehört zu einem anderen Konto. Melde dich dort an, um deine Songs zu nutzen, oder tippe auf „Käufe wiederherstellen“, um das Abo hierherzuholen.',
  // `genehmigen` is the word the App Store has for a parent's answer.
  pending:
    'Der Kauf wartet auf Genehmigung. Die Songs kommen, sobald er genehmigt ist.',
  purchaseFailed:
    'Der Store konnte den Kauf nicht abschließen. Versuch es in einem Moment noch mal.',
  noServer:
    'Unser Server war nicht erreichbar, es wurde nichts gekauft. Versuch es in einem Moment noch mal.',

  // ── The buttons, and the small print ──
  subscribe: 'Abonnieren',
  subscribing: 'Wird abonniert\u00a0…',
  freeAccount:
    'Konto erstellen und E-\u2060Mail-Adresse bestätigen, um 1 kostenlosen Song im Monat zu bekommen',
  terms:
    'Verlängert sich jeden Monat, bis du kündigst. Das geht jederzeit in den Einstellungen.',
  restorePurchase: 'Käufe wiederherstellen',
  restoring: 'Wiederherstellen\u00a0…',
  termsLink: 'AGB',
  privacyLink: 'Datenschutz',

  // ── Once it is bought ──
  subscribed: 'Dein Abo ist aktiv',
  close: 'Schließen',
  songsHere: plural({
    one: 'Du hast jetzt {n} Song im Monat.',
    other: 'Du hast jetzt {n} Songs im Monat.',
  }),
  noneLeft: 'Diesen Monat sind keine Songs mehr übrig.',
  songsComing: 'Deine Songs sind unterwegs und gleich da.',
  songsLate: 'Deine Songs kommen innerhalb weniger Minuten.',
  keepWithAccount: select({
    phone:
      'Mit einem Konto behältst du dein Abo auch auf einem neuen Handy, mit allen Songs, die noch übrig sind.',
    iPad: 'Mit einem Konto behältst du dein Abo auch auf einem neuen iPad, mit allen Songs, die noch übrig sind.',
    tablet:
      'Mit einem Konto behältst du dein Abo auch auf einem neuen Tablet, mit allen Songs, die noch übrig sind.',
  }),
  signIn: 'Anmelden',
  later: 'Später',
  done: 'Fertig',
  onPhoneSignIn: 'Melde dich an, um deine Songs zu nutzen.',
  anotherAccount: 'Anderes Konto verwenden',
  onPhoneChecking: 'Deine Songs werden gesucht\u00a0…',
  // MONEY.
  onPhoneWithout:
    'Dieses Konto hat das Abo noch nicht. „Käufe wiederherstellen“ holt es von jedem anderen Konto\u00a0hierher.',
  onPhoneUnheard:
    'Unser Server war nicht erreichbar. Versuch es in einem Moment noch mal.',
} satisfies Translation<CloudOfferMessages>)
