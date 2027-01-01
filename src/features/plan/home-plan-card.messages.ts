// ============================================================
// The plan's card on the website's Home, the messages
// ============================================================
//
// TRANSLATOR NOTE. Merc asks a new visitor four short questions, each
// answered with one tap, and makes a plan from the answers: up to three rooms
// to go to, and what to do in each. For a week Home then shows the plan on a
// card. A visitor who left the questions out sees the same card with an offer
// to answer them now.
//
// The card has a title, an X beside it, and either a row for each stop of the
// plan or a line from Merc and a button. Those are the plan's own words: a row
// has the card's from plan-cards.messages.ts, Merc says the line he opens the
// questions with (`askFirst` in plan-answers.messages.ts), and the way back to
// the questions is `changeAnswers` in plan-elsewhere.messages.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The title over the rows, and over the offer.
  title: 'Your plan',
  offerTitle: 'Your plan, in four taps',
  // The X, by its tip and its name to a screen reader: it takes the card off
  // Home. Settings can bring it back.
  hide: 'Hide your plan',
  // A tick at the end of a row, by its name to a screen reader: the singer
  // has been there and sung.
  done: 'Done',
  // The offer's button: the first of the four questions opens.
  start: 'Start',
} as const

export type HomePlanCardMessages = typeof EN

export const HOME_PLAN_CARD = /* @__PURE__ */ defineCopy(
  'i18n:home-plan-card',
  EN,
  {},
)
