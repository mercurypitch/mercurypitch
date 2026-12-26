// ============================================================
// The drill room, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The strip over the ladder is `La tua risposta`, as ear-stage.messages.it.ts
// names it to a screen reader.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DrillRoomMessages } from './drill-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-drill-room.it', {
  // ── The head ──
  sealed: 'Sigillata',
  help: 'Informazioni sulla prova “{drill}” e impostazioni',

  // ── The pill: how far the run is ──
  left: plural({
    one: 'resta circa\u00a0{n}',
    many: 'restano circa\u00a0{n}',
    other: 'restano circa\u00a0{n}',
  }),
  track: plural({
    one: 'Traccia {index}\u00a0di\u00a0{n}',
    many: 'Traccia {index}\u00a0di\u00a0{n}',
    other: 'Traccia {index}\u00a0di\u00a0{n}',
  }),
  round: plural({
    one: 'Domanda {index}\u00a0di\u00a0{n}',
    many: 'Domanda {index}\u00a0di\u00a0{n}',
    other: 'Domanda {index}\u00a0di\u00a0{n}',
  }),
  call: plural({
    one: 'Ritmo {index}\u00a0di\u00a0{n}',
    many: 'Ritmo {index}\u00a0di\u00a0{n}',
    other: 'Ritmo {index}\u00a0di\u00a0{n}',
  }),
  chart: plural({
    one: 'Battuta {index}\u00a0di\u00a0{n}',
    many: 'Battuta {index}\u00a0di\u00a0{n}',
    other: 'Battuta {index}\u00a0di\u00a0{n}',
  }),
  answered: plural({
    one: '{n}\u00a0risposta su\u00a0{total}',
    many: '{n}\u00a0di risposte su\u00a0{total}',
    other: '{n}\u00a0risposte su\u00a0{total}',
  }),
  staircase: 'La scalinata finora: {answers}, {turns}',
  staircaseStill: 'La scalinata non si è ancora mossa',

  // ── The pads ──
  answer: 'Risposta',
  // `La tua scelta` is wider than a pad of four.
  pick: 'Tua scelta',
  truth: 'Soluzione',
  judged: select({
    right: '{name}. La tua scelta, ed è la soluzione',
    wrong: '{name}. La tua scelta, ma non è la soluzione',
    truth: '{name}. La soluzione',
  }),
  flat: '{degree} bemolle',
  sharp: '{degree} diesis',
  yourPhrase: 'La tua risposta',
  yourRoots: 'Le tue fondamentali',

  // ── Under the mic, where an answer is sung ──
  mic: select({
    wait: 'Prima ascolta',
    ready: 'Microfono pronto',
    done: 'Microfono spento',
  }),

  // ── The row under the pads ──
  again: 'Riascolta',
  againLeft: plural({
    one: 'Riascolta · ne resta {n}',
    many: 'Riascolta · ne restano {n}',
    other: 'Riascolta · ne restano {n}',
  }),
  compare: 'Confronta',
  listening: 'Ascolta',
  yourCall: 'Decidi tu',
  nextSoon: 'Si continua tra un momento',
  next: 'Avanti',

  // ── On the plate a run ends on ──
  whatNext: 'Che cosa fare adesso',

  // ── The "?" sheet: a heading over each part of it ──
  instrument: 'La prova',
  sound: 'Suono',
  click: 'Il clic',
  roundTrip: 'Andata e ritorno',
  roundTripUnknown:
    'Non ancora misurata: i colpi valgono così come\u00a0arrivano.',
  whyNoPercent: 'Perché non c’è una\u00a0percentuale',

  // ── The sheet over a run whose sound was taken away ──
  resume: 'Riprendi',

  // ── The sheet before a calibration ──
  calibrationTerms: 'Come funziona la calibrazione',
} satisfies Translation<DrillRoomMessages>)
