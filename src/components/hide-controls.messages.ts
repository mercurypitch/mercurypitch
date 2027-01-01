// ============================================================
// The switch for controls that hide, the messages
// ============================================================
//
// TRANSLATOR NOTE. While a song plays in Karaoke Night, its controls leave
// the screen and the words stay. This is the switch for it, in two places:
// Preferences, under a heading of its own, and the stage's More drawer.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The heading over the switch in Preferences.
  singing: 'Singing',
  // The switch, on from the start.
  hideControls: 'Hide controls while singing',
} as const

export type HideControlsMessages = typeof EN

/** The app's settings draw the same switch in 34 characters
    (settings.messages.ts), and the drawer's row is no narrower. */
const BUDGETS = { hideControls: 34 } as const

export const HIDE_CONTROLS = /* @__PURE__ */ defineCopy(
  'i18n:hide-controls',
  EN,
  {
    es: () => import('./hide-controls.messages.es'),
    de: () => import('./hide-controls.messages.de'),
    fr: () => import('./hide-controls.messages.fr'),
    it: () => import('./hide-controls.messages.it'),
    hr: () => import('./hide-controls.messages.hr'),
  },
  { budgets: BUDGETS },
)
