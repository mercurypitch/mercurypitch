// ============================================================
// The glass orb of Home, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LitProbeMessages } from './lit-probe.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-probe.hr', {
  // ── The instrument's name, to a screen reader ──
  atRest: 'Staklena kugla iznad ljestvice',
  cadence: 'Staklena kugla: čuješ kadencu, akord {chord}\u00a0od\u00a04',
  ringing: 'Staklena kugla: čuješ ton',
  told: 'Staklena kugla iznad ljestvice: {degree}',

  // ── Drawn, under the foot of the column ──
  home: 'dom',
} satisfies Translation<LitProbeMessages>)
