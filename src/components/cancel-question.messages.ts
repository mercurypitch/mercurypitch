// ============================================================
// The question before a song in work is ended
// ============================================================

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  title: 'Stop this song?',
  // Minutes of work on the visitor's own device.
  losesMinutes: plural({
    one: '{n} minute of work would be lost.',
    other: '{n} minutes of work would be lost.',
  }),
  // A song that our servers have begun: they keep its credit.
  losesCredit: 'The credit for this song would be lost.',
  stop: 'Stop',
  keepGoing: 'Keep going',
} as const

export type CancelQuestionMessages = typeof EN

export const CANCEL_QUESTION = /* @__PURE__ */ defineCopy(
  'i18n:cancel-question',
  EN,
  {
    es: () => import('./cancel-question.messages.es'),
    de: () => import('./cancel-question.messages.de'),
    fr: () => import('./cancel-question.messages.fr'),
    it: () => import('./cancel-question.messages.it'),
    hr: () => import('./cancel-question.messages.hr'),
  },
)
