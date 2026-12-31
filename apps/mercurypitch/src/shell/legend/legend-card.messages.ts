// ============================================================
// The Legend outside its room, the messages: its close, and its card
// ============================================================
//
// TRANSLATOR NOTE. A Legend is one short melody everyone sings at the same
// pitch, on one board. One runs at a time, for some weeks, and then the next
// one opens: never write a period ("weekly", "this week"). "Legend" is a
// name, kept in English in every language.
//
// These words are read in three places, so they load with the app:
//
//   the More sheet's row   the Legend's own row, one line cut short with
//                          "…" when longer
//   the card               over the exercises in the Sing room: the Legend's
//                          title, when it closes, what it is, and the
//                          singer's best on it
//   the Legend room        when it closes, over its title, and the singer's
//                          best under its board
//
// The room's other words are its own (legend-room.messages.ts).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The time a running Legend has left. `{time}` is a length of time in
  // words, "3 days" or "less than an hour" (duration-words.messages.ts),
  // written there in the form your language uses after "in".
  endsIn: 'Ends in {time}',
  // Past its close, for the two days its takes still count: no time is said.
  closing: 'Closing',
  // The card's line, always the same: everyone sings one melody, at the
  // pitch it is written at, whatever their voice.
  line: 'Everyone sings the same notes, as written.',
  // The singer's best score on it. `{best}` is a whole number from 0 to 100,
  // before its percent sign: write the sign the way your language does
  // ("82 %" in Spanish and French).
  best: 'Your best {best}%',
} as const

export type LegendCardMessages = typeof EN

/**
 * The longest text the two lines on the More sheet's row hold at 390 px,
 * measured in a store-contents build: 240 px of Inter 400 at 13 px, over the
 * wider of an English and a Spanish sample's average character (6.42 px), 37
 * drawn. Longer ends in "…" there; over the room's title it wraps, and on the
 * card the title beside it does. `{time}` is 17 characters at its longest
 * ("less than an hour") and counts 6 as written, so endsIn takes 26.
 *
 * The card's line and the best score wrap wherever they stand.
 */
const BUDGETS = { endsIn: 26, closing: 37 } as const

export const LEGEND_CARD = /* @__PURE__ */ defineCopy(
  'i18n:legend-card',
  EN,
  {
    es: () => import('./legend-card.messages.es'),
    de: () => import('./legend-card.messages.de'),
    fr: () => import('./legend-card.messages.fr'),
    it: () => import('./legend-card.messages.it'),
    hr: () => import('./legend-card.messages.hr'),
  },
  { budgets: BUDGETS },
)
