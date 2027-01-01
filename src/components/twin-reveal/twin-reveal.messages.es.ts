// ============================================================
// The voice twin's reveal, in Spanish (es)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `voz` is feminine whoever the twin is, so one
// form is right for all of them.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { TwinRevealMessages } from './twin-reveal.messages'

export const MESSAGES = registerCatalog('i18n:twin-reveal.es', {
  twinTitle: 'Tu voz gemela',
  lowest: 'la más grave',
  highest: 'la más aguda',
  inCommon: '{notes} en común',
  bassNotes: plural({
    one: '{n} nota de bajo',
    many: '{n} de notas de bajo',
    other: '{n} notas de bajo',
  }),
  baritoneNotes: plural({
    one: '{n} nota de barítono',
    many: '{n} de notas de barítono',
    other: '{n} notas de barítono',
  }),
  tenorNotes: plural({
    one: '{n} nota de tenor',
    many: '{n} de notas de tenor',
    other: '{n} notas de tenor',
  }),
  altoNotes: plural({
    one: '{n} nota de contralto',
    many: '{n} de notas de contralto',
    other: '{n} notas de contralto',
  }),
  mezzoNotes: plural({
    one: '{n} nota de mezzosoprano',
    many: '{n} de notas de mezzosoprano',
    other: '{n} notas de mezzosoprano',
  }),
  sopranoNotes: plural({
    one: '{n} nota de soprano',
    many: '{n} de notas de soprano',
    other: '{n} notas de soprano',
  }),
  span: select({
    under: 'Menos de una octava',
    one: 'Una octava',
    overOne: 'Más de una octava',
    nearTwo: 'Casi dos octavas',
    two: 'Dos octavas',
    overTwo: 'Más de dos octavas',
    three: 'Tres octavas',
    overThree: 'Más de tres octavas',
  }),
  spanInLine: select({
    under: 'menos de una octava',
    one: 'una octava',
    overOne: 'más de una octava',
    nearTwo: 'casi dos octavas',
    two: 'dos octavas',
    overTwo: 'más de dos octavas',
    three: 'tres octavas',
    overThree: 'más de tres octavas',
  }),
  share: 'Compartes {notes} con {twin}',
  rangeLine: 'De {low} a {high} · {span}',
  keepButton: 'Guardar mi huella vocal',
  goOn: 'Continuar',
  shareButton: 'Compartir',
  playAgain: 'Verla otra vez',
} satisfies Translation<TwinRevealMessages>)
