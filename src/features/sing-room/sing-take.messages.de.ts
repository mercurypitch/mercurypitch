// ============================================================
// The Sing room's takes, in German (de-DE): the card, and the list
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// take is a `Durchgang`: it is its numbers, with no sound. The count of
// takes is the number alone, since `3 Durchgänge` is wider than the card's
// slot: its label brings the noun, and so does the line that `{takes}`
// fills.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingTakeMessages } from './sing-take.messages'

export const MESSAGES = registerCatalog('i18n:sing-take.de', {
  // ── The card after a take ──
  title: 'Dein Durchgang',
  caption: 'Singen · {room} · {date}, {start} bis {end}',
  captionOneTime: 'Singen · {room} · {when}',
  duration: 'Dauer',
  thisSession: 'Durchgänge der Sitzung',
  rangeTouched: 'Tonumfang',
  heldWithin: 'Abweichung',
  takes: plural({ one: '{n}', other: '{n}' }),
  range: '{low} bis {high}',
  cents: plural({ one: '{n}\u00a0Cent', other: '{n}\u00a0Cent' }),
  sentence:
    '{duration} · Durchgänge: {takes} · {low} bis {high} · höchstens {cents} neben dem Ton',
  sentenceNoRange:
    '{duration} · Durchgänge: {takes} · höchstens {cents} neben dem Ton',
  history:
    'Zum Vergleich: Am {date} reichte dein Tonumfang von {low} bis {high}, und du lagst höchstens {cents} neben dem Ton.',
  historyNoRange:
    'Zum Vergleich: Am {date} lagst du höchstens {cents} neben dem Ton.',
  discard: 'Verwerfen',
  keep: 'Behalten',
  keepWhere: select({
    phone: '„Behalten“ speichert ihn auf diesem Handy.',
    iPad: '„Behalten“ speichert ihn auf diesem iPad.',
    tablet: '„Behalten“ speichert ihn auf diesem Tablet.',
  }),

  // ── Your takes ──
  listTitle: 'Deine Durchgänge',
  empty: 'Du hast noch keinen Durchgang behalten.',
  when: '{date}, {time}',
  rowStats: '{duration} · {range} · höchstens {cents} daneben',
  rowSpoken:
    '{when}, {duration}, {low} bis {high}, höchstens {cents} neben dem Ton',
  rowSpokenNoRange: '{when}, {duration}, höchstens {cents} neben dem Ton',
  // The take is gone from the device: `Entfernen` is for what stays
  // elsewhere.
  remove: 'Löschen',
  removeTake: 'Durchgang vom {when} löschen',
} satisfies Translation<SingTakeMessages>)
