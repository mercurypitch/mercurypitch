// ============================================================
// The share card, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShareCardMessages } from './share-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:progress-card.fr',
  {
    kicker: 'Un moment de chant',

    // ── The picture in words ──
    figure: '{label}\u00a0: {value}',
    sharedAs: 'Partagée par {handle}',
    picture: 'Progrès avec Mercury Pitch',

    // ── What goes out beside the picture ──
    shareTitle: 'Mes progrès avec Mercury Pitch',
    shareClaim: '{claim} (mercurypitch.com/progress)',
    shareText: 'Un moment de chant (mercurypitch.com/progress)',

    // ── How it ended ──
    ended: select({
      shared: 'Carte partagée.',
      downloaded: 'Carte téléchargée.',
      dismissed:
        'Menu de partage fermé. Rien n’a été partagé ni\u00a0téléchargé.',
      failed: 'La carte n’a pas pu être exportée. Réessaie.',
    }),
  } satisfies Translation<ShareCardMessages>,
  { sameAsEnglish: ['shareClaim'] },
)
