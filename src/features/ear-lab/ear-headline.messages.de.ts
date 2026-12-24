// ============================================================
// The Ear Lab's headline, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A digit before a full stop is an ordinal in German, and a short date has a
// full stop of its own, so no line here ends in either: a verb comes last.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarHeadlineMessages } from './ear-headline.messages'

export const MESSAGES = registerCatalog('i18n:ear-headline.de', {
  // ── A sealed Index ──
  index: 'Mercury Index: {index}',
  indexWas: 'Im {month} hat er bei {index} gestanden.',
  sealed: 'Am {date} versiegelt.',

  // ── The cents, before a seal ──
  cents: plural({ one: '{n} Cent.', other: '{n} Cent.' }),
  centsWere: plural({
    one: 'Im {month} war es {n} Cent.',
    other: 'Im {month} waren es {n} Cent.',
  }),
  unmarked: 'Kalibriere, um eine Marke ins Glas zu setzen.',

  // ── Before either ──
  nothing: 'Noch nichts gemessen.',
  nothingNext: 'Zwei Minuten „Haarscharf“, und du hast deinen ersten Messwert.',
} satisfies Translation<EarHeadlineMessages>)
