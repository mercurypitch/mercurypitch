// ============================================================
// Break glass, what changed since the last visit, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md, section
// 4.8). The whole of it reads "Otad (uto): cilj +2 polutona · ton -1,2 s · 52 ¢
// bliže". The day stands in parentheses, since `Od pet` would be "out of five" as
// well as "since Friday". The figure of the semitones counts, so they have their
// three forms.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassSinceMessages } from './glass-since.messages'

export const MESSAGES = registerCatalog('i18n:glass-since.hr', {
  since: 'Otad ({day}): {changes}',
  target: plural({
    one: 'cilj\u00a0{n}\u00a0poluton',
    few: 'cilj\u00a0{n}\u00a0polutona',
    other: 'cilj\u00a0{n}\u00a0polutonova',
  }),
  lock: 'ton\u00a0{seconds}\u00a0s',
  precision: select({
    tighter: '{cents}\u00a0bliže',
    looser: '{cents}\u00a0dalje',
  }),
} satisfies Translation<GlassSinceMessages>)
