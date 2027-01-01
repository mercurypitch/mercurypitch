// ============================================================
// The frame of the release page, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The title is `Što je novo`, which a small line `Novo u verziji 0.9` over it
// would say twice, so that line gives the version alone.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatsNewPageMessages } from './whats-new-page.messages'

export const MESSAGES = registerCatalog('i18n:whats-new-page.hr', {
  newIn: 'Verzija {version}',
  title: 'Što je novo',
  close: 'Zatvori novosti',
  tryIt: 'Isprobaj:',
  also: 'Još u ovoj verziji',
  start: 'Počni pjevati',
  footnote: '{date} · novosti uvijek možeš naći na vrhu početne\u00a0stranice.',
} satisfies Translation<WhatsNewPageMessages>)
