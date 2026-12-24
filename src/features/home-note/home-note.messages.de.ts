// ============================================================
// Home note, in German (de-DE): the room, its lamps and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeNoteMessages } from './home-note.messages'

export const MESSAGES = registerCatalog('i18n:home-note.de', {
  // ── The mic, by its name to a screen reader ──
  start: 'Starten: Hör der Band zu und sing dann den Zuhause-\u2060Ton',
  listenBand: 'Hör der Band zu. Zum Stoppen tippen',
  nextKey: 'Gleich kommt die nächste Tonart. Zum Stoppen tippen',

  // ── The chip over the stage ──
  keyOf: plural({
    one: 'Tonart {index} von {n}',
    other: 'Tonart {index} von {n}',
  }),
  home: 'Zuhause: {note}',
  homeWas: 'Der Zuhause-\u2060Ton war {note}',

  // ── The chords' lamps, under the chip, to a screen reader ──
  chordsSaid: 'Die Akkorde der Band: {chords}',
  chordLamp: '{chord} {state}',
  // A bare `die Eins` would be the best mark at school.
  chord: select({
    I: 'die erste Stufe',
    IV: 'die vierte Stufe',
    V: 'die fünfte Stufe',
  }),
  chordState: select({
    toCome: 'kommt noch',
    playing: 'klingt gerade',
    played: 'ist verklungen',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  // A colon after the count: `6.` would be read as "sixth".
  bandSaid: plural({
    one: 'Tonart {index} von {n}: Hör der Band zu.',
    other: 'Tonart {index} von {n}: Hör der Band zu.',
  }),
  singSaid: 'Du bist dran. Sing den Zuhause-\u2060Ton.',
  foundLine: plural({
    one: '{found} von {n} gefunden',
    other: '{found} von {n} gefunden',
  }),

  hearAgain: 'Die Band noch mal hören',

  // ── The result ──
  foundOf: plural({
    one: '{found} von {n}',
    other: '{found} von {n}',
  }),
  detail: 'Gefunden in {seconds}\u00a0s im Schnitt',
  foundAt: 'Tonarten gefunden auf Level {level}',
  keysSaid:
    'Die Tonarten der Runde. Tippe auf eine, um ihr Intro und ihren Zuhause-\u2060Ton noch mal zu hören',
  keySaid: select({
    found: 'Tonart {index}, Zuhause {note}, gefunden. Noch mal hören',
    missed: 'Tonart {index}, Zuhause {note}, nicht gefunden. Noch mal hören',
  }),
  sharpNote: '{letter} Kreuz {octave}',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Vier Akkorde, dann singt Merc den Zuhause-\u2060Ton. Sing ihn nach, egal in welcher Oktave, mit Spielraum um den Ton.',
  levelSinger:
    'Drei Akkorde, die nach Hause streben, dann bist du dran. Niemand singt dir den Ton vor.',
  levelProfessional:
    'Nur zwei Akkorde und weniger Spielraum um den Zuhause-\u2060Ton.',
} satisfies Translation<HomeNoteMessages>)
