// ============================================================
// The six rods of The Grid, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRodsMessages } from './lit-rods.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rods.hr', {
  // ── Drawn ──
  oneIsOff: 'zadnja četiri: jedan izvan ritma',
  howFar: select({ early: '{offset} prerano', late: '{offset} prekasno' }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Šest štapića na rešetki; jedan od zadnja četiri je izvan ritma',
  told: select({
    'third-early':
      'Šest štapića na rešetki: treći klik je došao {offset} prerano',
    'third-late':
      'Šest štapića na rešetki: treći klik je došao {offset} prekasno',
    'fourth-early':
      'Šest štapića na rešetki: četvrti klik je došao {offset} prerano',
    'fourth-late':
      'Šest štapića na rešetki: četvrti klik je došao {offset} prekasno',
    'fifth-early':
      'Šest štapića na rešetki: peti klik je došao {offset} prerano',
    'fifth-late':
      'Šest štapića na rešetki: peti klik je došao {offset} prekasno',
    'sixth-early':
      'Šest štapića na rešetki: šesti klik je došao {offset} prerano',
    'sixth-late':
      'Šest štapića na rešetki: šesti klik je došao {offset} prekasno',
  }),
} satisfies Translation<LitRodsMessages>)
