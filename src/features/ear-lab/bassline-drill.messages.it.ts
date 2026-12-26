// ============================================================
// Bassline, the drill of the roots under a song, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { BasslineDrillMessages } from './bassline-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-bassline-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · movimento della fondamentale',
  // The bass player is `chi suona il basso`, who may be anybody.
  description:
    'L’accordo di tonica risuona alla chitarra mentre sotto, al basso, passano quattro fondamentali. Ripetile in ordine sulla scala, in numeri romani: la prima è sempre I, le altre seguono la linea. Finché non tocchi l’ultima puoi cancellarne una; la linea viene controllata tutta insieme. Se sbagli, la senti di nuovo, più lenta. Chi suona il basso ascolta così: non gli accordi, ma il pavimento su cui\u00a0poggiano.',

  // ── Before a run ──
  prompt:
    'Quattro fondamentali al basso, sotto un accordo di tonica tenuto. Ripetile in ordine.',

  // ── The answer is due ──
  question: 'Ripeti le fondamentali sulla scala, in ordine.',
  ladder: plural({
    one: 'Ripeti {n}\u00a0fondamentale',
    many: 'Ripeti {n}\u00a0di fondamentali',
    other: 'Ripeti {n}\u00a0fondamentali',
  }),
} satisfies Translation<BasslineDrillMessages>)
