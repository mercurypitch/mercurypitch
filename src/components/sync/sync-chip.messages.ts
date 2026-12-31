// ============================================================
// The sync chip, the messages: a transfer behind a closed dialog
// ============================================================
//
// TRANSLATOR NOTE. While songs go from one of the singer's devices to
// another with the sync dialog closed, a small chip in the corner shows how
// far along the transfer is. Tapping it opens the dialog again. The words
// here are the chip's tooltip; what the chip itself says is in
// sync-summary.messages.ts.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The chip's tooltip, for a pointer that rests on it.
  open: 'Open the sync dialog',
} as const

export type SyncChipMessages = typeof EN

export const SYNC_CHIP = /* @__PURE__ */ defineCopy('i18n:sync-chip', EN, {
  es: () => import('./sync-chip.messages.es'),
  de: () => import('./sync-chip.messages.de'),
  fr: () => import('./sync-chip.messages.fr'),
  it: () => import('./sync-chip.messages.it'),
  hr: () => import('./sync-chip.messages.hr'),
})
