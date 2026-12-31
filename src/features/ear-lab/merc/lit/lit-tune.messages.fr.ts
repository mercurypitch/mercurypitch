// ============================================================
// The lit tune's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTuneMessages } from './lit-tune.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-tune.fr', {
  // ── The drawing's name, to a screen reader ──
  atRest: plural({
    one: 'Une mélodie de {n}\u00a0note sur deux lignes, une par écoute',
    many: 'Une mélodie de {n}\u00a0de\u00a0notes sur deux lignes, une par écoute',
    other: 'Une mélodie de {n}\u00a0notes sur deux lignes, une par écoute',
  }),
  soundingFirst: plural({
    one: 'Une mélodie de {n}\u00a0note, première fois\u00a0: tu entends la note {note}',
    many: 'Une mélodie de {n}\u00a0de\u00a0notes, première fois\u00a0: tu entends la note {note}',
    other:
      'Une mélodie de {n}\u00a0notes, première fois\u00a0: tu entends la note {note}',
  }),
  soundingSecond: plural({
    one: 'Une mélodie de {n}\u00a0note, seconde fois\u00a0: tu entends la note {note}',
    many: 'Une mélodie de {n}\u00a0de\u00a0notes, seconde fois\u00a0: tu entends la note {note}',
    other:
      'Une mélodie de {n}\u00a0notes, seconde fois\u00a0: tu entends la note {note}',
  }),
  movedUp: plural({
    one: 'La mélodie de {n}\u00a0note\u00a0: la note {note} est montée',
    many: 'La mélodie de {n}\u00a0de\u00a0notes\u00a0: la note {note} est montée',
    other: 'La mélodie de {n}\u00a0notes\u00a0: la note {note} est montée',
  }),
  movedDown: plural({
    one: 'La mélodie de {n}\u00a0note\u00a0: la note {note} est descendue',
    many: 'La mélodie de {n}\u00a0de\u00a0notes\u00a0: la note {note} est descendue',
    other: 'La mélodie de {n}\u00a0notes\u00a0: la note {note} est descendue',
  }),

  // ── Drawn ──
  playing: select({ first: 'Première fois', second: 'Seconde fois' }),
  moved: select({ up: 'plus haut', down: 'plus bas' }),
} satisfies Translation<LitTuneMessages>)
