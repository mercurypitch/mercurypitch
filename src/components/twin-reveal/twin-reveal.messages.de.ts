// ============================================================
// The voice twin's reveal, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A sung note is `der Ton`, never `die Note`
// (the sign on paper), and a voice type joins it as one word.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { TwinRevealMessages } from './twin-reveal.messages'

export const MESSAGES = registerCatalog('i18n:twin-reveal.de', {
  twinTitle: 'Dein Stimmzwilling',
  lowest: 'tiefster Ton',
  highest: 'höchster Ton',
  inCommon: '{notes} gemeinsam',
  bassNotes: plural({
    one: '{n} Basston',
    other: '{n} Basstöne',
  }),
  baritoneNotes: plural({
    one: '{n} Baritonton',
    other: '{n} Baritontöne',
  }),
  tenorNotes: plural({
    one: '{n} Tenorton',
    other: '{n} Tenortöne',
  }),
  altoNotes: plural({
    one: '{n} Altton',
    other: '{n} Alttöne',
  }),
  mezzoNotes: plural({
    one: '{n} Mezzosopranton',
    other: '{n} Mezzosoprantöne',
  }),
  sopranoNotes: plural({
    one: '{n} Sopranton',
    other: '{n} Soprantöne',
  }),
  span: select({
    under: 'Weniger als eine Oktave',
    one: 'Eine Oktave',
    overOne: 'Mehr als eine Oktave',
    nearTwo: 'Fast zwei Oktaven',
    two: 'Zwei Oktaven',
    overTwo: 'Mehr als zwei Oktaven',
    three: 'Drei Oktaven',
    overThree: 'Mehr als drei Oktaven',
  }),
  spanInLine: select({
    under: 'weniger als eine Oktave',
    one: 'eine Oktave',
    overOne: 'mehr als eine Oktave',
    nearTwo: 'fast zwei Oktaven',
    two: 'zwei Oktaven',
    overTwo: 'mehr als zwei Oktaven',
    three: 'drei Oktaven',
    overThree: 'mehr als drei Oktaven',
  }),
  share: 'Du teilst {notes} mit {twin}',
  rangeLine: '{low} bis {high} · {span}',
  keepButton: 'Stimmabdruck behalten',
  goOn: 'Weiter',
  shareButton: 'Teilen',
  playAgain: 'Noch mal ansehen',
} satisfies Translation<TwinRevealMessages>)
