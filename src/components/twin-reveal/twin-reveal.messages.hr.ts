// ============================================================
// The voice twin's reveal, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A sung note is `ton`. The twin's name stays in
// the nominative, so no famous name has to be declined.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { TwinRevealMessages } from './twin-reveal.messages'

export const MESSAGES = registerCatalog('i18n:twin-reveal.hr', {
  twinTitle: 'Tvoj glas blizanac',
  lowest: 'najniži ton',
  highest: 'najviši ton',
  inCommon: 'Zajedničko: {notes}',
  bassNotes: plural({
    one: '{n}\u00a0basovski ton',
    few: '{n}\u00a0basovska tona',
    other: '{n}\u00a0basovskih tonova',
  }),
  baritoneNotes: plural({
    one: '{n}\u00a0baritonski ton',
    few: '{n}\u00a0baritonska tona',
    other: '{n}\u00a0baritonskih tonova',
  }),
  tenorNotes: plural({
    one: '{n}\u00a0tenorski ton',
    few: '{n}\u00a0tenorska tona',
    other: '{n}\u00a0tenorskih tonova',
  }),
  altoNotes: plural({
    one: '{n}\u00a0altovski ton',
    few: '{n}\u00a0altovska tona',
    other: '{n}\u00a0altovskih tonova',
  }),
  mezzoNotes: plural({
    one: '{n}\u00a0mezzosopranski ton',
    few: '{n}\u00a0mezzosopranska tona',
    other: '{n}\u00a0mezzosopranskih tonova',
  }),
  sopranoNotes: plural({
    one: '{n}\u00a0sopranski ton',
    few: '{n}\u00a0sopranska tona',
    other: '{n}\u00a0sopranskih tonova',
  }),
  span: select({
    under: 'Manje od oktave',
    one: 'Jedna oktava',
    overOne: 'Više od jedne oktave',
    nearTwo: 'Gotovo dvije oktave',
    two: 'Dvije oktave',
    overTwo: 'Više od dvije oktave',
    three: 'Tri oktave',
    overThree: 'Više od tri oktave',
  }),
  spanInLine: select({
    under: 'manje od oktave',
    one: 'jedna oktava',
    overOne: 'više od jedne oktave',
    nearTwo: 'gotovo dvije oktave',
    two: 'dvije oktave',
    overTwo: 'više od dvije oktave',
    three: 'tri oktave',
    overThree: 'više od tri oktave',
  }),
  share: 'Ti i\u00a0{twin}, zajedničko: {notes}',
  rangeLine: '{low}\u00a0do\u00a0{high} · {span}',
  keepButton: 'Spremi moj otisak glasa',
  goOn: 'Nastavi',
  shareButton: 'Podijeli',
  playAgain: 'Pogledaj opet',
} satisfies Translation<TwinRevealMessages>)
