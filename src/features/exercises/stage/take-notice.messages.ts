// ============================================================
// Whether to keep the recording of a run, the messages
// ============================================================
//
// TRANSLATOR NOTE. A drill of the website's Exercises page records the singer
// as they sing, and asks once the run is over whether to keep the recording.
// The question and its answer are a small notice, a hand wide, over the speech
// bubble of Merc, the website's mascot: a title, one line, a button, and a
// small cross whose name a screen reader says.
//
//   take            the recording of one run. It stays on the singer's device
//   Hear Yourself   the website's page that keeps the takes. A tab has its name
//                   (src/lib/tab-names.messages.ts): say the same one

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The question ──
  ask: 'Keep this take?',
  askLine: 'Not saved unless you keep it.',
  keep: 'Keep',
  // The cross: it throws the take away.
  discard: 'Discard take',

  // ── While it is being kept ──
  // The button's word changes with it, and cannot be pressed.
  keeping: 'Keeping your take',
  keepingLine: 'Saving on this device…',
  keepingButton: 'Keeping',

  // ── Kept ──
  // The cross closes the notice, which leaves by itself a moment later.
  kept: 'Take kept',
  keptLine: 'Find it in Hear Yourself, on this device.',
  dismiss: 'Dismiss',

  // ── Not kept ──
  // For want of room, or for another reason. The button tries again.
  full: 'Not enough storage',
  fullLine: 'Free some browser storage, then retry.',
  failed: 'Could not keep it',
  failedLine: 'The temporary copy stays until you retry or leave.',
  retry: 'Retry',
} as const

export type TakeNoticeMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app at 390 px
 * wide. A title of Inter 700 at 13.12 px (7.2 px a letter) stands beside its
 * button, Inter 700 at 13.44 px (7.4), which never wraps: 18 letters and 10.
 * `kept` has no button beside it. A longer title takes a second line, as
 * English has at 320 px, and so does the line under it.
 */
const BUDGETS = {
  ask: 18,
  keep: 10,
  keeping: 18,
  keepingButton: 10,
  kept: 24,
  full: 18,
  failed: 18,
  retry: 10,
} as const

export const TAKE_NOTICE = /* @__PURE__ */ defineCopy(
  'i18n:take-notice',
  EN,
  {},
  { budgets: BUDGETS },
)
