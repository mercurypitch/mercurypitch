// ============================================================
// The Warm-up, in Italian (it-IT): its path, its stops and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The words on the path, on Next and at the end are the glossary's short
// forms (its section 4.6).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { WarmUpMessages } from './warm-up.messages'

export const MESSAGES = registerCatalog('i18n:warm-up.it', {
  // ── The chip under the bar ──
  minutes: plural({
    one: '{n}\u00a0min',
    many: '{n}\u00a0min',
    other: '{n}\u00a0min',
  }),
  today: plural({
    one: 'Tappe di oggi:\u00a0{done}\u00a0su\u00a0{n}',
    many: 'Tappe di oggi:\u00a0{done}\u00a0su\u00a0{n}',
    other: 'Tappe di oggi:\u00a0{done}\u00a0su\u00a0{n}',
  }),
  warmedUpToday: 'Oggi hai scaldato la voce',

  // ── The path ──
  stops: 'Tappe del riscaldamento',
  song: 'Canzone',
  lipRoll: 'Labbra',
  firstNote: 'Prima nota',
  skipped: 'Tappa saltata',
  stopSaid: select({
    waiting: '{name}, in attesa',
    next: '{name}, la prossima tappa',
    done: '{name}, tappa completata',
    skipped: '{name}, tappa saltata',
  }),
  stopSaidLine: '{name}, tappa completata, {line}',

  // ── The buttons ──
  start: 'Inizia il riscaldamento',
  next: 'Poi: {name}',
  skip: 'Salta',
  skipStop: 'Salta la tappa “{name}”',
  stay: 'Resta qui',
  countdown: plural({
    one: 'Prossima tappa: {name}, tra {n}\u00a0secondo. Scegli “{stay}” per aspettare.',
    many: 'Prossima tappa: {name}, tra {n}\u00a0di secondi. Scegli “{stay}” per aspettare.',
    other:
      'Prossima tappa: {name}, tra {n}\u00a0secondi. Scegli “{stay}” per aspettare.',
  }),
  // A result brings a colon of its own (`Luce: 86%`), so the name stands
  // before a middle dot.
  card: '{name}\u00a0· {line}',
  cardSkipped: '{name}\u00a0· Tappa\u00a0saltata',
  // `Ripeti la tappa` leaves the card's line 119 px on a phone 360 px wide,
  // and `Intonate: 25 su 25` would run under it.
  again: 'Ripeti',

  // ── The end ──
  warmedUp: 'Voce scaldata',
  endSaid: plural({
    one: 'Voce scaldata. Tappe di oggi: {done} su {n}',
    many: 'Voce scaldata. Tappe di oggi: {done} su {n}',
    other: 'Voce scaldata. Tappe di oggi: {done} su {n}',
  }),
  done: 'Fine',
  // It opens the list of songs.
  sing: 'Una canzone',
  warmUpAgain: 'Ricomincia',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Onde e sirene lente con molto margine, più margine intorno alla nota tenuta, tre note lente per frase in “Eco” e la linea della prima nota fin\u00a0dall’inizio.',
  levelSinger:
    'Onde e sirene a velocità media, un vibrato leggero sulla nota tenuta, quattro note per frase in “Eco” e la prima nota a\u00a0orecchio.',
  levelProfessional:
    'Onde e sirene veloci senza note nei respiri, una nota tenuta quasi senza vibrato, cinque note veloci per frase in “Eco” e nessuna linea per la prima nota finché\u00a0non\u00a0la\u00a0trovi.',
  levelLearningNoFirstNote:
    'Onde e sirene lente con molto margine, più margine intorno alla nota tenuta e tre note lente per frase in\u00a0“Eco”.',
  levelSingerNoFirstNote:
    'Onde e sirene a velocità media, un vibrato leggero sulla nota tenuta e quattro note per frase in\u00a0“Eco”.',
  levelProfessionalNoFirstNote:
    'Onde e sirene veloci senza note nei respiri, una nota tenuta quasi senza vibrato e cinque note veloci per\u00a0frase\u00a0in\u00a0“Eco”.',
} satisfies Translation<WarmUpMessages>)
