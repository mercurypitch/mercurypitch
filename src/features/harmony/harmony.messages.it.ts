// ============================================================
// Harmony, in Italian (it-IT): the room, its two ways and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Notes and phrases are read "of the total", and only the total chooses the
// plural form, so the noun comes first, with a colon.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMessages } from './harmony.messages'

export const MESSAGES = registerCatalog('i18n:harmony.it', {
  // ── The mic, by its name to a screen reader ──
  startTurns: 'Inizia: Merc canta la sua frase, poi tocca a te',
  startTogether: 'Inizia: Merc canta la sua frase, poi la canti con lui',
  listen: 'Ascolta Merc. Tocca per interrompere',
  singTurn: 'Tocca a te. Canta {task} la frase di Merc. Tocca per interrompere',
  singingTogether: 'Merc canta insieme a te. Tocca per interrompere',
  nextLine: 'Arriva la prossima frase. Tocca per interrompere',

  // ── The chip over the stage ──
  lineOf: plural({
    one: 'Frase {index} di\u00a0{n}',
    many: 'Frase {index} di\u00a0{n}',
    other: 'Frase {index} di\u00a0{n}',
  }),
  inHarmony: 'In armonia',
  itWas: 'Era\u00a0{note}',

  // ── The task, under the chip ──
  task: select({ above: 'Una terza sopra', below: 'Una terza sotto' }),
  taskInLine: select({ above: 'una terza sopra', below: 'una terza sotto' }),
  // The states agree with `la tua parte`.
  taskSaid: 'La tua parte: {task}, {state}',
  taskState: select({
    toCome: 'da cantare',
    landed: 'cantata in armonia',
    missed: 'con una nota mancata',
  }),
  togetherTag: 'Insieme',
  togetherTagSaid: 'Canto insieme a Merc, in cuffia',

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'Tocca a te. Canta {task} la frase di Merc.',
  togetherSaid: 'Insieme. Canta {task} la frase di Merc mentre lui la canta.',
  inHarmonyLine: plural({
    one: 'Frasi in armonia: {inHarmony} su {n}',
    many: 'Frasi in armonia: {inHarmony} su {n}',
    other: 'Frasi in armonia: {inHarmony} su {n}',
  }),

  hearAgain: 'Riascolta Merc',

  // ── How to sing it: the chip in the bar, and its sheet ──
  waysSaid: select({
    turns: 'Come cantare con Merc: a turno',
    together: 'Come cantare con Merc: insieme',
  }),
  ways: 'Come cantare con\u00a0Merc',
  waysKept: 'La stanza ricorda la tua scelta per la prossima\u00a0volta.',
  waysGroup: 'Modi di cantare',
  turnsChip: 'A\u00a0turno',
  turnsName: 'A\u00a0turno',
  turnsLine:
    'Merc canta la sua frase, poi tu canti la tua. Le cuffie non\u00a0servono.',
  togetherChip: 'Insieme',
  togetherName: 'Insieme',
  togetherLine:
    'Canti mentre canta lui. Usa cuffie o auricolari, così il microfono sente solo\u00a0te.',

  // ── The result ──
  inHarmonyOf: plural({
    one: '{inHarmony}\u00a0su\u00a0{n}',
    many: '{inHarmony}\u00a0su\u00a0{n}',
    other: '{inHarmony}\u00a0su\u00a0{n}',
  }),
  // The glossary's short form (its section 4.6): the third is above on
  // most phrases, below on some, and "alla terza" is both.
  notesAbove: plural({
    one: 'Note alla terza: {landed}\u00a0su\u00a0{n}',
    many: 'Note alla terza: {landed}\u00a0su\u00a0{n}',
    other: 'Note alla terza: {landed}\u00a0su\u00a0{n}',
  }),
  notesAway: plural({
    one: 'Note alla terza: {landed}\u00a0su\u00a0{n}',
    many: 'Note alla terza: {landed}\u00a0su\u00a0{n}',
    other: 'Note alla terza: {landed}\u00a0su\u00a0{n}',
  }),
  linesAt: 'Frasi in armonia, livello\u00a0{level}',
  byLine: 'Per frase',
  tapForBoth: 'Tocca e ascolta le due\u00a0voci',
  lineName: 'Frase {index}',
  rowCount: plural({
    one: '{landed}\u00a0su\u00a0{n}',
    many: '{landed}\u00a0su\u00a0{n}',
    other: '{landed}\u00a0su\u00a0{n}',
  }),
  rowSaid: plural({
    one: 'Frase {index}, {notes}, note in armonia: {landed} su {n}. {action}',
    many: 'Frase {index}, {notes}, note in armonia: {landed} su {n}. {action}',
    other: 'Frase {index}, {notes}, note in armonia: {landed} su {n}. {action}',
  }),
  hearTwoVoices: 'Ascoltala a due voci',
  playingTwoVoices: 'In riproduzione a due voci',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Tre note vicine. Merc canta la sua frase, poi la tua, prima\u00a0che\u00a0canti\u00a0tu.',
  levelSinger:
    'Quattro note. Merc canta la sua frase, e le luci dorate mostrano dove va la\u00a0tua.',
  levelProfessional:
    'Cinque note con un salto, alcune frasi una terza sotto, luci spente finché non le canti, e meno margine intorno a ogni\u00a0nota.',
} satisfies Translation<HarmonyMessages>)
