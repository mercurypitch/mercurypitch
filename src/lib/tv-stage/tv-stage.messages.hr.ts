// ============================================================
// Karaoke's stage on a TV, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvStageMessages } from './tv-stage.messages'

export const MESSAGES = registerCatalog('i18n:tv-stage.hr', {
  paused: 'Pauzirano',
  ready: 'Sve je spremno',
  next: 'Sljedeći redak',
  press: select({
    phone: 'Pokreni pjesmu na svom telefonu',
    iPad: 'Pokreni pjesmu na svom iPadu',
    tablet: 'Pokreni pjesmu na svom tabletu',
  }),
  choose: select({
    phone: 'Odaberi pjesmu na svom telefonu',
    iPad: 'Odaberi pjesmu na svom iPadu',
    tablet: 'Odaberi pjesmu na svom tabletu',
  }),
  sing: 'Pjevaj uz pjesmu i skupljaj bodove',
  noVocals: 'U ovoj pjesmi nema vokala, pa nema ni nota za praćenje.',
} satisfies Translation<TvStageMessages>)
