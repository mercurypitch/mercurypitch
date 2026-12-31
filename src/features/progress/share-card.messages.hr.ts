// ============================================================
// The share card, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ShareCardMessages } from './share-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:progress-card.hr',
  {
    kicker: 'Trenutak iz vježbanja',

    // ── The picture in words ──
    // The words first, as in a list of results.
    figure: '{label}: {value}',
    sharedAs: 'Korisničko ime: {handle}',
    picture: 'Napredak u\u00a0aplikaciji Mercury\u00a0Pitch',

    // ── What goes out beside the picture ──
    shareTitle: 'Moj napredak u\u00a0aplikaciji Mercury\u00a0Pitch',
    shareClaim: '{claim} (mercurypitch.com/progress)',
    shareText: 'Trenutak iz mog vježbanja (mercurypitch.com/progress)',

    // ── How it ended ──
    ended: select({
      shared: 'Kartica je podijeljena.',
      downloaded: 'Kartica je preuzeta.',
      dismissed:
        'Izbornik za dijeljenje je zatvoren. Ništa nije podijeljeno ni\u00a0preuzeto.',
      failed: 'Kartica nije izrađena. Pokušaj\u00a0ponovo.',
    }),
  } satisfies Translation<ShareCardMessages>,
  // The claim and the address, which stay.
  { sameAsEnglish: ['shareClaim'] },
)
