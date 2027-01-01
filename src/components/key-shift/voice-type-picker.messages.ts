// ============================================================
// "Which is your voice?" on the website, the messages
// ============================================================
//
// TRANSLATOR NOTE. In the Karaoke room a button, "Find my key", moves a song to
// where it suits the singer's voice. It asks which of the six voices is
// theirs. What the question says on the website and in the phone app alike is
// in key-shift.messages.ts; these two lines are the website's alone, which
// has a page that measures a voice. The page is called Voice Mirror and keeps
// that name.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Under the question. "Find my key" is the button: say it as `findMyKey` in
  // key-shift.messages.ts.
  hint: 'Find my key moves the song into your range. Pick the voice closest to yours, or measure your range with Voice Mirror.',
  // A button at the foot, which opens Voice Mirror in a new tab. "Cancel" is
  // beside it.
  measure: 'Measure my range',
} as const

export type VoiceTypePickerMessages = typeof EN

/**
 * `measure` shares a line with "Cancel" at 390 px wide, 174 px of Inter 400 at
 * 13.6 px (7 px a letter). Longer, it stands on a line of its own.
 */
const BUDGETS = {
  measure: 25,
} as const

export const VOICE_TYPE_PICKER = /* @__PURE__ */ defineCopy(
  'i18n:voice-type-picker',
  EN,
  {},
  { budgets: BUDGETS },
)
