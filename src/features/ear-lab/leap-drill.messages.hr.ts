// ============================================================
// Leap, which interval was that, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Every line that takes an interval has it in the nominative: `To je kvinta.`,
// `zvuči kao kvinta`, `Usporedi: kvinta, pa kvarta`. One form serves all.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapDrillMessages } from './leap-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-leap-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · intervali',
  description:
    'Dva tona, jedan interval. Imenuj ga. To je dodatna vježba, za glazbeni rječnik. „Dom” razvija sluh koji ti pomaže i u pravoj glazbi, a „Skok” daje imena intervalima koje u njoj\u00a0čuješ.',

  // ── Before a run ──
  prompt: 'Dva tona. Imenuj interval između njih.',

  // ── The answer is due ──
  question: 'Koji je to interval?',

  // ── An interval in a sentence ──
  inLine: select({
    'leap:m2': 'mala sekunda',
    'leap:M2': 'velika sekunda',
    'leap:m3': 'mala terca',
    'leap:M3': 'velika terca',
    'leap:P4': 'kvarta',
    'leap:TT': 'tritonus',
    'leap:P5': 'kvinta',
    'leap:m6': 'mala seksta',
    'leap:M6': 'velika seksta',
    'leap:m7': 'mala septima',
    'leap:M7': 'velika septima',
    'leap:P8': 'oktava',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'leap:m2': 'mala sekunda',
    'leap:M2': 'velika sekunda',
    'leap:m3': 'mala terca',
    'leap:M3': 'velika terca',
    'leap:P4': 'kvarta',
    'leap:TT': 'tritonus',
    'leap:P5': 'kvinta',
    'leap:m6': 'mala seksta',
    'leap:M6': 'velika seksta',
    'leap:m7': 'mala septima',
    'leap:M7': 'velika septima',
    'leap:P8': 'oktava',
  }),
  comparePick: select({
    'leap:m2': 'mala sekunda',
    'leap:M2': 'velika sekunda',
    'leap:m3': 'mala terca',
    'leap:M3': 'velika terca',
    'leap:P4': 'kvarta',
    'leap:TT': 'tritonus',
    'leap:P5': 'kvinta',
    'leap:m6': 'mala seksta',
    'leap:M6': 'velika seksta',
    'leap:m7': 'mala septima',
    'leap:M7': 'velika septima',
    'leap:P8': 'oktava',
  }),
  wider: select({
    '1': 'Jedan poluton šire od tvog odgovora.',
    '2': 'Dva polutona šire od tvog odgovora.',
    '3': 'Tri polutona šire od tvog odgovora.',
    '4': 'Četiri polutona šire od tvog odgovora.',
    '5': 'Pet polutonova šire od tvog odgovora.',
    '6': 'Šest polutonova šire od tvog odgovora.',
    '7': 'Sedam polutonova šire od tvog odgovora.',
    '8': 'Osam polutonova šire od tvog odgovora.',
    '9': 'Devet polutonova šire od tvog odgovora.',
    '10': 'Deset polutonova šire od tvog odgovora.',
    '11': 'Jedanaest polutonova šire od tvog odgovora.',
  }),
  narrower: select({
    '1': 'Jedan poluton uže od tvog odgovora.',
    '2': 'Dva polutona uže od tvog odgovora.',
    '3': 'Tri polutona uže od tvog odgovora.',
    '4': 'Četiri polutona uže od tvog odgovora.',
    '5': 'Pet polutonova uže od tvog odgovora.',
    '6': 'Šest polutonova uže od tvog odgovora.',
    '7': 'Sedam polutonova uže od tvog odgovora.',
    '8': 'Osam polutonova uže od tvog odgovora.',
    '9': 'Devet polutonova uže od tvog odgovora.',
    '10': 'Deset polutonova uže od tvog odgovora.',
    '11': 'Jedanaest polutonova uže od tvog odgovora.',
  }),
} satisfies Translation<LeapDrillMessages>)
