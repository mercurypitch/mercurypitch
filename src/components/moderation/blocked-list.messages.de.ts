// ============================================================
// The Blocked singers list, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// singer is `die Person` or `jemand` here: the words fit everyone.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BlockedListMessages } from './blocked-list.messages'

export const MESSAGES = registerCatalog('i18n:blocked-list.de', {
  about:
    'Blockierte Personen sehen deinen Namen und deine Beiträge nicht, und du siehst ihre auch nicht. Hebst du eine Blockierung auf, ist beides wieder zu sehen.',
  empty:
    'Du hast niemanden blockiert. Blockierst du jemanden auf einer Bestenliste, steht der Name hier.',
  loading: 'Blockierte Personen werden geladen',
  listTitle: 'Blockiert',

  // ── Under each singer: when they were blocked ──
  blockedToday: 'Heute blockiert',
  blockedYesterday: 'Gestern blockiert',
  blockedDaysAgo: plural({
    one: 'Vor {n} Tag blockiert',
    other: 'Vor {n} Tagen blockiert',
  }),
  blockedAMonthAgo: 'Vor einem Monat blockiert',
  blockedMonthsAgo: plural({
    one: 'Vor {n} Monat blockiert',
    other: 'Vor {n} Monaten blockiert',
  }),
  blocked: 'Blockiert',

  // ── Each singer's button ──
  unblock: 'Entblocken',
  unblockName: '{name} entblocken',
  unblocking: 'Wird entblockt\u00a0…',

  // ── An unblock that failed ──
  unblockSignIn:
    'Melde dich noch mal an, um die Blockierung von {name} aufzuheben.',
  unblockBusy:
    'Du hast in der letzten Stunde viele Personen blockiert oder entblockt. Versuch es später noch mal.',
  unblockServer:
    'Die Blockierung von {name} konnte nicht aufgehoben werden. Mercury Pitch antwortet gerade nicht. Versuch es in einem Moment noch mal.',
  unblockFailed:
    'Die Blockierung von {name} konnte nicht aufgehoben werden. Prüfe deine Verbindung und versuch es noch mal.',

  // ── In place of the list: a title, then a line or two ──
  signedOutTitle: 'Melde dich an, um zu sehen, wen du blockiert hast',
  signedOut: 'Deine Blockierungen sind in deinem Konto gespeichert.',
  refusedTitle: 'Melde dich noch mal an',
  refused:
    'Dieses Gerät ist nicht mehr in deinem Konto angemeldet. Melde dich noch mal an, um zu sehen, wen du blockiert hast.',
  accountTitle: 'Blockieren geht nur mit Konto',
  account:
    'Melde dich an oder erstelle ein Konto, um jemanden zu blockieren und zu sehen, wen du blockiert hast.',
  suspendedTitle: 'Dieses Konto ist gesperrt',
  suspended:
    'Mit einem gesperrten Konto kannst du deine Blockierungen weder sehen noch ändern. Wenn du das für einen Irrtum hältst, schreib uns über das Kontaktformular.',
  failedTitle: 'Die blockierten Personen konnten nicht geladen werden.',
  server:
    'Mercury Pitch antwortet gerade nicht. Versuch es in einem Moment noch mal.',
  failed: 'Prüfe deine Verbindung und versuch es noch mal.',
  tryAgain: 'Noch mal versuchen',
  signIn: 'Anmelden',
  contactUs: 'An Mercury Pitch schreiben',
} satisfies Translation<BlockedListMessages>)
