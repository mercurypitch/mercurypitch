// ============================================================
// The voice twin's reveal, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A voice type after `note` takes `de`, and alto
// its apostrophe.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { TwinRevealMessages } from './twin-reveal.messages'

export const MESSAGES = registerCatalog('i18n:twin-reveal.fr', {
  twinTitle: 'Ta voix jumelle',
  lowest: 'la plus grave',
  highest: 'la plus aiguë',
  inCommon: '{notes} en commun',
  bassNotes: plural({
    one: '{n}\u00a0note de basse',
    many: '{n}\u00a0de notes de basse',
    other: '{n}\u00a0notes de basse',
  }),
  baritoneNotes: plural({
    one: '{n}\u00a0note de baryton',
    many: '{n}\u00a0de notes de baryton',
    other: '{n}\u00a0notes de baryton',
  }),
  tenorNotes: plural({
    one: '{n}\u00a0note de ténor',
    many: '{n}\u00a0de notes de ténor',
    other: '{n}\u00a0notes de ténor',
  }),
  altoNotes: plural({
    one: '{n}\u00a0note d’alto',
    many: '{n}\u00a0de notes d’alto',
    other: '{n}\u00a0notes d’alto',
  }),
  mezzoNotes: plural({
    one: '{n}\u00a0note de mezzo-soprano',
    many: '{n}\u00a0de notes de mezzo-soprano',
    other: '{n}\u00a0notes de mezzo-soprano',
  }),
  sopranoNotes: plural({
    one: '{n}\u00a0note de soprano',
    many: '{n}\u00a0de notes de soprano',
    other: '{n}\u00a0notes de soprano',
  }),
  span: select({
    under: 'Moins d’une octave',
    one: 'Une octave',
    overOne: 'Plus d’une octave',
    nearTwo: 'Presque deux octaves',
    two: 'Deux octaves',
    overTwo: 'Plus de deux octaves',
    three: 'Trois octaves',
    overThree: 'Plus de trois octaves',
  }),
  spanInLine: select({
    under: 'moins d’une octave',
    one: 'une octave',
    overOne: 'plus d’une octave',
    nearTwo: 'presque deux octaves',
    two: 'deux octaves',
    overTwo: 'plus de deux octaves',
    three: 'trois octaves',
    overThree: 'plus de trois octaves',
  }),
  share: 'Tu partages {notes} avec {twin}',
  rangeLine: 'De {low} à {high} · {span}',
  keepButton: 'Garder mon empreinte vocale',
  goOn: 'Continuer',
  shareButton: 'Partager',
  playAgain: 'Revoir la carte',
} satisfies Translation<TwinRevealMessages>)
