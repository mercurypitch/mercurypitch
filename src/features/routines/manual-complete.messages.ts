// ============================================================
// Ticking a drill of the routine by hand, the messages
// ============================================================
//
// TRANSLATOR NOTE. A question, before a singer ticks off a drill of their
// daily routine without having sung it there. It stands in a small window
// over Home or over the panel at the side, with two buttons under it: one
// says yes ("Mark done"), and the other leaves everything as it was. The
// singer may well have a good reason, so it does not scold.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  title: 'Mark it done without singing?',
  // `{drill}` is the drill's name, `exercise` in segment-labels.messages.ts.
  // A streak is days in a row with practice.
  message:
    '{drill} records its own score when you finish it, and that score feeds your streak, your calendar and your badges. Ticking it by hand marks the segment complete but records no practice. Do that only if you sang it away from the app, or it failed to save.',
  // In its place where no drill is known. No screen draws it today.
  thisDrill: 'this drill',
  // The button that says yes.
  yes: 'Mark done',
} as const

export type ManualCompleteMessages = typeof EN

/**
 * `yes` stands where `delete` in confirm-dialog.messages.ts does, beside
 * `cancel` from there, and has its room. The rest wraps.
 */
const BUDGETS = {
  yes: 20,
} as const

export const MANUAL_COMPLETE = /* @__PURE__ */ defineCopy(
  'i18n:manual-complete',
  EN,
  {},
  { budgets: BUDGETS },
)
