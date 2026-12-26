// ============================================================
// The naming drills' shell, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A rating's name leaves `l’exercice` out: Home hands over its faculty's name
// here (`Fonction`), which is no drill's.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { IdentificationDrillMessages } from './identification-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-identification-drill.fr', {
  // ── The verdict, said over the stage ──
  right: 'Oui. {answer}.',
  wrong: 'C’était {answer}. Réécoute.',
  answered: select({
    named: 'Ta réponse\u00a0: {pick}',
    tapped: 'Ta réponse\u00a0: {pick}',
    sang: 'Ta réponse\u00a0: {pick}',
  }),

  // ── The Begin pad, at rest ──
  rounds: plural({
    one: '{n} question',
    many: '{n} de questions',
    other: '{n} questions',
  }),
  roundsAsking: plural({
    one: '{n} question · {asks}',
    many: '{n} questions · {asks}',
    other: '{n} questions · {asks}',
  }),

  // ── The plate after a run ──
  ratingSource: 'Cote de «\u00a0{drill}\u00a0»',
  ratingSourceSet: 'Cote de «\u00a0{drill}\u00a0» sur cette sélection',
  missed: '{answer} (ta réponse\u00a0: {pick})',
} satisfies Translation<IdentificationDrillMessages>)
