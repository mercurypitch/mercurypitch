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
    one: '{n} nota da basso',
    many: '{n} di note da basso',
    other: '{n} note da basso',
  }),
  baritoneNotes: plural({
    one: '{n} nota da baritono',
    many: '{n} di note da baritono',
    other: '{n} note da baritono',
  }),
  tenorNotes: plural({
    one: '{n} nota da tenore',
    many: '{n} di note da tenore',
    other: '{n} note da tenore',
  }),
  altoNotes: plural({
    one: '{n} nota da contralto',
    many: '{n} di note da contralto',
    other: '{n} note da contralto',
  }),
  mezzoNotes: plural({
    one: '{n} nota da mezzosoprano',
    many: '{n} di note da mezzosoprano',
    other: '{n} note da mezzosoprano',
  }),
  sopranoNotes: plural({
    one: '{n} nota da soprano',
    many: '{n} di note da soprano',
    other: '{n} note da soprano',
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
