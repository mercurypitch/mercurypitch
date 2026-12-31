// ============================================================
// Around a take: get ready, and what to sing, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.9). `Prêt` would be a man. On the way down one word is enough: the
// task's own title, `Redescends vers le grave`, stands over it, and with those
// words the cue runs past its line.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TakeCuesMessages } from './take-cues.messages'

export const MESSAGES = registerCatalog('i18n:take-cues.fr', {
  ready: 'Prépare-toi…',
  yourTurn: select({
    'glide-up': 'À toi. Monte vers l’aigu.',
    'glide-down': 'À toi. Redescends.',
    hold: 'À toi. Tiens la note.',
    match: 'À toi. Reprends la note.',
    free: 'À toi. Chante ce que tu veux.',
  }),
  demoListen: 'Écoute…',
  listen: 'écoute…',
  level: 'Niveau sonore du micro',
} satisfies Translation<TakeCuesMessages>)
