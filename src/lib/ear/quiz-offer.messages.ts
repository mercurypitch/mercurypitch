// ============================================================
// The Ear Quiz's offer in the app, the messages: the Ear Lab's row, the
// plan's card and its line, and the one after an ear exercise
// ============================================================
//
// TRANSLATOR NOTE. The Ear Quiz is a listening quiz of about three minutes
// on a page of its own. These few words lead to it from inside the app, and
// the quiz opens under the same question, so `ask` is always the quiz's own
// title (`title` in src/features/ear-quiz/ear-quiz.messages.ts). "Ear Quiz" is
// a name: whatever the quiz's page calls itself in a language, it is called
// here.

import { defineCopy } from '@/lib/i18n/copy'

// `\u00a0` is a space that no line breaks at: a number stays with its unit.

const EN = {
  ask: 'How sharp is your ear?',
  // Under or over the question: what it is, and how long it takes.
  what: 'Ear Quiz · about 3\u00a0min',
  // The question and the quiz in one line, a link under the plan's cards.
  mention: 'How sharp is your ear? Take the Ear Quiz',
  // The round button's name to a screen reader. Closed, the offer stays away.
  close: 'Close the Ear Quiz offer',
} as const

export type QuizOfferMessages = typeof EN

export const QUIZ_OFFER = /* @__PURE__ */ defineCopy(
  'i18n:ear-quiz-offer',
  EN,
  {
    es: () => import('./quiz-offer.messages.es'),
    de: () => import('./quiz-offer.messages.de'),
    fr: () => import('./quiz-offer.messages.fr'),
    it: () => import('./quiz-offer.messages.it'),
    hr: () => import('./quiz-offer.messages.hr'),
  },
)
