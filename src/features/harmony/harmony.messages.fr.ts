// ============================================================
// Harmony, in French (fr-FR): the room, its task, its ways and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Of two numbers the total picks the plural form, so the noun comes first,
// with a colon.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMessages } from './harmony.messages'

export const MESSAGES = registerCatalog('i18n:harmony.fr', {
  // ── The mic, by its name to a screen reader ──
  startTurns: 'Commencer\u00a0: Merc chante sa phrase, puis c’est à toi',
  startTogether:
    'Commencer\u00a0: Merc chante sa phrase, puis tu la chantes avec lui',
  listen: 'Écoute Merc. Appuie pour arrêter',
  singTurn: 'À toi. Chante {task} de la phrase de Merc. Appuie pour arrêter',
  singingTogether: 'En duo avec Merc. Appuie pour arrêter',
  nextLine: 'La phrase suivante arrive. Appuie pour arrêter',

  // ── The chip over the stage ──
  lineOf: plural({
    one: 'Phrase {index} sur\u00a0{n}',
    many: 'Phrase {index} sur\u00a0{n}',
    other: 'Phrase {index} sur\u00a0{n}',
  }),
  inHarmony: 'En harmonie',
  itWas: 'C’était un\u00a0{note}',

  // ── The task, under the chip ──
  task: select({
    above: 'Une tierce au-\u2060dessus',
    below: 'Une tierce en dessous',
  }),
  taskInLine: select({
    above: 'une tierce au-\u2060dessus',
    below: 'une tierce en dessous',
  }),
  taskSaid: 'La consigne\u00a0: {task}, {state}',
  taskState: select({
    toCome: 'à chanter',
    landed: 'chantée en harmonie',
    missed: 'une note manquée',
  }),
  togetherTag: 'En duo',
  togetherTagSaid: 'Chant en duo, au casque',

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'À toi. Chante {task} de la phrase de Merc.',
  togetherSaid:
    'En duo. Chante {task} de la phrase de Merc pendant qu’il la chante.',
  inHarmonyLine: plural({
    one: 'Phrases en harmonie\u00a0: {inHarmony} sur {n}',
    many: 'Phrases en harmonie\u00a0: {inHarmony} sur {n}',
    other: 'Phrases en harmonie\u00a0: {inHarmony} sur {n}',
  }),

  hearAgain: 'Réécouter Merc',

  // ── How to sing it: the chip in the bar, and its sheet ──
  waysSaid: select({
    turns: 'Comment chanter avec Merc\u00a0: à tour de rôle',
    together: 'Comment chanter avec Merc\u00a0: en duo',
  }),
  ways: 'Comment chanter avec\u00a0Merc',
  waysKept: 'La salle garde ton choix pour la prochaine\u00a0fois.',
  waysGroup: 'Façons de chanter',
  turnsChip: 'Alterné',
  turnsName: 'À tour de\u00a0rôle',
  turnsLine:
    'Merc chante sa phrase, puis tu chantes la tienne. Pas besoin de\u00a0casque.',
  togetherChip: 'Duo',
  togetherName: 'En duo',
  togetherLine:
    'Tu chantes en même temps que lui. Mets un casque ou des écouteurs, pour que le micro n’entende que\u00a0toi.',

  // ── The result ──
  inHarmonyOf: plural({
    one: '{inHarmony} sur {n}',
    many: '{inHarmony} sur {n}',
    other: '{inHarmony} sur {n}',
  }),
  // The glossary's short form (its section 4.6): the third is above on
  // most lines, below on some, and "à la tierce" is both.
  notesAbove: plural({
    one: 'À la tierce\u00a0: {landed} sur\u00a0{n}',
    many: 'À la tierce\u00a0: {landed} sur\u00a0{n}',
    other: 'À la tierce\u00a0: {landed} sur\u00a0{n}',
  }),
  notesAway: plural({
    one: 'À la tierce\u00a0: {landed} sur\u00a0{n}',
    many: 'À la tierce\u00a0: {landed} sur\u00a0{n}',
    other: 'À la tierce\u00a0: {landed} sur\u00a0{n}',
  }),
  linesAt: 'En harmonie, niveau\u00a0{level}',
  byLine: 'Par phrase',
  tapForBoth: 'Appuie et écoute les deux\u00a0voix',
  lineName: 'Phrase {index}',
  rowCount: plural({
    one: '{landed} sur {n}',
    many: '{landed} sur {n}',
    other: '{landed} sur {n}',
  }),
  rowSaid: plural({
    one: 'Phrase {index}, {notes}, en harmonie\u00a0: {landed} sur {n}. {action}',
    many: 'Phrase {index}, {notes}, en harmonie\u00a0: {landed} sur {n}. {action}',
    other:
      'Phrase {index}, {notes}, en harmonie\u00a0: {landed} sur {n}. {action}',
  }),
  hearTwoVoices: 'Écouter à deux voix',
  playingTwoVoices: 'Lecture à deux voix',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Trois notes voisines. Merc chante sa phrase, puis la tienne, avant que tu\u00a0chantes.',
  levelSinger:
    'Quatre notes. Merc chante sa phrase, et les lumières dorées te montrent où va la\u00a0tienne.',
  levelProfessional:
    'Cinq notes avec un saut, parfois une tierce en dessous, des lumières éteintes tant que tu ne les as pas chantées, et moins de marge autour de chaque\u00a0note.',
} satisfies Translation<HarmonyMessages>)
