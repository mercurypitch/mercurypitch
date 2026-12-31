// ============================================================
// The Legend outside its room, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// `Legend` never takes an ending. Where a sentence needs a noun, it is the
// melody: `melodija Legend`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendCardMessages } from './legend-card.messages'

export const MESSAGES = registerCatalog('i18n:legend-card.hr', {
  // The time is right behind `za` as it comes (duration-words.messages.hr.ts).
  endsIn: 'Završava za\u00a0{time}',
  closing: 'Pri kraju',
  line: 'Svi pjevaju iste tonove, kako su\u00a0zapisani.',
  best: 'Tvoj rekord: {best}\u00a0%',
} satisfies Translation<LegendCardMessages>)
