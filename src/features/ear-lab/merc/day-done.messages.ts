// ============================================================
// The Ear Lab's day, done, the messages: the close of today's three, the
// orb the day lit, and the morning reminder
// ============================================================
//
// TRANSLATOR NOTE. The Ear Lab asks for three short drills a day. Once all
// three are done a page closes the day: Merc's line, what each drill moved,
// the Ear Path with the milestone the day reached, and on a phone a switch
// for a reminder each morning. Merc is the Ear Lab's guide, dry and warm:
// no exclamation mark, and never a streak.
//
//   an orb      a small lamp on the Ear Path, one for each of its eleven
//               milestones; it lights as the milestone is reached
//   settling    a rating still too new to trust
//
// Kept in English in every language (sameAsEnglish): `reminderTitle`, Merc's
// name. "Merc", "Ear Lab" and "Mercury Pitch" inside a line stay in English
// too, and take no ending.
//
// The milestones and "Next on the path" are in src/lib/ear/path.messages.ts,
// and the days counted, the Ear Report's name and its line in
// merc-lines.messages.ts.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The head ──
  headline: 'All three done.',
  // Merc's line over it.
  merc: 'Three readings in. Same time tomorrow?',
  // The round button's name to a screen reader.
  close: 'Close, back to the Ear Lab',

  // ── What each drill moved, a row for each ──
  // The list's name, to a screen reader.
  moves: 'What moved today',
  // Under a drill's name, after its faculty: "Function · first reading". The
  // drill had no number before today.
  firstReading: '· first reading',
  // In the same place where it had one, after a " · " that code writes: what
  // kind of number today's is. A practice reading, or a provisional one, from
  // a run too short to be sure of it; a rating, or one still settling.
  moveKind: select({
    practice: 'practice',
    provisional: 'provisional',
    rating: 'rating',
    'rating, settling': 'rating, settling',
  }),
  // The number before today and the one after, each with its unit: "11.2 ¢
  // to 9.4 ¢". The screen draws the two numbers with an arrow from the first
  // to the second, and only a screen reader says the words between them, so
  // `{before}` stays first.
  moved: '{before} to {after}',
  // In the number's place, for a drill that gave none.
  done: 'done',

  // ── The orb the day lit ──
  // By its place on the path and its name: "Seventh orb lit: Time sealed."
  orbLit: select({
    '1': 'First orb lit: {orb}.',
    '2': 'Second orb lit: {orb}.',
    '3': 'Third orb lit: {orb}.',
    '4': 'Fourth orb lit: {orb}.',
    '5': 'Fifth orb lit: {orb}.',
    '6': 'Sixth orb lit: {orb}.',
    '7': 'Seventh orb lit: {orb}.',
    '8': 'Eighth orb lit: {orb}.',
    '9': 'Ninth orb lit: {orb}.',
    '10': 'Tenth orb lit: {orb}.',
    '11': 'Eleventh orb lit: {orb}.',
  }),
  // The same for a longer path, its place in digits. The path has eleven
  // orbs, so no screen draws this today.
  orbLitMany: 'Orb {place} lit: {orb}.',

  // ── The morning reminder, on a phone ──
  // The switch. Half past eight in the morning, each day from tomorrow.
  remind: 'Remind me tomorrow at 8:30',
  // What the phone shows then: its title, and Merc's line under it.
  reminderTitle: 'Merc',
  reminder: "Today's three are waiting in the Ear Lab.",
  // Under the switch, when the phone would not: notifications are turned
  // off for the app in the phone's Settings; this phone has none to show;
  // or it would not take them.
  refused: 'Notifications are off for Mercury Pitch in Settings.',
  unavailable: "This device can't show reminders from Mercury Pitch.",
  failed: "The reminders couldn't be set. Try again.",
} as const

export type DayDoneMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   firstReading  after the faculty (13 at the most,
 *                 src/lib/ear/drills.messages.ts), beside the one number: 154
 *                 px of the 245 in Inter 500 at 13 px (6.48 px a character)
 *   moveKind      after the faculty and a " · ", beside the two numbers: 183
 *                 px of the same beside "1310 → 1322", less 8 characters for
 *                 the faculty and 3 for the dot, 17. Beside "11.2 ¢ → 9.4 ¢"
 *                 there are 174 px, and beside "5 notes → 6 notes" 142. A
 *                 longer one takes its room from the numbers, which then
 *                 break before their unit
 *   done          in the number's place, beside a drill's name (14): 176 px
 *                 of Inter 700 at 15 px (7.6)
 *   remind        the switch's label: 261 px of Inter 600 at 15 px (7.53)
 */
const BUDGETS = {
  firstReading: 23,
  moveKind: 17,
  done: 23,
  remind: 34,
} as const

export const DAY_DONE = /* @__PURE__ */ defineCopy(
  'i18n:ear-day-done',
  EN,
  {
    es: () => import('./day-done.messages.es'),
    de: () => import('./day-done.messages.de'),
    fr: () => import('./day-done.messages.fr'),
    it: () => import('./day-done.messages.it'),
    hr: () => import('./day-done.messages.hr'),
  },
  { budgets: BUDGETS },
)

/** The English itself, for the places `orbLit` says in words
 *  (merc-lines.ts). */
export const DAY_DONE_ENGLISH: DayDoneMessages = EN
