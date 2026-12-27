// ============================================================
// The share card, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShareCardMessages } from './share-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:progress-card.it',
  {
    // `Un momento` alone asks somebody to wait.
    kicker: 'Un momento di canto',

    // ── The picture in words ──
    figure: '{label}: {value}',
    sharedAs: 'Condivisa da {handle}',
    picture: 'Progressi con Mercury Pitch',

    // ── What goes out beside the picture ──
    shareTitle: 'I miei progressi con Mercury Pitch',
    shareClaim: '{claim} (mercurypitch.com/progress)',
    shareText: 'Un momento della mia pratica (mercurypitch.com/progress)',

    // ── How it ended ──
    ended: select({
      shared: 'Scheda condivisa.',
      downloaded: 'Scheda scaricata.',
      dismissed:
        'Menu di condivisione chiuso. Non è stato condiviso né scaricato\u00a0nulla.',
      failed: 'La scheda non è stata esportata.\u00a0Riprova.',
    }),
  } satisfies Translation<ShareCardMessages>,
  { sameAsEnglish: ['shareClaim'] },
)
