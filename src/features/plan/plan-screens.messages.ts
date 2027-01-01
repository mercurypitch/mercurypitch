// ============================================================
// The plan's two screens, the messages: the questions, the buttons and the
// ways out
// ============================================================
//
// TRANSLATOR NOTE. Merc, the website's mascot, asks somebody new four short
// questions, one to a screen, and then shows the plan he makes of the
// answers. These are the questions and the buttons around them, and the
// buttons under the plan. The answers, with what Merc says, are in
// plan-answers.messages.ts, and the plan's cards in plan-cards.messages.ts.
//
// Every question can be left out, and the whole can be left at any time.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── A question ──
  // Small and in capitals, over each. There are four.
  count: plural({ other: 'Question {n} of 4' }),
  // The four questions, large. `{lit}` is the part that shines in another
  // color, and the key under each holds its words: put it where your sentence
  // has it.
  workOn: 'What do you want to work on {lit}?',
  workOnLit: 'most',
  toward: 'What are you {lit}?',
  towardLit: 'working toward',
  hardest: "What's the {lit} right now?",
  hardestLit: 'hardest part',
  used: 'The last time you practiced, {lit}?',
  usedLit: 'what did you use',

  // How many answers one can give. The first is for a screen reader alone, on
  // the first two questions. The others stand under the third and the fourth,
  // and the one in the middle takes the place of "Pick up to two." once two
  // are picked: a tap on one of the two takes it off again.
  pickOne: 'Pick one',
  pickTwo: 'Pick up to two.',
  twoPicked: "That's two. Tap one again to change it.",
  pickAny: 'Pick any.',

  // ── A line to type in ──
  // Under "Something else" on the third question: the field's name to a
  // screen reader, and the words in it while it is empty.
  otherName: 'Something else, in a few words',
  otherHint: 'In a few words',
  // The same under "Another app" on the fourth, for the app's name.
  appName: 'Which app?',
  appHint: 'Which one?',
  // Small, under the field: how many more letters fit in it.
  left: plural({ other: '{n} left' }),

  // ── The button under the answers ──
  // On to the next question: with an answer, and without one. The third
  // question has a longer word for going on without one.
  next: 'Next',
  skip: 'Skip',
  skipThis: 'Skip this one',
  // On the last question, with an answer and without one.
  showPlan: 'Show my plan',
  skipToPlan: 'Skip to my plan',

  // ── The corners ──
  // An arrow to the question before, by its name to a screen reader.
  back: 'Back',
  // The way out, on the questions and on the plan.
  notNow: 'Not now',

  // ── Under the plan ──
  // Beside each other under the large button, which opens the plan's first
  // card (`start` in plan-cards.messages.ts). The first: Merc walks along the
  // website's menu and says what is where. The second: a map of all the rooms.
  showMe: 'Show me around',
  everyRoom: 'See every room',
  // Small, under the switch that leaves one instrument in the menu
  // (`onlyMenu` in plan-cards.messages.ts). "Settings" is a page, and "App
  // Mode" a heading on it (`appMode` in
  // src/components/settings-panel.messages.ts): say both as they stand there.
  changeAnyTime: 'You can change it any time in Settings, App Mode.',
} as const

export type PlanScreensMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 by
 * 844: every one of 24 texts of its length stands in it, half of them English
 * and half Spanish. The font is Inter, but for the questions.
 *
 *   count         one line: 331 px of 600 capitals at 11 px
 *   workOn, toward, hardest, used, each with its bright part
 *                 three lines of 283 px, Outfit 600 at 31 px: 50 characters
 *                 for the two together. `{lit}` is counted as it is written
 *   pickTwo, twoPicked, pickAny
 *                 one line: 331 px of 400 at 15 px. With a second line the
 *                 answers under it would move as one is tapped
 *   otherHint, appHint
 *                 in the field, which cuts a longer text off: 400 at 16 px,
 *                 206 px on a phone of 320 px. At 390 it has 276, or 31
 *   next, skipThis, showPlan, skipToPlan
 *                 the large button, beside its arrow: 241 px of 600 at 16 px
 *   skip          the quiet one: 300 px of 500 at 14 px. `next` stands in
 *                 both, and has the smaller limit
 *   notNow        beside Merc's picture: 70 px of 500 at 13 px. On a phone of
 *                 320 px the English just clears him, and a longer word lies
 *                 over his hand, on a ground of its own
 *   showMe, everyRoom
 *                 a line of their own on a phone: 305 px of 600 at 15 px, and
 *                 312 of 500 at 14 px
 */
const BUDGETS = {
  count: 39,
  workOn: 35,
  workOnLit: 20,
  toward: 35,
  towardLit: 20,
  hardest: 35,
  hardestLit: 20,
  used: 35,
  usedLit: 20,
  pickTwo: 42,
  twoPicked: 42,
  pickAny: 42,
  otherHint: 23,
  appHint: 23,
  next: 28,
  skip: 41,
  skipThis: 28,
  showPlan: 28,
  skipToPlan: 28,
  notNow: 10,
  showMe: 38,
  everyRoom: 42,
} as const

export const PLAN_SCREENS = /* @__PURE__ */ defineCopy(
  'i18n:plan-screens',
  EN,
  {},
  { budgets: BUDGETS },
)
