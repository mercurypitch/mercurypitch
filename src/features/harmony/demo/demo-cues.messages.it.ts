// ============================================================
// The Harmony demo's tooltips, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HarmonyDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:harmony-demo.it', {
  call: 'Prima canto la mia frase: le luci turchesi.',
  yours: 'Poi canta la tua, una terza sopra la mia: le luci dorate.',
  unison:
    'Era la mia nota, non la tua. Ascolta: la mia nota, poi la terza sopra.',
  harmony: 'Una terza sopra fino alla fine: ogni luce dorata si accende.',
} satisfies Translation<HarmonyDemoMessages>)
