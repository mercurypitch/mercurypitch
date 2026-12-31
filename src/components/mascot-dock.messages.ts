// ============================================================
// Merc in a corner of the stage, the messages
// ============================================================
//
// TRANSLATOR NOTE. Merc, the app's small round character, sits in a corner of
// the page while somebody sings, and can be dragged to another one. Merc is
// a name.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // What a screen reader says of it, after the name and a dash.
  move: 'drag to reposition, or press Enter to move to the next corner',
  // Its tip.
  drag: 'Drag Merc anywhere',
} as const

export type MascotDockMessages = typeof EN

export const MASCOT_DOCK = /* @__PURE__ */ defineCopy('i18n:mascot-dock', EN)
