// ============================================================
// The lit chain's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A bead of light is a `perle`, and the ladder it drops onto the `gamme`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitChainMessages } from './lit-chain.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-chain.fr', {
  hidden: plural({
    one: 'Une chaîne de {n} perle, à une hauteur encore cachée',
    many: 'Une chaîne de {n} de perles, à des hauteurs encore cachées',
    other: 'Une chaîne de {n} perles, à des hauteurs encore cachées',
  }),
  sounding: plural({
    one: 'Une chaîne de {n} perle\u00a0: tu entends la note {note}',
    many: 'Une chaîne de {n} de perles\u00a0: tu entends la note {note}',
    other: 'Une chaîne de {n} perles\u00a0: tu entends la note {note}',
  }),
  allMatched: plural({
    one: 'Une chaîne de {n} perle sur la gamme, juste',
    many: 'Une chaîne de {n} de perles sur la gamme, toutes justes',
    other: 'Une chaîne de {n} perles sur la gamme, toutes justes',
  }),
  someOff: plural({
    one: 'Une chaîne de {n} perle sur la gamme, {missed} à côté',
    many: 'Une chaîne de {n} de perles sur la gamme, {missed} à côté',
    other: 'Une chaîne de {n} perles sur la gamme, {missed} à côté',
  }),

  // The chord sounds as long as the line does: it is higher than the bass,
  // so it cannot be `sous la ligne de basse`.
  heldUnder: 'L’accord I, tenu pendant la ligne de basse',

  firstSlip: 'ça coince à la note {note}',
} satisfies Translation<LitChainMessages>)
