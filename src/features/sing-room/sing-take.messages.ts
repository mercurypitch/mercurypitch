// ============================================================
// The Sing room's takes, the messages: the card after a take, and the list
// ============================================================
//
// TRANSLATOR NOTE. When the singer stops in the Sing room, a card says how
// the take went: four numbers with a label under each, the same four as one
// line, one line against the last take they kept, and two buttons. "Your
// takes" lists every take kept on the device, newest first, from a tap on
// the pitch pill.
//
//   a take          one go at singing in the room, from start to stop, as in
//                   a recording studio
//   range touched   the lowest and the highest note the singer held
//   held within     how close to the note the singer stayed most of the
//                   time, in cents
//   Keep, Discard   the card's two buttons: keep the take's numbers on this
//                   device, or throw them away. No sound is ever kept.
//   Sing            the room's name, as its tab says it; never the verb
//
// The app writes each placeholder, so it stays as it is: `{duration}` is how
// long a take ran ("3 min", "42 sec"), `{date}` a day ("2 September 2026"),
// and `{time}`, `{start}` and `{end}` times on the clock ("9:41"). `{low}`
// and `{high}` are note names with their octave ("D3", "A4"), never
// translated. `{room}` is the name of the room's photograph, kept as it is.
// `{takes}` is `takes`, `{cents}` is `cents`, and `{when}` is `when`.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The card after a take ──
  // Its heading, and its name to a screen reader.
  title: 'Your take',
  // Under the heading: the room, then the day and the times the take ran.
  caption: 'Sing · {room} · {date}, {start} to {end}',
  // The same for a take that ends in the minute it began: `{when}` is `when`.
  captionOneTime: 'Sing · {room} · {when}',
  // The labels under the four numbers. "This session" is under how many
  // takes the singer has sung since the room opened.
  duration: 'Duration',
  thisSession: 'This session',
  rangeTouched: 'Range touched',
  heldWithin: 'Held within',
  // A count of takes: the number over "This session", and `{takes}`.
  takes: plural({ one: '{n} take', other: '{n} takes' }),
  // The range: the lowest note held, then the highest.
  range: '{low} to {high}',
  // How far off the note: the number over "Held within", `{cents}` in the
  // lines below, and in the room's pitch pill, where the app puts the sign
  // before the number ("+12 cents"). English says "cents" at every number, so
  // this has one form. Give yours the forms it needs. The no-break space
  // keeps the number and the word on one line.
  cents: plural({ other: '{n}\u00a0cents' }),
  // The four numbers as one line, in the same order. A take that held no
  // note long enough has no range, and its line leaves it out.
  sentence:
    '{duration} · {takes} · {low} to {high} touched · held within {cents}',
  sentenceNoRange: '{duration} · {takes} · held within {cents}',
  // Under it, once a take was kept before: the last kept take's numbers.
  history:
    'Against your own history: on {date} you touched {low} to {high} and held within {cents}.',
  historyNoRange:
    'Against your own history: on {date} you held within {cents}.',
  discard: 'Discard',
  keep: 'Keep',
  // Under the buttons: where Keep stores the take, the device in hand.
  keepWhere: select({
    phone: 'Keep stores it on this phone.',
    iPad: 'Keep stores it on this iPad.',
    tablet: 'Keep stores it on this tablet.',
  }),

  // ── Your takes ──
  // Its heading, and its name to a screen reader.
  listTitle: 'Your takes',
  empty: 'No takes kept yet.',
  // A row's first line: when the take ended. A take with no readable time
  // has none.
  when: '{date}, {time}',
  // A row's second line. `{range}` is `range`, or "--" for none.
  rowStats: '{duration} · {range} · held within {cents}',
  // The whole row, as a screen reader hears it.
  rowSpoken: '{when}, {duration}, {low} to {high} touched, held within {cents}',
  rowSpokenNoRange: '{when}, {duration}, held within {cents}',
  // The button on each row, and its name.
  remove: 'Remove',
  removeTake: 'Remove the take from {when}',
} as const

export type SingTakeMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build at 390 by 844: a slot's width over the wider of an
 * English and a Spanish sample's average advance in its font.
 *
 *   headings        358 px of Inter 600 at 20 px (9.85 px a character)
 *   the numbers     a stat's 143 px inside its padding: Inter 600 at 24 px
 *                   (12.13) for the number, and Inter 400 at 12 px (5.93)
 *                   for the label under it
 *   the buttons     Discard and Keep share a row: 129 px each of Inter 600
 *                   at 17 px (8.45), half of 358 px less a 12 px gap, less
 *                   a capsule's padding
 *   Remove          113 px of Inter 500 at 13 px (6.48): half a row less
 *                   the button's padding and its glyph, beside the take's
 *                   two lines
 *
 * A placeholder is counted as written. `{low}` and `{high}` are 11
 * characters as written and at most 6 as drawn ("C♯3", "F♯4"), so `range`
 * gets the 5 back: the stat's 143 px hold 11 drawn, 16 as written.
 */
const BUDGETS = {
  title: 36,
  duration: 24,
  thisSession: 24,
  rangeTouched: 24,
  heldWithin: 24,
  takes: 11,
  range: 16,
  cents: 11,
  discard: 15,
  keep: 15,
  listTitle: 36,
  remove: 17,
} as const

export const SING_TAKE = /* @__PURE__ */ defineCopy(
  'i18n:sing-take',
  EN,
  {
    es: () => import('./sing-take.messages.es'),
    de: () => import('./sing-take.messages.de'),
    fr: () => import('./sing-take.messages.fr'),
    it: () => import('./sing-take.messages.it'),
    hr: () => import('./sing-take.messages.hr'),
  },
  { budgets: BUDGETS },
)
