// ============================================================
// The lit tune's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The note that moved is said as it stands after the second playing: `jetzt
// höher`, `jetzt tiefer`, as the quiz's bubble says it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTuneMessages } from './lit-tune.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-tune.de', {
  // ── The drawing's name, to a screen reader ──
  atRest: plural({
    one: 'Eine Melodie aus {n} Ton in zwei Reihen, eine für jedes Mal',
    other: 'Eine Melodie aus {n} Tönen in zwei Reihen, eine für jedes Mal',
  }),
  soundingFirst: plural({
    one: 'Eine Melodie aus {n} Ton, beim ersten Mal: Ton {note} klingt',
    other: 'Eine Melodie aus {n} Tönen, beim ersten Mal: Ton {note} klingt',
  }),
  soundingSecond: plural({
    one: 'Eine Melodie aus {n} Ton, beim zweiten Mal: Ton {note} klingt',
    other: 'Eine Melodie aus {n} Tönen, beim zweiten Mal: Ton {note} klingt',
  }),
  movedUp: plural({
    one: 'Die Melodie aus {n} Ton: Ton {note} ist jetzt höher',
    other: 'Die Melodie aus {n} Tönen: Ton {note} ist jetzt höher',
  }),
  movedDown: plural({
    one: 'Die Melodie aus {n} Ton: Ton {note} ist jetzt tiefer',
    other: 'Die Melodie aus {n} Tönen: Ton {note} ist jetzt tiefer',
  }),

  // ── Drawn ──
  playing: select({ first: 'Erstes Mal', second: 'Zweites Mal' }),
  moved: select({ up: 'jetzt höher', down: 'jetzt tiefer' }),
} satisfies Translation<LitTuneMessages>)
