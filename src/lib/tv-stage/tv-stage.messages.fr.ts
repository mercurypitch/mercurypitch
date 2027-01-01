// ============================================================
// The TV's karaoke stage, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `Tout est prêt`, not `Prêt à chanter`, which speaks to a man.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvStageMessages } from './tv-stage.messages'

export const MESSAGES = registerCatalog('i18n:tv-stage.fr', {
  paused: 'En pause',
  ready: 'Tout est prêt',
  next: 'Ligne suivante',
  press: select({
    phone: 'Lance la chanson sur ton téléphone',
    iPad: 'Lance la chanson sur ton iPad',
    tablet: 'Lance la chanson sur ta tablette',
  }),
  choose: select({
    phone: 'Choisis une chanson sur ton téléphone',
    iPad: 'Choisis une chanson sur ton iPad',
    tablet: 'Choisis une chanson sur ta tablette',
  }),
  sing: 'Chante pour avoir un score',
  noVocals: 'Pas de voix dans cette chanson, donc pas de notes à suivre.',
} satisfies Translation<TvStageMessages>)
