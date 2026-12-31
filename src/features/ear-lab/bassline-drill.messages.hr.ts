// ============================================================
// Bassline, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BasslineDrillMessages } from './bassline-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-bassline-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · pomaci temeljnog\u00a0tona',
  description:
    'Gitara drži akord tonike, a ispod njega u basu prolaze četiri temeljna tona. Ponovi ih redom na ljestvici, rimskim brojevima: prvi je uvijek I, a dalje prati liniju. Zadnji ton možeš poništiti dok linija nije potpuna; provjerava se cijela. Nakon promašaja čuješ je opet, sporije. Tako sluša onaj tko svira bas: ne akorde, nego tlo pod\u00a0njima.',

  // ── Before a run ──
  prompt: 'Četiri temeljna tona u basu, ispod akorda tonike. Ponovi ih redom.',

  // ── The answer is due ──
  question: 'Ponovi temeljne tonove na ljestvici, redom.',
  ladder: plural({
    one: 'Ponovi {n}\u00a0temeljni ton',
    few: 'Ponovi {n}\u00a0temeljna tona',
    other: 'Ponovi {n}\u00a0temeljnih tonova',
  }),
} satisfies Translation<BasslineDrillMessages>)
