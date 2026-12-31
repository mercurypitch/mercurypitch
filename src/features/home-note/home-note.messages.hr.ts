// ============================================================
// Home note, in Croatian (hr-HR): the room, its lamps and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Home is `dom`, and as a thing to sing `domaći ton`; the way there is
// `kući`. `Tonalitet` and `dom` are both masculine, so one participle
// serves the two on a key's lamp.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeNoteMessages } from './home-note.messages'

export const MESSAGES = registerCatalog('i18n:home-note.hr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Kreni: poslušaj bend, onda otpjevaj domaći ton',
  listenBand: 'Slušaj bend. Dodirni za kraj',
  nextKey: 'Stiže sljedeći tonalitet. Dodirni za kraj',

  // ── The chip over the stage ──
  keyOf: plural({
    one: 'Tonalitet {index}\u00a0od\u00a0{n}',
    few: 'Tonalitet {index}\u00a0od\u00a0{n}',
    other: 'Tonalitet {index}\u00a0od\u00a0{n}',
  }),
  home: 'Dom:\u00a0{note}',
  homeWas: 'Dom je bio\u00a0{note}',

  // ── The chords' lamps, under the chip, to a screen reader ──
  chordsSaid: 'Akordi koje svira bend: {chords}',
  chordLamp: '{chord} {state}',
  chord: select({
    I: 'prvi stupanj',
    IV: 'četvrti stupanj',
    V: 'peti stupanj',
  }),
  chordState: select({
    toCome: 'na čekanju',
    playing: 'upravo zvuči',
    played: 'odsviran',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  bandSaid: plural({
    one: 'Tonalitet {index} od {n}. Slušaj bend.',
    few: 'Tonalitet {index} od {n}. Slušaj bend.',
    other: 'Tonalitet {index} od {n}. Slušaj bend.',
  }),
  singSaid: 'Ti si na redu. Otpjevaj domaći ton.',
  foundLine: plural({
    one: 'Pronađeno: {found} od {n}',
    few: 'Pronađeno: {found} od {n}',
    other: 'Pronađeno: {found} od {n}',
  }),

  hearAgain: 'Poslušaj bend\u00a0opet',

  // ── The result ──
  foundOf: plural({
    one: '{found}\u00a0od\u00a0{n}',
    few: '{found}\u00a0od\u00a0{n}',
    other: '{found}\u00a0od\u00a0{n}',
  }),
  detail: 'U\u00a0prosjeku {seconds}\u00a0s',
  foundAt: 'Pronađeni tonaliteti, razina\u00a0{level}',
  keysSaid:
    'Tonaliteti ovog kruga. Dodirni jedan i poslušaj opet njegov uvod i domaći ton',
  keySaid: select({
    found: 'Tonalitet {index}, dom {note}, pronađen. Poslušaj ga opet',
    missed: 'Tonalitet {index}, dom {note}, promašen. Poslušaj ga opet',
  }),
  sharpNote: '{letter} povisilica {octave}',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Četiri akorda, a onda Merc pjeva domaći ton. Ponovi ga, u bilo kojoj oktavi: oko tona imaš više\u00a0prostora.',
  levelSinger:
    'Tri akorda koja vuku kući, a onda si ti na redu. Nitko ne pjeva ton prije\u00a0tebe.',
  levelProfessional: 'Samo dva akorda i manje prostora oko domaćeg\u00a0tona.',
} satisfies Translation<HomeNoteMessages>)
