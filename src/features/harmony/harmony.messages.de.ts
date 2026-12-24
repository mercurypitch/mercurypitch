// ============================================================
// Harmony, in German (de-DE): the room, its task, its ways and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMessages } from './harmony.messages'

export const MESSAGES = registerCatalog('i18n:harmony.de', {
  // ── The mic, by its name to a screen reader ──
  startTurns: 'Starten: Merc singt seine Phrase, dann bist du dran',
  startTogether: 'Starten: Merc singt seine Phrase, dann singst du sie mit ihm',
  listen: 'Hör Merc zu. Zum Stoppen tippen',
  singTurn: 'Du bist dran. Sing Mercs Phrase {task}. Zum Stoppen tippen',
  singingTogether: 'Im Duett mit Merc. Zum Stoppen tippen',
  nextLine: 'Gleich kommt die nächste Phrase. Zum Stoppen tippen',

  // ── The chip over the stage ──
  lineOf: plural({
    one: 'Phrase {index} von {n}',
    other: 'Phrase {index} von {n}',
  }),
  inHarmony: 'Zweistimmig',
  itWas: 'Es war {note}',

  // ── The task, under the chip ──
  task: select({ above: 'Eine Terz höher', below: 'Eine Terz tiefer' }),
  taskInLine: select({ above: 'eine Terz höher', below: 'eine Terz tiefer' }),
  taskSaid: 'Die Aufgabe: {task}, {state}',
  taskState: select({
    toCome: 'noch zu singen',
    landed: 'zweistimmig gesungen',
    missed: 'ein Ton nicht getroffen',
  }),
  togetherTag: 'Im Duett',
  togetherTagSaid: 'Im Duett gesungen, mit Kopfhörern',

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'Du bist dran. Sing Mercs Phrase {task}.',
  togetherSaid: 'Im Duett. Sing Mercs Phrase {task}, während er sie singt.',
  inHarmonyLine: plural({
    one: '{inHarmony} von {n} Phrase zweistimmig',
    other: '{inHarmony} von {n} Phrasen zweistimmig',
  }),

  hearAgain: 'Merc noch mal hören',

  // ── How to sing it: the chip in the bar, and its sheet ──
  waysSaid: select({
    turns: 'So singst du mit Merc: im Wechsel',
    together: 'So singst du mit Merc: im Duett',
  }),
  ways: 'So singst du mit Merc',
  waysKept: 'Der Raum merkt sich deine Wahl fürs nächste Mal.',
  waysGroup: 'Möglichkeiten',
  turnsChip: 'Wechsel',
  turnsName: 'Im Wechsel',
  turnsLine:
    'Merc singt seine Phrase, dann singst du deine. Kopfhörer brauchst du nicht.',
  togetherChip: 'Duett',
  togetherName: 'Im Duett',
  togetherLine:
    'Du singst, während er singt. Mit Kopfhörern, damit das Mikrofon nur dich hört.',

  // ── The result ──
  inHarmonyOf: plural({
    one: '{inHarmony} von {n}',
    other: '{inHarmony} von {n}',
  }),
  // The glossary's short forms (its section 4.6): the notes go without
  // their noun.
  notesAbove: plural({
    one: '{landed} von {n} eine Terz höher',
    other: '{landed} von {n} eine Terz höher',
  }),
  notesAway: plural({
    one: '{landed} von {n} im Terzabstand',
    other: '{landed} von {n} im Terzabstand',
  }),
  linesAt: 'Phrasen zweistimmig, Level {level}',
  byLine: 'Phrasen',
  tapForBoth: 'Tippen und zweistimmig hören',
  lineName: 'Phrase {index}',
  rowCount: plural({
    one: '{landed} von {n}',
    other: '{landed} von {n}',
  }),
  rowSaid: plural({
    one: 'Phrase {index}, {notes}, {landed} von {n} zweistimmig. {action}',
    other: 'Phrase {index}, {notes}, {landed} von {n} zweistimmig. {action}',
  }),
  hearTwoVoices: 'Zweistimmig anhören',
  playingTwoVoices: 'Wird zweistimmig abgespielt',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Drei Nachbartöne. Merc singt erst seine Phrase, dann deine, bevor du singst.',
  levelSinger:
    'Vier Töne. Merc singt seine Phrase, und die goldenen Lichter zeigen dir, wie deine verläuft.',
  levelProfessional:
    'Fünf Töne mit einem Sprung, manche Phrasen eine Terz tiefer. Die Lichter bleiben dunkel, bis du ihre Töne singst, und um jeden Ton ist weniger Spielraum.',
} satisfies Translation<HarmonyMessages>)
