// ============================================================
// A run's staircase, drawn, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitStaircaseMessages } from './lit-staircase.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-staircase.hr', {
  // ── One run's ──
  oneRun: 'Stepenice: {answers}, {turns}, {misses}',
  answers: plural({
    one: '{n}\u00a0odgovor',
    few: '{n}\u00a0odgovora',
    other: '{n}\u00a0odgovora',
  }),
  misses: plural({
    one: '{n}\u00a0promašaj',
    few: '{n}\u00a0promašaja',
    other: '{n}\u00a0promašaja',
  }),

  // ── A calibration's ──
  threeTracks: 'Tri mjerenja: {readings}',
} satisfies Translation<LitStaircaseMessages>)
