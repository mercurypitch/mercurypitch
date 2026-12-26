// ============================================================
// The drum lanes' words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A lane is `la riga`. Its three names are the ones it has room for; in a
// sentence they are `charleston, rullante e cassa`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitLanesMessages } from './lit-lanes.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-lanes.it', {
  // ── Drawn ──
  lane: select({ hat: 'Hi-\u2060hat', snare: 'Snare', kick: 'Kick' }),
  barsOfGroups: 'due battute di {groups}',
  barsOfBeats: plural({
    one: 'due battute di {n}\u00a0battito',
    many: 'due battute di {n}\u00a0di battiti',
    other: 'due battute di {n}\u00a0battiti',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'La batteria su tre righe: charleston, rullante e cassa',
  playing: 'La batteria su tre righe: senti le due battute',
  told: 'La batteria su tre righe: {metre}, {bars}',
} satisfies Translation<LitLanesMessages>)
