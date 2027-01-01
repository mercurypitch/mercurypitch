// ============================================================
// The bar that shows what the microphone hears, the messages
// ============================================================
//
// TRANSLATOR NOTE. Wherever the website listens to a singer it can show a small
// bar that fills as they get louder: in Settings, in the panel at the side of
// a page, and over a challenge. These are the words around it.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Over the bar. "We" are the makers of the website, and "hearing" is what
  // the microphone brings them.
  hearing: "What we're hearing",
  // What the bar is, to a screen reader, which says a number after it. Voice
  // Mirror's bar and the one on the page Glass have the same name in five
  // languages (`level` in take-cues.messages.ts): the same here.
  level: 'Microphone input level',
  // Under it, with a small warning sign, after six seconds without a sound.
  // "Muted at the system level" is switched off in the computer's own sound
  // settings.
  silent:
    "No sound is reaching us. Check that the right input is selected and that it isn't muted at the system level.",
} as const

export type MicLevelMeterMessages = typeof EN

export const MIC_LEVEL_METER = /* @__PURE__ */ defineCopy(
  'i18n:mic-level-meter',
  EN,
)
