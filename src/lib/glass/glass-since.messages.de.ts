// ============================================================
// Break glass, what changed since the last visit, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.8). `Ton` is how long the note was held: "Seit Di: Ziel +2
// Halbtöne · Ton −1,2 s · 52 ¢ genauer".

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassSinceMessages } from './glass-since.messages'

export const MESSAGES = registerCatalog('i18n:glass-since.de', {
  since: 'Seit {day}: {changes}',
  target: plural({
    one: 'Zielton\u00a0{n}\u00a0Halbton',
    other: 'Zielton\u00a0{n}\u00a0Halbtöne',
  }),
  lock: 'Ton\u00a0{seconds}\u00a0s',
  precision: select({
    tighter: '{cents}\u00a0genauer',
    looser: '{cents}\u00a0ungenauer',
  }),
} satisfies Translation<GlassSinceMessages>)
