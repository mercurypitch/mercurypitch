// ============================================================
// The microphone's hint over the notes, the message of its button
// ============================================================
//
// TRANSLATOR NOTE. While a song plays and the microphone is off, a small dark
// pill over the notes says so and how to turn it on (`micOff` and its
// neighbors, src/features/mic-feedback/mic-feedback.messages.ts). Behind that
// sentence, on the same line where there is room, stands one underlined
// button. It puts this hint away for good, on every page.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  dontShowAgain: "Don't show again",
} as const

export type MicInsightHintMessages = typeof EN

export const MIC_INSIGHT_HINT = /* @__PURE__ */ defineCopy(
  'i18n:mic-insight-hint',
  EN,
  {
    es: () => import('./mic-insight-hint.messages.es'),
    de: () => import('./mic-insight-hint.messages.de'),
    fr: () => import('./mic-insight-hint.messages.fr'),
    it: () => import('./mic-insight-hint.messages.it'),
    hr: () => import('./mic-insight-hint.messages.hr'),
  },
)
