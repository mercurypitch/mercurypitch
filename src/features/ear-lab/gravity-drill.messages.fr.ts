// ============================================================
// Gravity's own words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GravityDrillMessages } from './gravity-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-gravity-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · gamme chromatique',
  description:
    'Une cadence installe la tonalité, puis tu entends une note (n’importe laquelle des douze, pas seulement celles de la gamme). Dis laquelle\u00a0: les sept de la gamme par leur numéro, les autres selon la note vers laquelle elles tendent (♭2, ♭3, ♯4, ♭6, ♭7). Sur les touches, tes réponses comptent pour la cote de «\u00a0Gravité\u00a0», et le hasard y tombe juste une fois sur douze\u00a0; au micro, elles ont une cote à part et ne changent jamais la difficulté des questions.',

  // ── Before a run ──
  prompt: 'Une cadence, puis une note (parmi les douze). Laquelle\u00a0?',
  promptOf: 'Une cadence, puis une note ({list}). Laquelle\u00a0?',

  // ── The answer is due ──
  question: 'C’était laquelle des\u00a0douze\u00a0?',
  questionOf: select({
    '2': 'C’était laquelle des\u00a0deux\u00a0?',
    '3': 'C’était laquelle des\u00a0trois\u00a0?',
    '4': 'C’était laquelle des\u00a0quatre\u00a0?',
    '5': 'C’était laquelle des\u00a0cinq\u00a0?',
    '6': 'C’était laquelle des\u00a0six\u00a0?',
    '7': 'C’était laquelle des\u00a0sept\u00a0?',
    '8': 'C’était laquelle des\u00a0huit\u00a0?',
    '9': 'C’était laquelle des\u00a0neuf\u00a0?',
    '10': 'C’était laquelle des\u00a0dix\u00a0?',
    '11': 'C’était laquelle des\u00a0onze\u00a0?',
  }),
  questionOfMany: plural({
    one: 'C’était laquelle des\u00a0{n}\u00a0?',
    many: 'C’était laquelle des\u00a0{n}\u00a0?',
    other: 'C’était laquelle des\u00a0{n}\u00a0?',
  }),
} satisfies Translation<GravityDrillMessages>)
