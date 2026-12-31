// ============================================================
// Break glass, what changed since the last visit, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.8). The glass's note is `cristal`, how long the voice held it
// `nota`: "Desde mar: cristal +2 semitonos · nota −1,2 s · 52 ¢ más cerca".
// The day has no article, as on a label: `Desde el` has no room on the card.
//
// `many` has no `de`: no note moves by a million semitones.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassSinceMessages } from './glass-since.messages'

export const MESSAGES = registerCatalog('i18n:glass-since.es', {
  since: 'Desde {day}: {changes}',
  target: plural({
    one: 'cristal\u00a0{n}\u00a0semitono',
    many: 'cristal\u00a0{n}\u00a0semitonos',
    other: 'cristal\u00a0{n}\u00a0semitonos',
  }),
  lock: 'nota\u00a0{seconds}\u00a0s',
  precision: select({
    tighter: '{cents}\u00a0más\u00a0cerca',
    looser: '{cents}\u00a0más\u00a0lejos',
  }),
} satisfies Translation<GlassSinceMessages>)
