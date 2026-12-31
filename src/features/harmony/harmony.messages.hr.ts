// ============================================================
// Harmony, in Croatian (hr-HR): the room, its task, its ways and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A line one sings is a `fraza` (feminine). The task inside a sentence is
// an accusative (`tercu više`), so a verb for singing stands before it each
// time. `Tercu iznad njega` would point to nobody in three of the four.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HarmonyMessages } from './harmony.messages'

export const MESSAGES = registerCatalog('i18n:harmony.hr', {
  // ── The mic, by its name to a screen reader ──
  startTurns: 'Kreni: Merc pjeva svoju frazu, onda si ti na redu',
  startTogether: 'Kreni: Merc pjeva svoju frazu, onda pjevaš s njim',
  listen: 'Slušaj: pjeva Merc. Dodirni za kraj',
  singTurn: 'Ti si na redu. Otpjevaj istu frazu {task}. Dodirni za kraj',
  singingTogether: 'Merc pjeva s tobom. Dodirni za kraj',
  nextLine: 'Stiže sljedeća fraza. Dodirni za kraj',

  // ── The chip over the stage ──
  lineOf: plural({
    one: 'Fraza {index}\u00a0od\u00a0{n}',
    few: 'Fraza {index}\u00a0od\u00a0{n}',
    other: 'Fraza {index}\u00a0od\u00a0{n}',
  }),
  inHarmony: 'Skladno',
  itWas: 'Traženi ton:\u00a0{note}',

  // ── The task, under the chip ──
  task: select({ above: 'Terca\u00a0gore', below: 'Terca\u00a0dolje' }),
  taskInLine: select({
    above: 'tercu više',
    below: 'tercu niže',
  }),
  taskSaid: 'Zadatak: pjevati {task}, {state}',
  taskState: select({
    toCome: 'na redu',
    landed: 'skladno otpjevano',
    missed: 'ton promašen',
  }),
  togetherTag: 'Zajedno',
  togetherTagSaid: 'Pjeva se zajedno, uz slušalice',

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'Ti si na redu. Otpjevaj istu frazu {task}.',
  togetherSaid: 'Zajedno. Dok Merc pjeva svoju frazu, ti pjevaj {task}.',
  inHarmonyLine: plural({
    one: 'Skladne fraze: {inHarmony} od {n}',
    few: 'Skladne fraze: {inHarmony} od {n}',
    other: 'Skladne fraze: {inHarmony} od {n}',
  }),

  hearAgain: 'Poslušaj opet',

  // ── How to sing it: the chip in the bar, and its sheet ──
  waysSaid: select({
    turns: 'Kako pjevati dvoglasje: redom',
    together: 'Kako pjevati dvoglasje: zajedno',
  }),
  ways: 'Kako pjevati\u00a0dvoglasje',
  waysKept: 'Soba pamti tvoj odabir za sljedeći\u00a0put.',
  waysGroup: 'Načini pjevanja',
  turnsChip: 'Redom',
  turnsName: 'Redom',
  turnsLine:
    'Merc otpjeva svoju frazu, onda ti svoju. Slušalice ti ne\u00a0trebaju.',
  togetherChip: 'Zajedno',
  togetherName: 'Zajedno',
  togetherLine:
    'Pjevaš dok pjeva i Merc. Stavi slušalice da mikrofon čuje samo\u00a0tebe.',

  // ── The result ──
  inHarmonyOf: plural({
    one: '{inHarmony}\u00a0od\u00a0{n}',
    few: '{inHarmony}\u00a0od\u00a0{n}',
    other: '{inHarmony}\u00a0od\u00a0{n}',
  }),
  notesAbove: plural({
    one: 'Čisti tonovi u\u00a0terci: {landed}\u00a0od\u00a0{n}',
    few: 'Čisti tonovi u\u00a0terci: {landed}\u00a0od\u00a0{n}',
    other: 'Čisti tonovi u\u00a0terci: {landed}\u00a0od\u00a0{n}',
  }),
  notesAway: plural({
    one: 'Čisti tonovi u\u00a0terci: {landed}\u00a0od\u00a0{n}',
    few: 'Čisti tonovi u\u00a0terci: {landed}\u00a0od\u00a0{n}',
    other: 'Čisti tonovi u\u00a0terci: {landed}\u00a0od\u00a0{n}',
  }),
  linesAt: 'Skladne fraze, razina\u00a0{level}',
  byLine: 'Po frazi',
  tapForBoth: 'Dodirni jednu za oba\u00a0glasa',
  lineName: 'Fraza {index}',
  rowCount: plural({
    one: '{landed}\u00a0od\u00a0{n}',
    few: '{landed}\u00a0od\u00a0{n}',
    other: '{landed}\u00a0od\u00a0{n}',
  }),
  rowSaid: plural({
    one: 'Fraza {index}, {notes}, skladno: {landed} od {n}. {action}',
    few: 'Fraza {index}, {notes}, skladno: {landed} od {n}. {action}',
    other: 'Fraza {index}, {notes}, skladno: {landed} od {n}. {action}',
  }),
  hearTwoVoices: 'Poslušaj je dvoglasno',
  playingTwoVoices: 'Upravo zvuči dvoglasno',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Tri susjedna tona. Merc prvo otpjeva svoju frazu, onda tvoju, a tek onda pjevaš\u00a0ti.',
  levelSinger:
    'Četiri tona. Merc pjeva svoju frazu, a zlatna svjetla pokazuju kuda ide\u00a0tvoja.',
  levelProfessional:
    'Pet tonova uz jedan skok, a neke fraze su tercu ispod. Svjetla se pale tek kad otpjevaš ton, a prostora oko njega je\u00a0manje.',
} satisfies Translation<HarmonyMessages>)
