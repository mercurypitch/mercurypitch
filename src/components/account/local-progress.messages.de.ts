// ============================================================
// The practice left on the device, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// What was counted stands after a colon, so no article or verb has to agree
// with it: both forms of `stayed` are one text.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LocalProgressMessages } from './local-progress.messages'

export const MESSAGES = registerCatalog('i18n:local-progress.de', {
  title: 'Was du vorher geübt hast, ist hier geblieben',
  stayed: select({
    one: 'Dieses Konto wurde auf einem anderen Gerät erstellt und beginnt deshalb mit seinem eigenen Verlauf. Was du hier gemacht hast, ist noch auf diesem Gerät und weiterhin zu sehen: {progress}.',
    more: 'Dieses Konto wurde auf einem anderen Gerät erstellt und beginnt deshalb mit seinem eigenen Verlauf. Was du hier gemacht hast, ist noch auf diesem Gerät und weiterhin zu sehen: {progress}.',
  }),
  sessions: plural({ one: '{n}-mal geübt', other: '{n}-mal geübt' }),
  days: plural({
    one: '{n} Tag „Anstieg“',
    other: '{n} Tage „Anstieg“',
  }),
  both: '{sessions} und {days}',
  nothing: 'alles, was du bisher geübt hast',
  record:
    'Nur die Übersicht im Konto fängt leer an: Deine Serie, deine Abzeichen, deine Erfolge und dein Übungskalender wurden hier gespeichert, bevor du dich angemeldet hast.',
  nothingDeleted:
    'Es wurde nichts gelöscht. Melde dich ab, und alles ist wieder da, genau wie vorher.',
  byHand:
    'In dein Konto übertragen wir das noch von Hand. Schreib uns, und wir kümmern uns darum.',
  ok: 'Verstanden',
  ask: 'An Mercury Pitch schreiben',
} satisfies Translation<LocalProgressMessages>)
