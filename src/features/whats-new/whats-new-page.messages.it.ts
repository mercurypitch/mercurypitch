// ============================================================
// The frame of the release page, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The title is `Novità`, which a small line `Novità della 0.9` over it would
// say twice, so that line gives the version alone.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatsNewPageMessages } from './whats-new-page.messages'

export const MESSAGES = registerCatalog('i18n:whats-new-page.it', {
  newIn: 'Versione {version}',
  title: 'Novità',
  close: 'Chiudi le novità',
  tryIt: 'Da provare:',
  also: 'Anche in questa versione',
  start: 'Inizia a cantare',
  footnote:
    '{date} · ritrovi questa pagina in cima alla Home quando\u00a0vuoi.',
} satisfies Translation<WhatsNewPageMessages>)
