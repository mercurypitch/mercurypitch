// ============================================================
// The plan outside its own screens, the messages: in Settings, on Home's
// card, in a notice, after a tour, and before it is skipped
// ============================================================
//
// TRANSLATOR NOTE. Merc, the website's mascot, asks somebody new four short
// questions and makes a plan of the answers: up to three rooms to go to. For
// a week Home shows the plan on a card, which an X takes away. Settings has a
// section for it, under the same title as the card ("Your plan",
// home-plan-card.messages.ts), and so has the Guide, a list of the website's
// tours and lessons (`guide` in src/components/app-sidebar.messages.ts).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The ways back to the questions ──
  // A quiet button under the plan, on Home's card and in Settings: the four
  // questions open again with the answers in them.
  changeAnswers: 'Change my answers',

  // ── In Settings ──
  // Under the title, and the button that opens the plan. Home shows the card
  // for seven days.
  fromAnswers:
    "Merc's plan from your four answers. Home shows it for a week after you answer.",
  seePlan: 'See my plan',
  // A third button, while the card is off Home: it is put back.
  showOnHome: 'Show on Home',
  // The same place before the questions are answered: a line, and the button
  // that opens them.
  noPlanYet: 'Four questions, and Merc picks where you start.',
  answerThem: 'Answer the four questions',

  // ── Notices ──
  // After the X on Home's card, with the button that puts the card back.
  offHome: 'Your plan is off Home. Settings and the Guide still have it.',
  undo: 'Undo',
  // When a card of the plan opened a page that the singer's menu had left
  // out. The menu can hold the pages of one instrument alone: a choice in
  // Settings, under the heading "App Mode" (`appMode` in
  // src/components/settings-panel.messages.ts). Say both as they stand there.
  menuWhole:
    'Your menu shows every room again. You can change it in Settings, App Mode.',

  // ── After a tour ──
  // Merc has shown a page, and a small card offers the plan's next one: its
  // title, and under it the page's name with what to do there (`{title}` is a
  // card's title, from plan-cards.messages.ts). A button goes there.
  next: 'Next on your plan',
  nextStop: '{room}: {title}',

  // ── Before it is skipped ──
  // A box over the questions when somebody leaves them. Its two buttons say
  // "Keep going" and "Yes, skip".
  skipTitle: 'Skip your plan?',
  skipBody:
    'Four quick questions, and Merc lays out where to start, what to learn and what to play.',
} as const

export type PlanElsewhereMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 by
 * 844: every one of 24 texts of its length stands in it, half of them English
 * and half Spanish. The font is Inter.
 *
 *   changeAnswers   one line under the plan: 300 px of 500 at 14 px. On
 *                   Home's card and in Settings it has 313 px of 600 at
 *                   13.6 px, or 43 characters
 *   seePlan, showOnHome, answerThem
 *                   a button on a line of its own there
 *   undo            the button beside the notice, 650 at 11.5 px. With 12
 *                   characters in it the notice still stands on three lines
 */
const BUDGETS = {
  changeAnswers: 41,
  seePlan: 43,
  showOnHome: 43,
  answerThem: 43,
  undo: 12,
} as const

export const PLAN_ELSEWHERE = /* @__PURE__ */ defineCopy(
  'i18n:plan-elsewhere',
  EN,
  {},
  { budgets: BUDGETS },
)
