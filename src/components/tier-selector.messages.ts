// ============================================================
// The three accuracy tiers to pick from, the messages
// ============================================================
//
// TRANSLATOR NOTE. Three buttons side by side in Settings, under the heading
// Accuracy Tier (`tier` in settings-practice.messages.ts): how strict the app
// is with a note. Each shows a small drawing, the tier's name (Learning,
// Singer, Professional: src/stores/exercise-level.messages.ts) and how many
// cents off still counts as perfect, and says more in its tip.
//
// A cent is a hundredth of a semitone, never money.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // What the three buttons are together, to a screen reader.
  tiers: 'Accuracy tier',
  // Under each tier's name, small.
  within: select({
    learning: '±15 cents',
    singer: '±8 cents',
    professional: '±1 cent',
  }),
  // The tip of each button.
  tip: select({
    learning: 'Perfect within 15 cents. Great for beginners starting out.',
    singer: 'Perfect within 8 cents. Good for intermediate singers.',
    professional: 'Perfect within 1 cent. Advanced virtuoso level.',
  }),
} as const

export type TierSelectorMessages = typeof EN

/** One of three buttons side by side, 90 px at 390, Inter 500 at 10.4 px (5.6
    px a letter). A longer line wraps, and all three grow taller. */
const BUDGETS = { within: 16 } as const

export const TIER_SELECTOR = /* @__PURE__ */ defineCopy(
  'i18n:tier-selector',
  EN,
  {},
  { budgets: BUDGETS },
)
