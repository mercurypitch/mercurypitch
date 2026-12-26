// ============================================================
// Lip roll, in French (fr-FR): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMessages } from './lip-roll.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll.fr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Commencer\u00a0: fais vibrer tes lèvres au fil des vagues',

  // ── During a run ──
  chip: plural({
    one: 'Vague {index} sur\u00a0{n}',
    many: 'Vague {index} sur\u00a0{n}',
    other: 'Vague {index} sur\u00a0{n}',
  }),

  // ── The result ──
  // It goes on from the share over it: "88 %", "des vagues illuminées".
  lit: 'des vagues illuminées',
  noBreaks: 'Aucune coupure',
  breaks: plural({
    one: '{n}\u00a0coupure',
    many: '{n}\u00a0de coupures',
    other: '{n}\u00a0coupures',
  }),
  breaksNear: plural({
    one: '{n}\u00a0coupure vers\u00a0{note}',
    many: '{n}\u00a0de coupures vers\u00a0{note}',
    other: '{n}\u00a0coupures vers\u00a0{note}',
  }),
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
  litSaid: '{pct}\u00a0% des vagues illuminées',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Vagues lentes, avec beaucoup de marge autour des pointillés. Tu entends la note suivante à chaque\u00a0respiration.',
  levelSinger:
    'Vagues à vitesse moyenne, plus près des pointillés. Tu entends encore la note suivante à chaque\u00a0respiration.',
  levelProfessional:
    'Vagues rapides, tout près des pointillés, et aucune note dans les respirations. Chaque vague doit atteindre son sommet avec\u00a0justesse.',
} satisfies Translation<LipRollMessages>)
