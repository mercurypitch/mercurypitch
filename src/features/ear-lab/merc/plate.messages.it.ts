// ============================================================
// The Ear Lab's plates, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A run is `la sessione`, a reading `il risultato`, a rating `la valutazione`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPlateMessages } from './plate.messages'

export const MESSAGES = registerCatalog('i18n:ear-plate.it', {
  // ── The head: what the number is ──
  reading: 'Risultato',
  stopped: 'Interrotta',
  practice: 'Allenamento',
  sealedReading: 'Il risultato sigillato',

  // ── The badge beside it: what the run was ──
  run: select({
    sealed: 'Calibrazione sigillata',
    short: 'Provvisorio · sessione breve',
    provisional: 'Allenamento · provvisorio',
    practice: 'Allenamento',
    today: 'Sessione breve di oggi',
    rated: 'Vale per la valutazione',
    pair: 'Non vale per la valutazione',
  }),

  // ── Under the number ──
  higherIsSurer: 'più\u00a0alta, più\u00a0sicura',
  ofRounds: plural({
    one: 'su\u00a0{n}',
    many: 'su\u00a0{n}',
    other: 'su\u00a0{n}',
  }),
  against: '{first} e {second}',
  facultySealed: '{faculty}, risultato sigillato: {reading}',
  tracks: 'Tracce {tracks}',

  // ── The run's answers, a dot each ──
  roundByRound: 'Domanda per domanda',
  // A comma, for The Pull's round has a colon of its own.
  dot: select({
    right: '{round}, risposta giusta',
    skipped: '{round}, domanda saltata',
    missed: '{round}, risposta sbagliata',
  }),

  // ── Where it slipped ──
  // Over all of them, so not `Primo intoppo`.
  whereItSlipped: 'Gli intoppi',
  heardAs: '{expected}: hai sentito {answered}',

  // ── Lines under the number ──
  stoppedEarly:
    'Sessione interrotta prima della prima risposta. Non lascia alcun\u00a0segno.',
  settling: plural({
    one: 'Provvisoria: serve ancora {n}\u00a0risposta',
    many: 'Provvisoria: servono ancora {n}\u00a0di risposte',
    other: 'Provvisoria: servono ancora {n}\u00a0risposte',
  }),
  settlingCalls: plural({
    one: 'Provvisoria: serve ancora {n}\u00a0ritmo',
    many: 'Provvisoria: servono ancora {n}\u00a0di ritmi',
    other: 'Provvisoria: servono ancora {n}\u00a0ritmi',
  }),
  settlingCharts: plural({
    one: 'Provvisoria: serve ancora {n}\u00a0battuta',
    many: 'Provvisoria: servono ancora {n}\u00a0di battute',
    other: 'Provvisoria: servono ancora {n}\u00a0battute',
  }),

  // ── What next: the buttons under the plate ──
  nextForToday: 'La prossima di oggi: {drill}',
  seeTheDay: 'Guarda la giornata',
  runAgain: 'Ricomincia',
  calibrateName: 'Calibra: una sessione sigillata, circa 50 domande',
  whatIndexCounts: 'Che cosa misura il Mercury\u00a0Index',
  doneBack: select({
    today: 'Fine, torna a “Oggi”',
    station: 'Fine, torna alla postazione',
    bench: 'Fine, torna al banco di lavoro',
  }),
} satisfies Translation<EarPlateMessages>)
