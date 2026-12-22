// ============================================================
// Home's and Gravity's line about a refused microphone
// ============================================================
//
// TRANSLATOR NOTE. The singer chose to answer by voice, pressed Begin, and
// the phone did not give the app its microphone. This line stands in the
// console at rest, over two links: "Open Settings", which opens the phone's
// settings at this app's page, and "Use Tap instead". Mercury Pitch is the
// app's name, as the phone's settings write it. "Begin" is the pad above it:
// write it as your language's `begin` does (ear-stage.messages.ts).
//
// A module of its own because a build may leave the Ear Lab with Merc out
// (EAR_LAB_WITH_MERC in src/lib/native-build.ts): the line is read only in the
// branch that switch folds, where it is drawn, so the module leaves with it.
// assert-bundle.mjs looks for its words in every build.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  refused:
    'The microphone is off for Mercury Pitch, so nothing started. Turn it on in Settings and press Begin again, or answer by tapping.',
} as const

export type EarMicRefusedMessages = typeof EN

export const EAR_MIC_REFUSED = /* @__PURE__ */ defineCopy(
  'i18n:ear-mic-refused',
  EN,
  { es: () => import('./mic-refused.messages.es') },
)
