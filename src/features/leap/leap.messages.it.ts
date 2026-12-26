// ============================================================
// Leap, in Italian (it-IT): the room, the leaps' names and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Leaps landed are read "of the leaps sung", and only the total chooses the
// plural form, so the noun comes first, with a colon.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMessages } from './leap.messages'

export const MESSAGES = registerCatalog('i18n:leap.it', {
  // ── The mic, by its name to a screen reader ──
  start: 'Inizia: ascolta la nota di Merc, poi salta',
  listen: 'Ascolta Merc. Tocca per interrompere',
  nextLeap: 'Arriva il prossimo salto. Tocca per interrompere',

  // ── The chip over the stage ──
  leapOf: plural({
    one: 'Salto {index} di\u00a0{n}',
    many: 'Salto {index} di\u00a0{n}',
    other: 'Salto {index} di\u00a0{n}',
  }),
  landedOn: 'Riuscito:\u00a0{note}',
  itWas: 'Era\u00a0{note}',

  // ── A leap's name ──
  size: select({
    'minor-third': 'terza minore',
    'major-third': 'terza maggiore',
    fourth: 'quarta',
    fifth: 'quinta',
    'minor-sixth': 'sesta minore',
    sixth: 'sesta',
    'major-sixth': 'sesta maggiore',
    octave: 'ottava',
  }),
  // The octave has cases of its own (`up-an`, `down-an`), so its article
  // can be elided there.
  leap: select({
    'up-a': 'Una {size} più\u00a0su',
    'up-an': 'Un’{size} più\u00a0su',
    'down-a': 'Una {size} più\u00a0giù',
    'down-an': 'Un’{size} più\u00a0giù',
  }),
  leapInLine: select({
    'up-a': 'una {size} più\u00a0su',
    'up-an': 'un’{size} più\u00a0su',
    'down-a': 'una {size} più\u00a0giù',
    'down-an': 'un’{size} più\u00a0giù',
  }),

  // ── The songs that open on a leap, by its size ──
  // The composer has to be named: Mendelssohn's wedding march is as well
  // known, and does not open on a fourth.
  songTitle: select({
    fourth: 'Marcia nuziale di\u00a0Wagner',
    fifth: 'Brilla brilla la\u00a0stellina',
    sixth: 'My\u00a0Bonnie',
  }),
  // Each with its own quotation marks, the first with its article: Merc's
  // lines set them last, as the object of `aprire`.
  songShort: select({
    fourth: 'la “Marcia nuziale” di\u00a0Wagner',
    fifth: '“Brilla brilla la\u00a0stellina”',
    sixth: '“My\u00a0Bonnie”',
  }),

  // ── The leap's lamp, under the chip ──
  lampSaid: 'Il salto: {leap}, {state}',
  lampState: select({
    toCome: 'da cantare',
    landed: 'riuscito',
    missed: 'mancato',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'Tocca a te. Canta la nota di Merc, poi {leap}.',
  landedLine: plural({
    one: 'Salti riusciti: {landed} su {n}',
    many: 'Salti riusciti: {landed} su {n}',
    other: 'Salti riusciti: {landed} su {n}',
  }),

  hearAgain: 'Riascolta Merc',

  // ── The result ──
  landedOf: plural({
    one: '{landed}\u00a0su\u00a0{n}',
    many: '{landed}\u00a0su\u00a0{n}',
    other: '{landed}\u00a0su\u00a0{n}',
  }),
  detail: 'Riusciti in\u00a0{seconds}\u00a0s in\u00a0media',
  landedAt: 'Salti riusciti, livello\u00a0{level}',
  byLeap: 'Per salto',
  tapToHear: 'Toccane uno per ascoltarlo',
  rowCount: plural({
    one: '{landed}\u00a0su\u00a0{n}',
    many: '{landed}\u00a0su\u00a0{n}',
    other: '{landed}\u00a0su\u00a0{n}',
  }),
  rowSaid: plural({
    one: '{leap}, salti riusciti: {landed} su {n}. Riascolta',
    many: '{leap}, salti riusciti: {landed} su {n}. Riascolta',
    other: '{leap}, salti riusciti: {landed} su {n}. Riascolta',
  }),
  rowSaidSong: plural({
    one: '{leap}, {song}, salti riusciti: {landed} su {n}. Riascolta',
    many: '{leap}, {song}, salti riusciti: {landed} su {n}. Riascolta',
    other: '{leap}, {song}, salti riusciti: {landed} su {n}. Riascolta',
  }),

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Quarte e quinte verso l’alto. Merc canta le due note e nomina la canzone, poi\u00a0le\u00a0ripeti\u00a0tu.',
  levelSinger:
    'Quarte, quinte e seste verso l’alto. Merc canta la sua nota e nomina la canzone. Il\u00a0salto lo trovi\u00a0tu.',
  levelProfessional:
    'Dalla terza all’ottava, verso l’alto e verso il basso. Merc nomina solo l’intervallo, e c’è meno margine intorno alla\u00a0nota.',
} satisfies Translation<LeapMessages>)
