// ============================================================
// Break glass, what changed since the last visit, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.8). The whole of it reads "Depuis mar., note +2 demi-tons · tenue
// −1,2 s · 52 ¢ plus près". A comma after the day, since a short day has its
// full stop and a colon would stand off by itself behind it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassSinceMessages } from './glass-since.messages'

export const MESSAGES = registerCatalog('i18n:glass-since.fr', {
  since: 'Depuis {day}, {changes}',
  target: plural({
    one: 'note\u00a0{n}\u00a0demi-ton',
    many: 'note\u00a0{n}\u00a0demi-tons',
    other: 'note\u00a0{n}\u00a0demi-tons',
  }),
  lock: 'tenue\u00a0{seconds}\u00a0s',
  precision: select({
    tighter: '{cents}\u00a0plus\u00a0près',
    looser: '{cents}\u00a0plus\u00a0loin',
  }),
} satisfies Translation<GlassSinceMessages>)
