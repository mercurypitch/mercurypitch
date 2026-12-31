// ============================================================
// Duration words, the messages: the time left until something
// ============================================================
//
// TRANSLATOR NOTE. Every message here is read after "in", never on its own:
//
//   "The next cut is in 3 days"     the Leagues screen
//   "Ends in an hour"               a Legend's close, under its title and on
//                                   its card
//
// So translate each in the form your language uses after its word for
// "in". German takes the dative there ("in 3 Tagen", so `days` is
// "{n} Tagen"); a language whose "in" changes the noun's case does the same.
// The sentence round them is a message of each screen's own, with a slot for
// these words: `nextCut` in leagues/leagues.messages.ts, and `endsIn` in
// legend/legend-card.messages.ts.
//
// What each count can be (duration-words.ts rounds to the nearest unit):
//
//   days    2 or more. One day is `aDay`.
//   hours   2 to 23. One hour is `anHour`.
//
// English never reaches its own `one` form of either, but a language where
// 21 counts as one (Croatian "21 dan") does, so give every form your
// language has.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // "Ends in 3 days". Two days or more, to the nearest day.
  days: plural({ one: '{n} day', other: '{n} days' }),
  // "Ends in a day". About a day: from 24 hours to 35.
  aDay: 'a day',
  // "Ends in 5 hours". From 2 hours to 23, to the nearest hour.
  hours: plural({ one: '{n} hour', other: '{n} hours' }),
  // "Ends in an hour". From half an hour up to an hour and a half.
  anHour: 'an hour',
  // "Ends in less than an hour". Under half an hour.
  underAnHour: 'less than an hour',
} as const

export type DurationMessages = typeof EN

export const DURATION = /* @__PURE__ */ defineCopy('i18n:duration-words', EN, {
  es: () => import('./duration-words.messages.es'),
  de: () => import('./duration-words.messages.de'),
  fr: () => import('./duration-words.messages.fr'),
  it: () => import('./duration-words.messages.it'),
  hr: () => import('./duration-words.messages.hr'),
})
