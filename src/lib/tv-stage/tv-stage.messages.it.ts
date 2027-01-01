// ============================================================
// The TV's karaoke stage, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Tutto pronto`, not `Pronto a cantare`, which speaks to a man.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvStageMessages } from './tv-stage.messages'

export const MESSAGES = registerCatalog('i18n:tv-stage.it', {
  paused: 'In pausa',
  ready: 'Tutto pronto',
  next: 'Riga successiva',
  press: select({
    phone: 'Avvia la canzone dal tuo telefono',
    iPad: 'Avvia la canzone dal tuo iPad',
    tablet: 'Avvia la canzone dal tuo tablet',
  }),
  choose: select({
    phone: 'Scegli una canzone sul tuo telefono',
    iPad: 'Scegli una canzone sul tuo iPad',
    tablet: 'Scegli una canzone sul tuo tablet',
  }),
  sing: 'Canta per fare punti',
  noVocals:
    'In questa canzone non c’è voce, quindi non ci sono note da seguire.',
} satisfies Translation<TvStageMessages>)
