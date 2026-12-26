// ============================================================
// Room noise, in French (fr-FR): how much of the room the app ignores
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// room here is `un endroit`: `une salle` is one of the app's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomNoiseMessages } from './room-noise.messages'

export const MESSAGES = registerCatalog('i18n:room-noise.fr', {
  caption: 'La part du bruit ambiant à ignorer.',
  group: 'Bruit ambiant',
  quietLine:
    'Un endroit silencieux\u00a0: même les notes les plus douces passent',
  homeLine: 'La plupart des endroits',
  noisyLine:
    'Un endroit bruyant\u00a0: l’app ignore davantage de bruit, mais aussi davantage de ta voix',
  setByHand: 'Réglage manuel',
} satisfies Translation<RoomNoiseMessages>)
