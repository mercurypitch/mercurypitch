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
// long a take ran ("3 min", "42 sec"), `{cents}` how far off it held ("12
// cents"), `{date}` a day ("2 September 2026"), and `{time}`, `{start}` and
// `{end}` times on the clock ("9:41"). `{low}` and `{high}` are note names
// with their octave ("D3", "A4"), never translated. `{room}` is the name of
// the room's photograph, kept as it is. `{takes}` is `takes`, and `{when}`
// is `when`.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The card after a take ──
  // Its heading, and its name to a screen reader.
  title: 'Your take',
  // Under the heading: the room, then the day and the times the take ran.
  caption: 'Sing · {room} · {date}, {start} to {end}',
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

export const SING_TAKE = /* @__PURE__ */ defineCopy('i18n:sing-take', EN)
