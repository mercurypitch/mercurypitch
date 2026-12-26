// ============================================================
// Ng slides, in French (fr-FR): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMessages } from './ng-slides.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides.fr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Commencer\u00a0: fredonne les sirènes le long du pont',

  // ── During a run ──
  chip: plural({
    one: 'Sirène {index} sur\u00a0{n}',
    many: 'Sirène {index} sur\u00a0{n}',
    other: 'Sirène {index} sur\u00a0{n}',
  }),

  // ── The result ──
  // It goes on from the share over it: "84 %", "du pont illuminé".
  lit: 'du pont illuminé',
  noJumps: 'Aucun saut',
  jumps: plural({
    one: '{n}\u00a0saut',
    many: '{n}\u00a0de sauts',
    other: '{n}\u00a0sauts',
  }),
  jumpsNear: plural({
    one: '{n}\u00a0saut vers\u00a0{note}',
    many: '{n}\u00a0de sauts vers\u00a0{note}',
    other: '{n}\u00a0sauts vers\u00a0{note}',
  }),
  topsOf: plural({
    one: 'Sommets\u00a0: {tops} sur\u00a0{n}',
    many: 'Sommets\u00a0: {tops} sur\u00a0{n}',
    other: 'Sommets\u00a0: {tops} sur\u00a0{n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  litSaid: '{pct}\u00a0% du pont illuminé',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Sirènes lentes, avec beaucoup de marge autour de la ligne. Tu entends la note suivante à chaque\u00a0respiration.',
  levelSinger:
    'Sirènes à vitesse moyenne, plus près de la ligne. Tu entends encore la note suivante à chaque\u00a0respiration.',
  levelProfessional:
    'Sirènes rapides, tout près de la ligne, et aucune note dans les respirations. Chaque sommet doit être\u00a0juste.',
} satisfies Translation<NgSlidesMessages>)
