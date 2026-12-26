// ============================================================
// The loop rails, in French (fr-FR): a song's timeline and its A-B loop
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LoopRailMessages } from './loop-rail.messages'

export const MESSAGES = registerCatalog('i18n:loop-rail.fr', {
  // ── The loop's two markers ──
  loopStart: 'Marque de début de la boucle',
  loopEnd: 'Marque de fin de la boucle',
  markerValue: plural({
    one: '{n}\u00a0temps',
    many: '{n} de temps',
    other: '{n}\u00a0temps',
  }),
  dragStart: 'Fais glisser pour déplacer le début de la boucle (A)',
  dragEnd: 'Fais glisser pour déplacer la fin de la boucle (B)',

  // ── The timeline ──
  seek: 'Aller à un endroit du morceau',
  position: 'Position dans le morceau',

  // ── The close-up of the loop ──
  lens: 'Gros plan sur la boucle A B',
  lensLabel: 'Gros plan A-B',
  focus: 'Ouvrir le gros plan sur la boucle A B',
  focusTitle: 'Gros plan sur A-B',
  unfocus: 'Fermer le gros plan sur la boucle',
  // The button shows the whole song again: no sheet music.
  unfocusTitle: 'Morceau entier',
} satisfies Translation<LoopRailMessages>)
