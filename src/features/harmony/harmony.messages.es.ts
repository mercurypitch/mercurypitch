// ============================================================
// Harmony, in Spanish (es-ES): the room, its task, its ways and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A line to sing is `una frase`, and "a third above" is `una tercera por
// encima`, which `de la frase de Merc` can follow. Together is `juntos`,
// for the singer and Merc.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMessages } from './harmony.messages'

export const MESSAGES = registerCatalog('i18n:harmony.es', {
  // ── The mic, by its name to a screen reader ──
  startTurns: 'Empezar: Merc canta su frase y luego es tu turno',
  startTogether: 'Empezar: Merc canta su frase y luego cantas con él',
  listen: 'Escucha a Merc. Toca para parar',
  singTurn: 'Tu turno. Canta {task} de la frase de Merc. Toca para parar',
  singingTogether: 'Cantando juntos. Toca para parar',
  nextLine: 'Ya viene la siguiente frase. Toca para parar',

  // ── The chip over the stage ──
  lineOf: plural({
    one: 'Frase {index} de {n}',
    many: 'Frase {index} de {n}',
    other: 'Frase {index} de {n}',
  }),
  inHarmony: 'En armonía',
  itWas: 'Era un {note}',

  // ── The task, under the chip ──
  // The pill's words, without their article: with it they need two lines at
  // 320 px.
  task: select({
    above: 'Tercera por encima',
    below: 'Tercera por debajo',
  }),
  taskInLine: select({
    above: 'una tercera por encima',
    below: 'una tercera por debajo',
  }),
  taskSaid: 'Tu parte: {task}, {state}',
  taskState: select({
    toCome: 'por cantar',
    landed: 'cantada en armonía',
    missed: 'con una nota no lograda',
  }),
  togetherTag: 'Juntos',
  togetherTagSaid: 'Cantando juntos, con auriculares',

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'Tu turno. Canta {task} de la frase de Merc.',
  togetherSaid:
    'Juntos. Canta {task} de la frase de Merc mientras él la canta.',
  inHarmonyLine: plural({
    one: '{inHarmony} de {n} frase en armonía',
    many: '{inHarmony} de {n} de frases en armonía',
    other: '{inHarmony} de {n} frases en armonía',
  }),

  hearAgain: 'Escuchar otra vez a Merc',

  // ── How to sing it: the chip in the bar, and its sheet ──
  waysSaid: select({
    turns: 'Cómo cantarla: por turnos',
    together: 'Cómo cantarla: juntos',
  }),
  ways: 'Cómo cantarla',
  waysKept: 'La sala guarda tu elección para la próxima vez.',
  waysGroup: 'Maneras',
  turnsChip: 'Turnos',
  turnsName: 'Por turnos',
  turnsLine:
    'Merc canta su frase y luego cantas la tuya. Por el altavoz del teléfono.',
  togetherChip: 'Juntos',
  togetherName: 'Juntos',
  togetherLine:
    'Cantas mientras él canta. Con auriculares, para que el micrófono solo te oiga a ti.',

  // ── The result ──
  inHarmonyOf: plural({
    one: '{inHarmony} de {n}',
    many: '{inHarmony} de {n}',
    other: '{inHarmony} de {n}',
  }),
  notesAbove: plural({
    one: '{landed} de {n} nota a una tercera',
    many: '{landed} de {n} notas a una tercera',
    other: '{landed} de {n} notas a una tercera',
  }),
  notesAway: plural({
    one: '{landed} de {n} nota a una tercera',
    many: '{landed} de {n} notas a una tercera',
    other: '{landed} de {n} notas a una tercera',
  }),
  linesAt: 'Frases en armonía en {level}',
  byLine: 'Por frase',
  tapForBoth: 'Toca una para oír las dos voces',
  lineName: 'Frase {index}',
  rowCount: plural({
    one: '{landed} de {n}',
    many: '{landed} de {n}',
    other: '{landed} de {n}',
  }),
  rowSaid: plural({
    one: 'Frase {index}, {notes}, {landed} de {n} en armonía. {action}',
    many: 'Frase {index}, {notes}, {landed} de {n} en armonía. {action}',
    other: 'Frase {index}, {notes}, {landed} de {n} en armonía. {action}',
  }),
  hearTwoVoices: 'Escucharla a dos voces',
  playingTwoVoices: 'Sonando a dos voces',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Tres notas vecinas. Merc canta su frase y luego la tuya, antes de que cantes tú.',
  levelSinger:
    'Cuatro notas. Merc canta su frase; las luces doradas muestran por dónde va la tuya.',
  levelProfessional:
    'Cinco notas con un salto, algunas frases una tercera por debajo, las luces apagadas hasta que las cantas y menos margen alrededor de cada nota.',
} satisfies Translation<HarmonyMessages>)
