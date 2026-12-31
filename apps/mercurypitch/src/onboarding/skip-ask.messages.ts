// ============================================================
// The onboarding's skip question, the messages
// ============================================================
//
// TRANSLATOR NOTE. Asked when a new singer taps Skip on the first note, or
// goes Back, before their range is measured. The question and its two
// answers are the web intro's own ("Skip your voiceprint?", "Keep going",
// "Yes, skip"), so a singer meets the same words in the app and on the web:
// translate them the same way in both. "Keep going" means stay and carry on
// with the onboarding; "Yes, skip" leaves it.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  title: 'Skip your voiceprint?',
  // What staying gets, on this device.
  body: 'About 20 seconds of singing gets you your range, your voiceprint and your voice twin.',
  keep: 'Keep going',
  skip: 'Yes, skip',
} as const

export type SkipAskMessages = typeof EN

export const SKIP_ASK = /* @__PURE__ */ defineCopy(
  'i18n:onboarding-skip-ask',
  EN,
  {
    es: () => import('./skip-ask.messages.es'),
    de: () => import('./skip-ask.messages.de'),
    fr: () => import('./skip-ask.messages.fr'),
    it: () => import('./skip-ask.messages.it'),
    hr: () => import('./skip-ask.messages.hr'),
  },
)
