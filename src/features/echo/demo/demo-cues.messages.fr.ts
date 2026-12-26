// ============================================================
// Echo's demo, in French (fr-FR): its tips
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:echo-demo.fr', {
  call: 'Je chante d’abord la phrase. Chaque anneau est une\u00a0note.',
  early: 'Trop tôt. Attends ma dernière\u00a0note.',
  flat: 'Trop basse\u00a0: son étoile reste éteinte. Chante-la un peu plus\u00a0haut.',
  lands: 'Sur la note\u00a0: son étoile\u00a0s’allume.',
  joins: 'Toutes les notes sont justes. La phrase rejoint le\u00a0ciel.',
  score: 'Chaque note juste\u00a0compte.',
} satisfies Translation<EchoDemoMessages>)
