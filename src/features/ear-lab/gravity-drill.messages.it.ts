// ============================================================
// Gravity, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GravityDrillMessages } from './gravity-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-gravity-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · scala cromatica',
  description:
    'Una cadenza stabilisce la tonalità, poi senti una nota (una qualsiasi delle dodici, non solo quelle della scala). Nominala: le sette della scala con il loro numero, le altre con un bemolle o un diesis (♭2, ♭3, ♯4, ♭6, ♭7). Con i tasti, le risposte valgono per la valutazione in “Gravità”, e tirando a caso se ne indovina una su dodici; al microfono hanno una valutazione a parte e non cambiano mai la difficoltà delle\u00a0domande.',

  // ── Before a run ──
  prompt: 'Una cadenza, poi una nota (una qualsiasi delle dodici). Quale?',
  promptOf: 'Una cadenza, poi una nota ({list}). Quale?',

  // ── The answer is due ──
  question: 'Quale delle dodici era?',
  questionOf: select({
    '2': 'Quale delle due era?',
    '3': 'Quale delle tre era?',
    '4': 'Quale delle quattro era?',
    '5': 'Quale delle cinque era?',
    '6': 'Quale delle sei era?',
    '7': 'Quale delle sette era?',
    '8': 'Quale delle otto era?',
    '9': 'Quale delle nove era?',
    '10': 'Quale delle dieci era?',
    '11': 'Quale delle undici era?',
  }),
  questionOfMany: plural({
    one: 'Quale delle {n} era?',
    many: 'Quale delle {n} era?',
    other: 'Quale delle {n} era?',
  }),
} satisfies Translation<GravityDrillMessages>)
