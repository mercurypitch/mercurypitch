// ============================================================
// Break glass with your voice, the effects, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.8). The room the voice sounds in is `l’acoustique`: a `salle` is a
// room of the app. The howl of a loudspeaker that runs back into the
// microphone is an `effet Larsen` to whoever works with sound, and to everybody
// else a whistle, `ça siffle`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassEffectsMessages } from './glass-effects.messages'

export const MESSAGES = registerCatalog('i18n:glass-effects.fr', {
  panel: 'Effets sur la voix',
  title: 'Ton acoustique',
  presets: 'Réglages tout prêts',

  // ── To hear the voice while singing ──
  live: select({
    on: 'M’entendre en direct\u00a0: activé',
    off: 'M’entendre en direct\u00a0: désactivé',
  }),
  speakers:
    'Avec un haut-parleur, ça sifflerait. Casque ou écouteurs seulement.',
  headphones: 'Je porte un casque',
  cancel: 'Annuler',
  fedBack:
    'Ça commençait à siffler, alors l’écoute en direct s’est coupée toute seule. Avec un casque ou des écouteurs, ça\u00a0s’arrange.',
} satisfies Translation<GlassEffectsMessages>)
