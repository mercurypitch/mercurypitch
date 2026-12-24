// ============================================================
// The drill room, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A round is a `Frage`, in Pulse a `Rhythmus` and in The Chart a `Takt`; a
// calibration's track is a `Spur`. The three buttons after a miss share one
// row, and `Vergleichen` takes the most of it, so `Hear it again` is `Noch
// mal`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DrillRoomMessages } from './drill-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-drill-room.de', {
  // ── The head ──
  sealed: 'Versiegelt',
  help: 'Über „{drill}“ und die Einstellungen dazu',

  // ── The pill: how far the run is ──
  left: plural({ one: 'noch etwa {n}', other: 'noch etwa {n}' }),
  track: plural({
    one: 'Spur {index} von {n}',
    other: 'Spur {index} von {n}',
  }),
  round: plural({
    one: 'Frage {index} von {n}',
    other: 'Frage {index} von {n}',
  }),
  call: plural({
    one: 'Rhythmus {index} von {n}',
    other: 'Rhythmus {index} von {n}',
  }),
  chart: plural({
    one: 'Takt {index} von {n}',
    other: 'Takt {index} von {n}',
  }),
  answered: plural({
    one: '{n} von {total} beantwortet',
    other: '{n} von {total} beantwortet',
  }),
  staircase: 'Die Treppe bisher: {answers}, {turns}',
  staircaseStill: 'Die Treppe hat sich noch nicht bewegt',

  // ── The pads ──
  answer: 'Antwort',
  pick: 'Deine Wahl',
  truth: 'Die Lösung',
  judged: select({
    right: '{name}. Deine Wahl und die Lösung',
    wrong: '{name}. Deine Wahl, nicht die Lösung',
    truth: '{name}. Die Lösung',
  }),
  flat: 'Be {degree}',
  sharp: 'Kreuz {degree}',
  yourPhrase: 'Deine Phrase',
  yourRoots: 'Deine Grundtöne',

  // ── Under the mic, where an answer is sung ──
  mic: select({
    wait: 'Hör erst zu',
    ready: 'Bereit',
    done: 'Mikrofon geschlossen',
  }),

  // ── The row under the pads ──
  again: 'Noch mal',
  againLeft: plural({
    one: 'Noch mal · {n} übrig',
    other: 'Noch mal · {n} übrig',
  }),
  compare: 'Vergleichen',
  listening: 'Hör zu',
  yourCall: 'Du bist dran',
  nextSoon: 'Gleich geht es weiter',
  next: 'Weiter',

  // ── On the plate a run ends on ──
  whatNext: 'Wie es weitergeht',

  // ── The "?" sheet: a heading over each part of it ──
  instrument: 'Die Übung',
  sound: 'Ton',
  click: 'Der Klick',
  roundTrip: 'Hin und zurück',
  roundTripUnknown: 'Noch nicht gemessen: Deine Schläge zählen ohne Abzug.',
  whyNoPercent: 'Warum es keine Prozente gibt',

  // ── The sheet over a run whose sound was taken away ──
  resume: 'Fortsetzen',

  // ── The sheet before a calibration ──
  calibrationTerms: 'Wie die Kalibrierung abläuft',
} satisfies Translation<DrillRoomMessages>)
