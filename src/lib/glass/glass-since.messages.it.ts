// ============================================================
// Break glass, what changed since the last visit, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.8). The whole of it reads "Da mar: vetro +2 semitoni · nota −1,2 s ·
// scarto −52 ¢": the glass has moved, the note was held for a shorter time, and
// the offset from it is smaller. So all three are figures with their sign, and
// the minus typed here is the real one (U+2212, section 5 of the glossary).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassSinceMessages } from './glass-since.messages'

export const MESSAGES = registerCatalog('i18n:glass-since.it', {
  since: 'Da {day}: {changes}',
  target: plural({
    one: 'vetro\u00a0{n}\u00a0semitono',
    many: 'vetro\u00a0{n}\u00a0di\u00a0semitoni',
    other: 'vetro\u00a0{n}\u00a0semitoni',
  }),
  lock: 'nota\u00a0{seconds}\u00a0s',
  precision: select({
    tighter: 'scarto\u00a0−{cents}',
    looser: 'scarto\u00a0+{cents}',
  }),
} satisfies Translation<GlassSinceMessages>)
