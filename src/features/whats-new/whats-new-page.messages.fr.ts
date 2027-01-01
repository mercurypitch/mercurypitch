// ============================================================
// The frame of the release page, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The title is `Nouveautés`, which a small line `Nouveau dans la 0.9` over it
// would say twice, so that line gives the version alone.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatsNewPageMessages } from './whats-new-page.messages'

export const MESSAGES = registerCatalog('i18n:whats-new-page.fr', {
  newIn: 'Version {version}',
  title: 'Nouveautés',
  close: 'Fermer les nouveautés',
  tryIt: 'À essayer\u00a0:',
  also: 'Aussi dans cette version',
  start: 'Commencer à chanter',
  footnote:
    '{date} · tu retrouves cette page en haut de l’accueil quand tu\u00a0veux.',
} satisfies Translation<WhatsNewPageMessages>)
