// ============================================================
// The control bar, in French (fr-FR): its loop buttons, its grip and steppers
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ControlBarMessages } from './control-bar.messages'

export const MESSAGES = registerCatalog('i18n:control-bar.fr', {
  // ── The loop buttons ──
  setLoopStart: 'Placer le début de la boucle (A)',
  setLoopEnd: 'Placer la fin de la boucle (B)',
  disableLoop: 'Désactiver la boucle',
  enableLoop: 'Activer la boucle',
  clearLoop: 'Effacer les points A et B',

  // ── The bar's grip, and its hide and show buttons ──
  moveBar: 'Déplacer la barre de commandes',
  moveBarHow:
    'Fais glisser pour la déplacer · appuie pour la mettre en haut ou en bas',
  hideControls: 'Masquer les commandes',
  showControls: 'Afficher les commandes',

  // ── A number's up and down buttons ──
  increase: 'Augmenter',
  decrease: 'Diminuer',
} satisfies Translation<ControlBarMessages>)
