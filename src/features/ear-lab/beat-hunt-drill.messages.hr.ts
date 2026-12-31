// ============================================================
// Beat Hunt, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The verdict is said in the present, as the question is, and `{rate}`
// follows its verb: `Prvi par treperi 5,6 puta u sekundi`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { BeatHuntDrillMessages } from './beat-hunt-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-hunt-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · treperenje',
  description:
    'Dva para tonova. Jedan zvuči čisto; u drugom je jedan ton pomaknut za nekoliko centi, pa par treperi: zvuk polako jača pa slabi, jer se dva vala čas poklapaju, čas razilaze. Nađi par koji treperi. Razlika se smanjuje do najfinijeg treperenja koje tvoj sluh još hvata. To je tvoje očitanje, u\u00a0centima.',

  // ── Before the first question ──
  prompt: 'Dva para tonova. Koji par treperi?',

  // ── The answer is due ──
  question: 'Koji par treperi: prvi ili drugi?',
  padsName: 'Koji par treperi?',
  pad: select({ first: 'Prvi', second: 'Drugi' }),

  // ── The staircase's level ──
  caption: 'Razlika',

  // ── The verdict, said over the stage ──
  right: select({
    first: 'Točno. Prvi par treperi {rate}, uz razliku od\u00a0{detune}.',
    second: 'Točno. Drugi par treperi {rate}, uz razliku od\u00a0{detune}.',
  }),
  wrong: select({
    first: 'Prvi par treperi {rate}, uz razliku od\u00a0{detune}.',
    second: 'Drugi par treperi {rate}, uz razliku od\u00a0{detune}.',
  }),
  widens: 'Razlika raste.',
} satisfies Translation<BeatHuntDrillMessages>)
