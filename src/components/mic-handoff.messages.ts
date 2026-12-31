// ============================================================
// The microphone is on in another tab, the messages
// ============================================================
//
// TRANSLATOR NOTE. Somebody turns the microphone on in one tab of the
// website while another tab of it is listening. A small question offers to
// bring the microphone over. "Mic" and "microphone" are the same thing.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The question: its title, and one of two texts. {tab} is the other tab's
  // own title, in bold, as the browser shows it.
  title: 'Your mic is open in another tab',
  heldByTab:
    'The tab {tab} is already listening. Only one tab can use the microphone at a time.',
  held: 'Another Mercury Pitch tab is already listening. Only one tab can use the microphone at a time.',
  // The answer that brings it over. The other says "Cancel".
  useHere: 'Use it here',
  // Afterwards, in the corner of the page: it worked, or the other tab gave
  // no answer.
  moved: 'Microphone moved to this tab. Turn it on to start singing.',
  noAnswer: 'The other tab did not respond. Close it, then try again.',
} as const

export type MicHandoffMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in the web build:
 *
 *   title      301 px of Inter 700 at 16 px (7.88 px a character)
 *   useHere    as `delete` in confirm-dialog.messages.ts, whose place it
 *              takes beside `cancel` from there
 */
const BUDGETS = {
  title: 37,
  useHere: 20,
} as const

export const MIC_HANDOFF = /* @__PURE__ */ defineCopy(
  'i18n:mic-handoff',
  EN,
  {},
  { budgets: BUDGETS },
)

/**
 * The same words in plain English, for the phone app, where the question can
 * come up for a moment after the app was killed with the microphone on. The
 * app is in five languages and these words are not yet, so it says what it
 * said before: read them behind `IS_NATIVE_BUILD ? ... : ...`, and the app's
 * bundle holds no messages without their translations.
 */
export const MIC_HANDOFF_ENGLISH: Readonly<Record<keyof typeof EN, string>> = EN
