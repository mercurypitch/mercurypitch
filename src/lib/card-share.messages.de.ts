// ============================================================
// A picture that was shared, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// buttons say `Karte teilen` and `Link kopieren` on one page and not quite so
// on another, so sharing is named here without quotation marks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CardShareMessages } from './card-share.messages'

export const MESSAGES = registerCatalog('i18n:card-share.de', {
  shared: 'Geteilt!',
  // Two rows under the quiz's buttons, as in English.
  'downloaded-link-copied':
    'Bild gespeichert, Link kopiert. Füg ihn daneben\u00a0ein.',
  linkNotCopied: 'Bild gespeichert. Den Link holst du mit „Link kopieren“.',
  downloaded: 'Gespeichert. Poste das Bild, wo du\u00a0magst.',
  copied: 'In die Zwischenablage kopiert!',
  unsupported: 'Kopieren geht hier nicht. Versuch es mit Teilen.',
  failed: 'Das Kopieren hat nicht geklappt. Versuch es mit Teilen.',
} satisfies Translation<CardShareMessages>)
