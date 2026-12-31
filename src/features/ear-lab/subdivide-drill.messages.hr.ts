// ============================================================
// Subdivide, what is the meter, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SubdivideDrillMessages } from './subdivide-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-subdivide-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · mjera',
  description:
    'Bubnjevi sviraju dva takta, s bas-\u2060bubnjem na prvu dobu, u mjeri 3/4, 4/4, 5/4, 6/8 ili 7/8. Odaberi mjeru na jednoj od četiri tipke; ostale tri biraju se iznova za svako pitanje. Broji od bas-\u2060bubnja i osjeti gdje se vraća. Mjera 6/8 njiše se u dvije trojke, 7/8 šepa, a 5/4 se naginje. Nakon promašaja taktove čuješ opet,\u00a0sporije.',

  // ── Before the first question ──
  prompt: 'Dva takta na bubnjevima. Koja je to mjera?',

  // ── The answer is due ──
  question: 'Koja je to mjera?',
} satisfies Translation<SubdivideDrillMessages>)
