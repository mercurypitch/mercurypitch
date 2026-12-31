// ============================================================
// The Grid, which click was off, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The pads agree with `klik`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GridDrillMessages } from './grid-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-grid-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · milisekunde',
  description:
    'Šest klikova u savršeno jednakim razmacima. Jedan od zadnja četiri dolazi malo prerano ili malo prekasno. Odaberi koji. Odstupanje se smanjuje do najmanjeg koje tvoj sluh još hvata, u milisekundama. Ovdje samo slušaš i ništa ne kuckaš, pa kašnjenje tvog uređaja ne ulazi u taj\u00a0broj.',

  // ── Before the first question ──
  prompt:
    'Šest klikova u jednakim razmacima. Jedan od zadnja četiri dolazi prerano ili prekasno.',

  // ── The answer is due ──
  question: 'Koji je klik bio izvan ritma: treći, četvrti, peti ili šesti?',
  padsName: 'Koji je klik bio izvan ritma?',
  pad: select({
    third: 'Treći',
    fourth: 'Četvrti',
    fifth: 'Peti',
    sixth: 'Šesti',
  }),

  // ── The staircase's level ──
  caption: 'Odstupanje',

  // ── The verdict, said over the stage ──
  right: select({
    'third-early': 'Točno. Treći klik je došao {offset} prerano.',
    'third-late': 'Točno. Treći klik je došao {offset} prekasno.',
    'fourth-early': 'Točno. Četvrti klik je došao {offset} prerano.',
    'fourth-late': 'Točno. Četvrti klik je došao {offset} prekasno.',
    'fifth-early': 'Točno. Peti klik je došao {offset} prerano.',
    'fifth-late': 'Točno. Peti klik je došao {offset} prekasno.',
    'sixth-early': 'Točno. Šesti klik je došao {offset} prerano.',
    'sixth-late': 'Točno. Šesti klik je došao {offset} prekasno.',
  }),
  wrong: select({
    'third-early': 'Treći klik je došao {offset} prerano.',
    'third-late': 'Treći klik je došao {offset} prekasno.',
    'fourth-early': 'Četvrti klik je došao {offset} prerano.',
    'fourth-late': 'Četvrti klik je došao {offset} prekasno.',
    'fifth-early': 'Peti klik je došao {offset} prerano.',
    'fifth-late': 'Peti klik je došao {offset} prekasno.',
    'sixth-early': 'Šesti klik je došao {offset} prerano.',
    'sixth-late': 'Šesti klik je došao {offset} prekasno.',
  }),
  widens: 'Odstupanje raste.',

  // ── Under the pads that begin a run ──
  clickNow: 'Klik: {voice}, glasnoća {volume} (mijenja se u postavkama sobe)',
} satisfies Translation<GridDrillMessages>)
