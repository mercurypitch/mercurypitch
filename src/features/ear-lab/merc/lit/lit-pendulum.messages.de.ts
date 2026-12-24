// ============================================================
// The pendulum's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A bead is a `Perle`, as on the chain (lit-chain.messages.de.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPendulumMessages } from './lit-pendulum.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-pendulum.de', {
  // ── Drawn ──
  fiveSteady: 'fünf gleichmäßig',
  thenSix: 'dann noch sechs',
  tempo: 'Tempo',
  went: select({
    steady: 'Blieb stabil',
    faster: '{percent} schneller',
    slower: '{percent} langsamer',
  }),

  // ── The instrument's name, to a screen reader ──
  atRest: 'Ein Pendel über elf Perlen, unbewegt',
  click: 'Ein Pendel über elf Perlen, Klick {click} von 11',
  told: select({
    steady: 'Ein Pendel über elf Perlen: Das Tempo blieb stabil',
    faster:
      'Ein Pendel über elf Perlen: Das Tempo wurde {number} Prozent schneller',
    slower:
      'Ein Pendel über elf Perlen: Das Tempo wurde {number} Prozent langsamer',
  }),
} satisfies Translation<LitPendulumMessages>)
