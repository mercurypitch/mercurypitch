// ============================================================
// The room a drill opens in, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DrillRoomMessages } from './drill-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-drill-room.hr', {
  // ── The head ──
  // Said of the run, under the drill's name: so it names the run.
  sealed: 'Zapečaćena kalibracija',
  help: 'O vježbi „{drill}” i njezinim postavkama',

  // ── The pill: how far the run is ──
  left: plural({
    one: 'još oko\u00a0{n}',
    few: 'još oko\u00a0{n}',
    other: 'još oko\u00a0{n}',
  }),
  track: plural({
    one: 'Mjerenje {index}\u00a0od\u00a0{n}',
    few: 'Mjerenje {index}\u00a0od\u00a0{n}',
    other: 'Mjerenje {index}\u00a0od\u00a0{n}',
  }),
  round: plural({
    one: 'Pitanje {index}\u00a0od\u00a0{n}',
    few: 'Pitanje {index}\u00a0od\u00a0{n}',
    other: 'Pitanje {index}\u00a0od\u00a0{n}',
  }),
  call: plural({
    one: 'Ritam {index}\u00a0od\u00a0{n}',
    few: 'Ritam {index}\u00a0od\u00a0{n}',
    other: 'Ritam {index}\u00a0od\u00a0{n}',
  }),
  chart: plural({
    one: 'Takt {index}\u00a0od\u00a0{n}',
    few: 'Takt {index}\u00a0od\u00a0{n}',
    other: 'Takt {index}\u00a0od\u00a0{n}',
  }),
  answered: plural({
    one: 'Odgovoreno: {n} od {total}',
    few: 'Odgovoreno: {n} od {total}',
    other: 'Odgovoreno: {n} od {total}',
  }),
  staircase: 'Stepenice dosad: {answers}, {turns}',
  staircaseStill: 'Stepenice se još nisu pomaknule',

  // ── The pads ──
  answer: 'Odgovor',
  pick: 'Tvoj odabir',
  truth: 'Rješenje',
  judged: select({
    right: '{name}. Tvoj odabir, a to je i rješenje',
    wrong: '{name}. Tvoj odabir, ali ne i rješenje',
    truth: '{name}. Rješenje',
  }),
  flat: 'sniženi stupanj\u00a0{degree}',
  sharp: 'povišeni stupanj\u00a0{degree}',
  yourPhrase: 'Tvoja fraza',
  yourRoots: 'Tvoji temeljni tonovi',

  // ── Under the mic, where an answer is sung ──
  mic: select({
    wait: 'Prvo slušaj',
    ready: 'Mikrofon je spreman',
    done: 'Mikrofon je isključen',
  }),

  // ── The row under the pads ──
  again: 'Poslušaj\u00a0opet',
  againLeft: plural({
    one: 'Poslušaj opet · još\u00a0{n}',
    few: 'Poslušaj opet · još\u00a0{n}',
    other: 'Poslušaj opet · još\u00a0{n}',
  }),
  compare: 'Usporedi',
  listening: 'Slušaj',
  yourCall: 'Ti\u00a0odlučuješ',
  nextSoon: 'Odmah nastavljamo',
  next: 'Dalje',

  // ── On the plate a run ends on ──
  whatNext: 'Što dalje',

  // ── The "?" sheet: a heading over each part of it ──
  instrument: 'Vježba',
  sound: 'Zvuk',
  click: 'Klik',
  roundTrip: 'Latencija',
  roundTripUnknown:
    'Još nije izmjerena, pa se udarci uzimaju bez\u00a0ispravka.',
  whyNoPercent: 'Zašto nema postotaka',

  // ── The sheet over a run whose sound was taken away ──
  resume: 'Nastavi',

  // ── The sheet before a calibration ──
  calibrationTerms: 'Kako radi kalibracija',
} satisfies Translation<DrillRoomMessages>)
