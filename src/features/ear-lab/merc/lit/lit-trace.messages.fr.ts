// ============================================================
// The pen's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The second tone is a sound of its own, so it does not `monter`: it was
// `plus aigu`, or `plus grave`, than the first.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitTraceMessages } from './lit-trace.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-trace.fr', {
  // ── Drawn on the sheet, in lower case ──
  firstTone: 'premier son',
  // `À toi` alone would ask for a voice, and the answer is a pad.
  secondTone: 'le second son\u00a0: à toi de dire',
  went: '{way} · {cents}',

  // ── The instrument's name, to a screen reader ──
  atRest: 'Le trait d’un stylo, immobile',
  sounding: select({
    first: 'Le trait d’un stylo\u00a0: le premier son se dessine',
    second: 'Le trait d’un stylo\u00a0: tu entends le second son',
  }),
  waiting: 'Le trait d’un stylo, en attente au second son',
  toldUp: plural({
    one: 'Le trait d’un stylo\u00a0: le second son était plus aigu de {n} cent',
    many: 'Le trait d’un stylo\u00a0: le second son était plus aigu de {n} de cents',
    other:
      'Le trait d’un stylo\u00a0: le second son était plus aigu de {n} cents',
  }),
  toldDown: plural({
    one: 'Le trait d’un stylo\u00a0: le second son était plus grave de {n} cent',
    many: 'Le trait d’un stylo\u00a0: le second son était plus grave de {n} de cents',
    other:
      'Le trait d’un stylo\u00a0: le second son était plus grave de {n} cents',
  }),
  toldSame: 'Le trait d’un stylo\u00a0: le second son était pareil',
  toldWay: select({
    up: 'Le trait d’un stylo\u00a0: le second son était plus aigu',
    down: 'Le trait d’un stylo\u00a0: le second son était plus grave',
  }),
} satisfies Translation<LitTraceMessages>)
