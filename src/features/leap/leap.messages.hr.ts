// ============================================================
// Leap, in Croatian (hr-HR): the room, the leap's names, its lamp and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A size opens every name of a leap (`Kvinta gore`) and every sentence
// Merc says of it, so each has its capital here. The names inside a line
// (`leapInLine`) are only read aloud, where a capital is not heard. Every
// size is feminine.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMessages } from './leap.messages'

export const MESSAGES = registerCatalog('i18n:leap.hr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Kreni: poslušaj ton koji pjeva Merc, onda skoči',
  listen: 'Slušaj: pjeva Merc. Dodirni za kraj',
  nextLeap: 'Stiže sljedeći skok. Dodirni za kraj',

  // ── The chip over the stage ──
  leapOf: plural({
    one: 'Skok {index}\u00a0od\u00a0{n}',
    few: 'Skok {index}\u00a0od\u00a0{n}',
    other: 'Skok {index}\u00a0od\u00a0{n}',
  }),
  landedOn: 'Uspjelo:\u00a0{note}',
  itWas: 'Traženi ton:\u00a0{note}',

  // ── A leap's name ──
  size: select({
    'minor-third': 'Mala terca',
    'major-third': 'Velika terca',
    fourth: 'Kvarta',
    fifth: 'Kvinta',
    'minor-sixth': 'Mala seksta',
    sixth: 'Seksta',
    'major-sixth': 'Velika seksta',
    octave: 'Oktava',
  }),
  leap: select({
    'up-a': '{size}\u00a0gore',
    'up-an': '{size}\u00a0gore',
    'down-a': '{size}\u00a0dolje',
    'down-an': '{size}\u00a0dolje',
  }),
  leapInLine: select({
    'up-a': '{size} gore',
    'up-an': '{size} gore',
    'down-a': '{size} dolje',
    'down-an': '{size} dolje',
  }),

  // ── The songs that open on a leap, by its size ──
  songTitle: select({
    fourth: 'Wagnerova „Svadbena\u00a0koračnica”',
    fifth: 'Blistaj, blistaj, zvijezdo\u00a0mala',
    sixth: 'My\u00a0Bonnie',
  }),
  songShort: select({
    fourth: 'Wagnerova „Svadbena koračnica”',
    fifth: '„Blistaj, blistaj, zvijezdo mala”',
    sixth: '„My\u00a0Bonnie”',
  }),

  // ── The leap's lamp, under the chip ──
  lampSaid: 'Skok: {leap}, {state}',
  lampState: select({
    toCome: 'na redu',
    landed: 'uspio',
    missed: 'promašen',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  singSaid: 'Ti si na redu. Otpjevaj ton koji pjeva Merc, onda skoči: {leap}.',
  landedLine: plural({
    one: 'Uspjeli skokovi: {landed} od {n}',
    few: 'Uspjeli skokovi: {landed} od {n}',
    other: 'Uspjeli skokovi: {landed} od {n}',
  }),

  hearAgain: 'Poslušaj opet',

  // ── The result ──
  landedOf: plural({
    one: '{landed}\u00a0od\u00a0{n}',
    few: '{landed}\u00a0od\u00a0{n}',
    other: '{landed}\u00a0od\u00a0{n}',
  }),
  detail: 'U\u00a0prosjeku {seconds}\u00a0s',
  landedAt: 'Uspjeli skokovi, razina\u00a0{level}',
  byLeap: 'Po skoku',
  tapToHear: 'Dodirni jedan i\u00a0poslušaj\u00a0ga',
  rowCount: plural({
    one: '{landed}\u00a0od\u00a0{n}',
    few: '{landed}\u00a0od\u00a0{n}',
    other: '{landed}\u00a0od\u00a0{n}',
  }),
  rowSaid: plural({
    one: '{leap}: uspjelo {landed} od {n}. Poslušaj opet',
    few: '{leap}: uspjelo {landed} od {n}. Poslušaj opet',
    other: '{leap}: uspjelo {landed} od {n}. Poslušaj opet',
  }),
  rowSaidSong: plural({
    one: '{leap}, {song}: uspjelo {landed} od {n}. Poslušaj opet',
    few: '{leap}, {song}: uspjelo {landed} od {n}. Poslušaj opet',
    other: '{leap}, {song}: uspjelo {landed} od {n}. Poslušaj opet',
  }),

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Kvarte i kvinte prema gore. Merc pjeva oba tona i imenuje pjesmu, a ti ih\u00a0ponavljaš.',
  levelSinger:
    'Kvarte, kvinte i sekste prema gore. Merc pjeva svoj ton i imenuje pjesmu, a skok nalaziš\u00a0ti.',
  levelProfessional:
    'Od terce do oktave, gore i dolje. Merc imenuje samo interval, a prostora oko tona je\u00a0manje.',
} satisfies Translation<LeapMessages>)
