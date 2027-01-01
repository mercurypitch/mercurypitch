// ============================================================
// The frame of the release page, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The title is `Neuigkeiten`, which a small line `Neu in 0.9` over it would
// say twice, so that line gives the version alone.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatsNewPageMessages } from './whats-new-page.messages'

export const MESSAGES = registerCatalog('i18n:whats-new-page.de', {
  newIn: 'Version {version}',
  title: 'Neuigkeiten',
  close: 'Neuigkeiten schließen',
  tryIt: 'Probier es aus:',
  also: 'Auch in dieser Version',
  start: 'Singen starten',
  footnote:
    '{date} · Diese Seite findest du jederzeit oben auf der Startseite wieder.',
} satisfies Translation<WhatsNewPageMessages>)
