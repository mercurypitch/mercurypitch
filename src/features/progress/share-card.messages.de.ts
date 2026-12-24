// ============================================================
// The share card, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// A figure puts its words first, as a caption does before a number:
// "Ergebnis der Challenge: 82 %". `Ein Moment` alone is what one says for
// "just a moment", so the line over the claim says of what.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShareCardMessages } from './share-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:progress-card.de',
  {
    kicker: 'Ein Moment beim Üben',

    // ── The picture in words ──
    figure: '{label}: {value}',
    sharedAs: 'Geteilt als {handle}',
    picture: 'Fortschritt in Mercury Pitch',

    // ── What goes out beside the picture ──
    shareTitle: 'Mein Fortschritt mit Mercury Pitch',
    shareClaim: '{claim} (mercurypitch.com/progress)',
    shareText: 'Ein Moment beim Üben (mercurypitch.com/progress)',

    // ── How it ended ──
    ended: select({
      shared: 'Karte geteilt.',
      downloaded: 'Karte heruntergeladen.',
      dismissed:
        'Teilen-Menü geschlossen. Es wurde nichts geteilt und nichts heruntergeladen.',
      failed: 'Die Karte konnte nicht exportiert werden. Versuch es noch mal.',
    }),
  } satisfies Translation<ShareCardMessages>,
  { sameAsEnglish: ['shareClaim'] },
)
