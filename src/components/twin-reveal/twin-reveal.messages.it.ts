// ============================================================
// The voice twin's reveal, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `voce` is feminine whoever the twin is, so one
// form is right for all of them.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { TwinRevealMessages } from './twin-reveal.messages'

export const MESSAGES = registerCatalog('i18n:twin-reveal.it', {
  twinTitle: 'La tua voce gemella',
  lowest: 'la più grave',
  highest: 'la più acuta',
  inCommon: '{notes} in comune',
  bassNotes: plural({
    one: '{n}\u00a0nota da basso',
    many: '{n}\u00a0di note da basso',
    other: '{n}\u00a0note da basso',
  }),
  baritoneNotes: plural({
    one: '{n}\u00a0nota da baritono',
    many: '{n}\u00a0di note da baritono',
    other: '{n}\u00a0note da baritono',
  }),
  tenorNotes: plural({
    one: '{n}\u00a0nota da tenore',
    many: '{n}\u00a0di note da tenore',
    other: '{n}\u00a0note da tenore',
  }),
  altoNotes: plural({
    one: '{n}\u00a0nota da contralto',
    many: '{n}\u00a0di note da contralto',
    other: '{n}\u00a0note da contralto',
  }),
  mezzoNotes: plural({
    one: '{n}\u00a0nota da mezzosoprano',
    many: '{n}\u00a0di note da mezzosoprano',
    other: '{n}\u00a0note da mezzosoprano',
  }),
  sopranoNotes: plural({
    one: '{n}\u00a0nota da soprano',
    many: '{n}\u00a0di note da soprano',
    other: '{n}\u00a0note da soprano',
  }),
  span: select({
    under: 'Meno di un’ottava',
    one: 'Un’ottava',
    overOne: 'Più di un’ottava',
    nearTwo: 'Quasi due ottave',
    two: 'Due ottave',
    overTwo: 'Più di due ottave',
    three: 'Tre ottave',
    overThree: 'Più di tre ottave',
  }),
  spanInLine: select({
    under: 'meno di un’ottava',
    one: 'un’ottava',
    overOne: 'più di un’ottava',
    nearTwo: 'quasi due ottave',
    two: 'due ottave',
    overTwo: 'più di due ottave',
    three: 'tre ottave',
    overThree: 'più di tre ottave',
  }),
  share: 'Hai {notes} in comune con {twin}',
  rangeLine: 'Da {low} a {high} · {span}',
  keepButton: 'Conserva la mia impronta vocale',
  goOn: 'Continua',
  shareButton: 'Condividi',
  playAgain: 'Rivedi la carta',
} satisfies Translation<TwinRevealMessages>)
