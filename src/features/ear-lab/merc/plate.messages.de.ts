// ============================================================
// The plates of the Ear Lab, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// One answer given for another `klang wie` the other, as in Merc's own lines,
// and where a run slipped is `Wo es hakte`: neither blames anybody. The two
// names stand larger than the words between them, so they need no quotes.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPlateMessages } from './plate.messages'

export const MESSAGES = registerCatalog('i18n:ear-plate.de', {
  // ── The head: what the number is ──
  reading: 'Messwert',
  stopped: 'Gestoppt',
  practice: 'Übungsrunde',
  sealedReading: 'Der versiegelte Messwert',

  // ── The badge beside it: what the run was ──
  run: select({
    sealed: 'Versiegelte Kalibrierung',
    short: 'Vorläufig · Kurzrunde',
    provisional: 'Übungsrunde · vorläufig',
    practice: 'Übungsrunde',
    today: 'Heutige Kurzrunde',
    rated: 'Wertungsrunde',
    pair: 'Ohne Wertung',
  }),

  // ── Under the number ──
  higherIsSurer: 'höher ist sicherer',
  ofRounds: plural({ one: 'von {n}', other: 'von {n}' }),
  against: '{first} gegen {second}',
  facultySealed: '{faculty}, versiegelt: {reading}',
  tracks: 'Spuren {tracks}',

  // ── The run's answers, a dot each ──
  roundByRound: 'Frage für Frage',
  dot: select({
    right: '{round}: richtig',
    skipped: '{round}: übersprungen',
    missed: '{round}: daneben',
  }),

  // ── Where it slipped ──
  whereItSlipped: 'Wo es hakte',
  heardAs: '{expected} klang wie {answered}',

  // ── Lines under the number ──
  stoppedEarly: 'Vor der ersten Antwort gestoppt. Keine Marke gesetzt.',
  settling: plural({
    one: 'Vorläufig: noch {n} Antwort, bis die Wertung steht',
    other: 'Vorläufig: noch {n} Antworten, bis die Wertung steht',
  }),
  settlingCalls: plural({
    one: 'Vorläufig: noch {n} Rhythmus, bis die Wertung steht',
    other: 'Vorläufig: noch {n} Rhythmen, bis die Wertung steht',
  }),
  settlingCharts: plural({
    one: 'Vorläufig: noch {n} Takt, bis die Wertung steht',
    other: 'Vorläufig: noch {n} Takte, bis die Wertung steht',
  }),

  // ── What next: the buttons under the plate ──
  nextForToday: 'Als Nächstes heute: {drill}',
  seeTheDay: 'Den Tag ansehen',
  runAgain: 'Noch mal',
  calibrateName: 'Kalibrieren: eine versiegelte Runde, etwa 50 Fragen',
  whatIndexCounts: 'Was für den Mercury Index zählt',
  doneBack: select({
    today: 'Fertig, zurück zu „Heute“',
    station: 'Fertig, zurück zur Station',
    bench: 'Fertig, zurück zur Werkbank',
  }),
} satisfies Translation<EarPlateMessages>)
