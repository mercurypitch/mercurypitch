// ============================================================
// The Pull's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A degree is its number alone here, and a sentence that says what it does
// follows a colon: `la primera: 7 tira hacia 8`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { PullDrillMessages } from './pull-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pull-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · tendencia',
  description:
    'Una cadencia fija la tonalidad y suenan dos grados, uno tras otro. ¿Cuál quiere moverse? La sensible es la que más tira, hacia casa; el 4 tira hacia el 3; el 6 y el 2 tiran menos; el 1, el 3 y el 5 reposan. Tras un fallo, la nota que tira suena otra vez y resuelve, para que oigas la atracción.',

  // ── Before a run ──
  prompt: 'Dos grados sobre la tonalidad. ¿Cuál tira con más fuerza?',

  // ── The answer is due ──
  question: '¿Qué nota tira con más fuerza: la primera o la segunda?',

  // ── The two answers ──
  alone: select({ first: 'La primera', second: 'La segunda' }),
  inLine: select({ first: 'la primera', second: 'la segunda' }),
  aloneLeaning: select({
    first: 'La primera: {leaning}',
    second: 'La segunda: {leaning}',
  }),
  inLineLeaning: select({
    first: 'la primera: {leaning}',
    second: 'la segunda: {leaning}',
  }),
} satisfies Translation<PullDrillMessages>)
