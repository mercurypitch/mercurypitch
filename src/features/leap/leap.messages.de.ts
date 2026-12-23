// ============================================================
// Leap, in German (de-DE): the room, the leap's names and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMessages } from './leap.messages'

export const MESSAGES = registerCatalog('i18n:leap.de', {
  // ── The mic, by its name to a screen reader ──
  start: 'Starten: Hör Mercs Ton, dann spring',
  listen: 'Hör Merc zu. Zum Stoppen tippen',
  nextLeap: 'Gleich kommt der nächste Sprung. Zum Stoppen tippen',

  // ── The chip over the stage ──
  leapOf: plural({
    one: 'Sprung {index} von {n}',
    other: 'Sprung {index} von {n}',
  }),
  landedOn: 'Getroffen: {note}',
  itWas: 'Es war {note}',

  // ── A leap's name ──
  size: select({
    'minor-third': 'kleine Terz',
    'major-third': 'große Terz',
    fourth: 'Quarte',
    fifth: 'Quinte',
    'minor-sixth': 'kleine Sexte',
    sixth: 'Sexte',
    'major-sixth': 'große Sexte',
    octave: 'Oktave',
  }),
  leap: select({
    'up-a': 'Eine {size} hinauf',
    'up-an': 'Eine {size} hinauf',
    'down-a': 'Eine {size} hinab',
    'down-an': 'Eine {size} hinab',
  }),
  leapInLine: select({
    'up-a': 'eine {size} hinauf',
    'up-an': 'eine {size} hinauf',
    'down-a': 'eine {size} hinab',
    'down-an': 'eine {size} hinab',
  }),

  // ── The songs that open on a leap, by its size ──
  songTitle: select({
    fourth: 'Treulich geführt',
    fifth: 'Morgen kommt der Weihnachtsmann',
    sixth: 'My Bonnie',
  }),
  songShort: select({
    fourth: 'Treulich geführt',
    fifth: 'Morgen kommt der Weihnachtsmann',
    sixth: 'My Bonnie',
  }),

  // ── The leap's lamp, under the chip ──
  lampSaid: 'Der Sprung: {leap}, {state}',
  lampState: select({
    toCome: 'noch zu singen',
    landed: 'getroffen',
    missed: 'nicht getroffen',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'Du bist dran. Sing Mercs Ton, dann spring {leap}.',
  landedLine: plural({
    one: '{landed} von {n} getroffen',
    other: '{landed} von {n} getroffen',
  }),

  hearAgain: 'Merc noch mal hören',

  // ── The result ──
  landedOf: plural({
    one: '{landed} von {n}',
    other: '{landed} von {n}',
  }),
  detail: 'Getroffen in {seconds}\u00a0s im Schnitt',
  landedAt: 'Sprünge getroffen auf Level {level}',
  byLeap: 'Sprünge',
  tapToHear: 'Zum Anhören auf einen tippen',
  rowCount: plural({
    one: '{landed} von {n}',
    other: '{landed} von {n}',
  }),
  rowSaid: plural({
    one: '{leap}, {landed} von {n} getroffen. Noch mal hören',
    other: '{leap}, {landed} von {n} getroffen. Noch mal hören',
  }),
  rowSaidSong: plural({
    one: '{leap}, „{song}“, {landed} von {n} getroffen. Noch mal hören',
    other: '{leap}, „{song}“, {landed} von {n} getroffen. Noch mal hören',
  }),

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Quarten und Quinten hinauf. Merc singt beide Töne und nennt den Song, dann singst du sie nach.',
  levelSinger:
    'Quarten, Quinten und Sexten hinauf. Merc singt seinen Ton und nennt den Song. Den Sprung findest du.',
  levelProfessional:
    'Von der Terz bis zur Oktave, hinauf und hinab. Merc nennt nur das Intervall, und um den Ton ist weniger Spielraum.',
} satisfies Translation<LeapMessages>)
