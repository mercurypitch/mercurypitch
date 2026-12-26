// ============================================================
// The Warm-up, in Spanish (es-ES): its path, its stops and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A stop is `una parada`, so it is `hecha` or `omitida`. The voice is what
// is warmed up, which gives the singer no gender. Three buttons take the
// glossary's short forms (its section 4.6).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { WarmUpMessages } from './warm-up.messages'

export const MESSAGES = registerCatalog('i18n:warm-up.es', {
  // ── The chip under the bar ──
  // A no-break space between the number and its unit.
  minutes: plural({
    one: '{n}\u00a0min',
    many: '{n}\u00a0min',
    other: '{n}\u00a0min',
  }),
  today: plural({
    one: '{done} de {n} hoy',
    many: '{done} de {n} hoy',
    other: '{done} de {n} hoy',
  }),
  warmedUpToday: 'Hoy ya has calentado',

  // ── The path ──
  stops: 'Paradas del calentamiento',
  song: 'Tu canción',
  lipRoll: 'Trino labial',
  firstNote: 'Primera nota',
  skipped: 'Omitida',
  stopSaid: select({
    waiting: '{name}, pendiente',
    next: '{name}, siguiente',
    done: '{name}, hecha',
    skipped: '{name}, omitida',
  }),
  stopSaidLine: '{name}, hecha, {line}',

  // ── The buttons ──
  start: 'Empezar el calentamiento',
  next: 'Ir a {name}',
  skip: 'Omitir',
  skipStop: 'Omitir {name}',
  stay: 'Quedarse aquí',
  countdown: plural({
    one: 'Siguiente: {name} en {n} segundo. Elige «{stay}» para esperar.',
    many: 'Siguiente: {name} en {n} de segundos. Elige «{stay}» para esperar.',
    other: 'Siguiente: {name} en {n} segundos. Elige «{stay}» para esperar.',
  }),
  card: '{name}: {line}',
  cardSkipped: '{name}: omitida',
  again: 'Otra vez',

  // ── The end ──
  warmedUp: 'Voz calentada',
  endSaid: plural({
    one: 'Voz calentada, {done} de {n} hoy',
    many: 'Voz calentada, {done} de {n} hoy',
    other: 'Voz calentada, {done} de {n} hoy',
  }),
  done: 'Hecho',
  sing: 'Elegir canción',
  warmUpAgain: 'Repetir',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Olas y sirenas lentas con mucho margen, más margen alrededor de la nota larga, tres notas lentas por frase en Eco y la línea de la primera nota desde el principio.',
  levelSinger:
    'Olas y sirenas a velocidad media, un vibrato ligero en la nota larga, cuatro notas por frase en Eco y la primera nota de oído.',
  levelProfessional:
    'Olas y sirenas rápidas sin notas en las respiraciones, una nota larga casi sin vibrato, cinco notas rápidas por frase en Eco y la primera nota sin línea hasta que llegues a ella.',
  levelLearningNoFirstNote:
    'Olas y sirenas lentas con mucho margen, más margen alrededor de la nota larga y tres notas lentas por frase en Eco.',
  levelSingerNoFirstNote:
    'Olas y sirenas a velocidad media, un vibrato ligero en la nota larga y cuatro notas por frase en Eco.',
  levelProfessionalNoFirstNote:
    'Olas y sirenas rápidas sin notas en las respiraciones, una nota larga casi sin vibrato y cinco notas rápidas por frase en Eco.',
} satisfies Translation<WarmUpMessages>)
