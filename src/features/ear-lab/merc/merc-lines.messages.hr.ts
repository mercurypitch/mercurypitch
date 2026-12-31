// ============================================================
// Merc's lines in the Ear Lab, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// He says what happened with the thing as the subject: `Zvuk je prekinut`,
// `Iza tebe su tri pitanja`. A count of questions, rhythms or bars agrees
// with its noun, and no sentence ends on a bare figure, which would read as
// an ordinal.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MercLinesMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:ear-merc-lines.hr', {
  // ── Merc over the bench: one line, tied to the one filled button ──
  newHere: 'Prvi put ovdje? Kreni s\u00a0tri vježbe za\u00a0danas.',
  drillsLeft: select({
    '1': 'Još jedna: „{drill}”.',
    '2': 'Još dvije. Sljedeća: „{drill}”?',
    '3': 'Danas tri kratke. Prva: „{drill}”?',
  }),
  doneForToday: 'Za danas gotovo. Postaje ostaju otvorene.',

  // ── The bench's headline before anything is measured ──
  noReadings: 'Još nema očitanja.',
  firstThree: 'Prva stižu s\u00a0današnje tri\u00a0vježbe.',

  // ── Under the glass ──
  glassEmpty:
    'Zapečaćena kalibracija ostavlja crtu na stupcu: tvoj Mercury\u00a0Index.',
  glassSealed: 'Zapečaćen {date}',
  glassNotSealed: 'Još nije zapečaćen',
  glassEstimate: 'procjena iz vježbanja {estimate}, nije\u00a0zapečaćena',

  // ── The bench's one filled button: the next of today's three ──
  startWith: 'Kreni s\u00a0vježbom „{drill}”',
  start: 'Kreni s\u00a0vježbom „{drill}”',
  shortRun: 'kratki krug',

  // ── Beside "Today", and on the day's close ──
  benchDays: ordinal({ other: '{n}.\u00a0dan vježbanja' }),

  // ── The Ear Report, where it is offered ──
  earReport: 'Izvješće o\u00a0slušanju',
  reportLine:
    'Koji ti se zvukovi miješaju i\u00a0što se s\u00a0vremenom\u00a0pomaknulo.',

  // ── The kind of run, under the drill's name ──
  mode: select({
    practice: 'krug za\u00a0vježbu',
    rated: 'krug za\u00a0rejting',
    short: 'današnji kratki\u00a0krug',
    sealed: 'zapečaćena\u00a0kalibracija',
  }),

  // ── The row under the answers ──
  playsOnce: select({
    rated: 'U krugu za rejting slušaš\u00a0jednom.',
    sealed: 'U kalibraciji slušaš\u00a0jednom.',
  }),
  replaysAfter: 'Prvo odgovori pa slušaj\u00a0ponovo.',

  // ── Compare, after a miss ──
  compare: 'Usporedi: {answer}, zatim tvoj odgovor, {pick}',
  compareHint: '„Usporedi” pušta oba odgovora, jedan za drugim.',

  // ── Closing a run before its end ──
  endRunAsk: 'Prekinuti krug?',
  endRun: 'Prekini krug',
  keepGoing: 'Samo dalje',
  turnsIn: select({
    '1': 'Stepenice su dosad jednom promijenile smjer.',
    '2': 'Stepenice su dosad dvaput promijenile smjer.',
    '3': 'Stepenice su dosad triput promijenile smjer.',
    '4': 'Stepenice su dosad četiri puta promijenile smjer.',
    '5': 'Stepenice su dosad pet puta promijenile smjer.',
    '6': 'Stepenice su dosad šest puta promijenile smjer.',
    '7': 'Stepenice su dosad sedam puta promijenile smjer.',
    '8': 'Stepenice su dosad osam puta promijenile smjer.',
  }),
  turnsInMany: plural({
    one: 'Stepenice su dosad {n}\u00a0put promijenile smjer.',
    few: 'Stepenice su dosad {n}\u00a0puta promijenile smjer.',
    other: 'Stepenice su dosad {n}\u00a0puta promijenile smjer.',
  }),
  questionsIn: select({
    '1': 'Iza tebe je jedno pitanje.',
    '2': 'Iza tebe su dva pitanja.',
    '3': 'Iza tebe su tri pitanja.',
    '4': 'Iza tebe su četiri pitanja.',
    '5': 'Iza tebe je pet pitanja.',
    '6': 'Iza tebe je šest pitanja.',
    '7': 'Iza tebe je sedam pitanja.',
    '8': 'Iza tebe je osam pitanja.',
    '9': 'Iza tebe je devet pitanja.',
    '10': 'Iza tebe je deset pitanja.',
    '11': 'Iza tebe je jedanaest pitanja.',
    '12': 'Iza tebe je dvanaest pitanja.',
  }),
  questionsInMany: plural({
    one: 'Iza tebe je {n}\u00a0pitanje.',
    few: 'Iza tebe su {n}\u00a0pitanja.',
    other: 'Iza tebe je {n}\u00a0pitanja.',
  }),
  roundsIn: select({
    '1': 'Iza tebe je jedno pitanje.',
    '2': 'Iza tebe su dva pitanja.',
    '3': 'Iza tebe su tri pitanja.',
    '4': 'Iza tebe su četiri pitanja.',
    '5': 'Iza tebe je pet pitanja.',
    '6': 'Iza tebe je šest pitanja.',
    '7': 'Iza tebe je sedam pitanja.',
    '8': 'Iza tebe je osam pitanja.',
    '9': 'Iza tebe je devet pitanja.',
    '10': 'Iza tebe je deset pitanja.',
    '11': 'Iza tebe je jedanaest pitanja.',
    '12': 'Iza tebe je dvanaest pitanja.',
  }),
  roundsInMany: plural({
    one: 'Iza tebe je {n}\u00a0pitanje.',
    few: 'Iza tebe su {n}\u00a0pitanja.',
    other: 'Iza tebe je {n}\u00a0pitanja.',
  }),
  callsIn: select({
    '1': 'Iza tebe je jedan ritam.',
    '2': 'Iza tebe su dva ritma.',
    '3': 'Iza tebe su tri ritma.',
    '4': 'Iza tebe su četiri ritma.',
    '5': 'Iza tebe je pet ritmova.',
    '6': 'Iza tebe je šest ritmova.',
    '7': 'Iza tebe je sedam ritmova.',
    '8': 'Iza tebe je osam ritmova.',
    '9': 'Iza tebe je devet ritmova.',
    '10': 'Iza tebe je deset ritmova.',
    '11': 'Iza tebe je jedanaest ritmova.',
    '12': 'Iza tebe je dvanaest ritmova.',
  }),
  callsInMany: plural({
    one: 'Iza tebe je {n}\u00a0ritam.',
    few: 'Iza tebe su {n}\u00a0ritma.',
    other: 'Iza tebe je {n}\u00a0ritmova.',
  }),
  chartsIn: select({
    '1': 'Iza tebe je jedan takt.',
    '2': 'Iza tebe su dva takta.',
    '3': 'Iza tebe su tri takta.',
    '4': 'Iza tebe su četiri takta.',
    '5': 'Iza tebe je pet taktova.',
    '6': 'Iza tebe je šest taktova.',
    '7': 'Iza tebe je sedam taktova.',
    '8': 'Iza tebe je osam taktova.',
    '9': 'Iza tebe je devet taktova.',
    '10': 'Iza tebe je deset taktova.',
    '11': 'Iza tebe je jedanaest taktova.',
    '12': 'Iza tebe je dvanaest taktova.',
  }),
  chartsInMany: plural({
    one: 'Iza tebe je {n}\u00a0takt.',
    few: 'Iza tebe su {n}\u00a0takta.',
    other: 'Iza tebe je {n}\u00a0taktova.',
  }),
  nothingKept:
    'Ništa iz ovog kruga neće se spremiti, a kartica „Danas” ostat će kakva je\u00a0bila.',

  // ── The sound taken away in the middle of a run ──
  soundStopped: 'Zvuk je prekinut',
  stopCause: select({
    headphones: 'Slušalice više nisu povezane',
    route: 'Zvuk je prešao na drugi izlaz',
    away: 'Aplikacija je bila u\u00a0pozadini',
    interrupted: 'Uključio se drugi zvuk',
  }),
  runPaused: 'krug je\u00a0pauziran',
  waiting: select({
    pair: 'Čekam te. Ovaj par čuješ opet, od početka.',
    one: 'Čekam te. Ovo pitanje čuješ opet, od početka.',
    kept: 'Čekam te. Ništa nije izgubljeno.',
  }),
  answersKept: 'Dosadašnji odgovori ostaju.',
  onSpeaker:
    '„Nastavi” pušta zvuk na zvučnik; sa slušalicama je očitanje\u00a0vjernije.',

  // ── A calibration, before it starts ──
  calibrationSub: 'Zapečaćena. Samo ona ostavlja crtu na\u00a0stupcu.',
  quietSpot: select({
    pair: 'Nađi tiho mjesto. Svaki par čuješ jednom.',
    question: 'Nađi tiho mjesto. Svako pitanje čuješ jednom.',
  }),
  staircasesHead: 'Tri mjerenja, s izmiješanim\u00a0pitanjima',
  staircasesLine: 'Oko 50\u00a0pitanja, oko tri\u00a0minute',
  onceHead: 'Bez pomoći, bez ponovnog slušanja prije\u00a0odgovora',
  onceLine: select({
    pair: 'Nakon odgovora par možeš poslušati\u00a0opet.',
    question: 'Nakon odgovora pitanje možeš poslušati\u00a0opet.',
  }),
  headphonesHead: 'Slušalice pomažu',
  headphonesLine: 'Mali zvučnik zamagljuje najfinije\u00a0razlike.',
  marksHead: 'Ostavlja crtu na\u00a0stupcu',
  marksLine: 'Pečat pokazuje gdje si\u00a0sada.',
  marksLineFrom:
    'Procjena iz vježbanja je {estimate}, a pečat pokazuje gdje si\u00a0sada.',
  stopHead: 'Stani kad god\u00a0želiš',
  stopLine: 'Do kraja se ništa ne sprema. Stupac ostaje bez\u00a0oznake.',
  stopLineAt:
    'Do kraja se ništa ne sprema. Crta na {index} ostaje gdje\u00a0je.',
  notNow: 'Ne sada',
  beginCalibration: 'Kalibriraj',

  // ── On a plate: what the number means ──
  meaning: select({
    home: 'Koliko sigurno čuješ gdje je ton u\u00a0tonalitetu.',
    gravity: 'Koliko sigurno čuješ gdje je bilo koji od dvanaest\u00a0tonova.',
    'the-pull': 'Koliko sigurno osjećaš kamo ton\u00a0teži.',
    cadence: 'Koliko sigurno prepoznaješ progresiju po\u00a0sluhu.',
    bassline: 'Koliko sigurno pratiš temeljne tonove ispod\u00a0pjesme.',
    leap: 'Koliko sigurno imenuješ razmak između dva\u00a0tona.',
    contour: 'Koliko sigurno čuješ kamo ide\u00a0melodija.',
    echo: 'Koliko sigurno pamtiš i ponavljaš\u00a0frazu.',
    stack: 'Koliko sigurno prepoznaješ vrstu\u00a0akorda.',
    pulse: 'Koliko točno ponavljaš\u00a0ritam.',
    chart: 'Koliko točno kuckaš zapisani\u00a0ritam.',
    subdivide: 'Koliko sigurno prepoznaješ\u00a0mjeru.',
  }),
  indexMeaning: 'Tvoj sluh, u broju koji ti ne može\u00a0laskati.',

  // ── A number against the one before ──
  // Beside a count of notes alone.
  higherIsBetter: 'što više, to\u00a0bolje',
  firstReadingHere: 'Tvoje prvo očitanje\u00a0ovdje',
  compared: select({
    same: 'Isto kao prošli put ({reading})',
    finer: 'Finije nego prošli put ({reading})',
    coarser: 'Manje fino nego prošli put ({reading})',
    more: 'Više nego prošli put ({reading})',
    fewer: 'Manje nego prošli put ({reading})',
  }),
  moved: select({
    up: 'Za {by} više (prije {before})',
    down: 'Za {by} manje (prije {before})',
    same: 'Isto kao prije ({before})',
  }),
  // The day in the genitive is the day of the mark before: `nego 1. stu`.
  sealedMoved: select({
    up: 'Za {by} više nego {date} ({before})',
    down: 'Za {by} manje nego {date} ({before})',
    same: 'Isto kao {date} ({before})',
  }),
  firstMark: 'Prva crta na stupcu',
  sealedSmallPrint:
    'Vježbanje pomiče blijedu crtu. Ova ostaje do sljedeće\u00a0kalibracije.',

  // ── A run, counted ──
  // The four that say how many answers were right agree with `odgovor`.
  named: plural({
    one: '{n}\u00a0točan',
    few: '{n}\u00a0točna',
    other: '{n}\u00a0točnih',
  }),
  tapped: plural({
    one: '{n}\u00a0točan',
    few: '{n}\u00a0točna',
    other: '{n}\u00a0točnih',
  }),
  sang: plural({
    one: '{n}\u00a0točan',
    few: '{n}\u00a0točna',
    other: '{n}\u00a0točnih',
  }),
  tappedBackClean: plural({
    one: '{n}\u00a0bez promašaja',
    few: '{n}\u00a0bez promašaja',
    other: '{n}\u00a0bez promašaja',
  }),
  tappedClean: plural({
    one: '{n}\u00a0bez promašaja',
    few: '{n}\u00a0bez promašaja',
    other: '{n}\u00a0bez promašaja',
  }),
  questions: plural({
    one: '{n}\u00a0pitanje',
    few: '{n}\u00a0pitanja',
    other: '{n}\u00a0pitanja',
  }),
  turns: plural({
    one: '{n}\u00a0obrat',
    few: '{n}\u00a0obrata',
    other: '{n}\u00a0obrata',
  }),
  noReplays: 'bez ponovnog slušanja',
  replays: plural({
    one: '{n}\u00a0ponovno slušanje',
    few: '{n}\u00a0ponovna slušanja',
    other: '{n}\u00a0ponovnih slušanja',
  }),
  trackNoReading: 'bez očitanja',

  // ── Where it slipped ──
  missedOnce: '1\u00a0promašaj, na\u00a0{level}',
  missesAbove: plural({
    one: '{n}\u00a0promašaj, nijedan iznad\u00a0{level}',
    few: '{n}\u00a0promašaja, nijedan iznad\u00a0{level}',
    other: '{n}\u00a0promašaja, nijedan iznad\u00a0{level}',
  }),
  missesBelow: plural({
    one: '{n}\u00a0promašaj, nijedan ispod\u00a0{level}',
    few: '{n}\u00a0promašaja, nijedan ispod\u00a0{level}',
    other: '{n}\u00a0promašaja, nijedan ispod\u00a0{level}',
  }),
  times: select({
    '1': 'jednom',
    '2': 'dvaput',
    '3': 'triput',
    '4': 'četiri puta',
    '5': 'pet puta',
    '6': 'šest puta',
    '7': 'sedam puta',
    '8': 'osam puta',
    '9': 'devet puta',
    '10': 'deset puta',
    '11': 'jedanaest puta',
    '12': 'dvanaest puta',
  }),
  timesMany: plural({
    one: '{n}\u00a0put',
    few: '{n}\u00a0puta',
    other: '{n}\u00a0puta',
  }),
  slipped: select({
    '1': 'Jednom ti „{expected}” zvuči kao {answered}.',
    '2': 'Dvaput ti „{expected}” zvuči kao {answered}.',
    '3': 'Triput ti „{expected}” zvuči kao {answered}.',
    '4': 'Četiri puta ti „{expected}” zvuči kao {answered}.',
    '5': 'Pet puta ti „{expected}” zvuči kao {answered}.',
    '6': 'Šest puta ti „{expected}” zvuči kao {answered}.',
    '7': 'Sedam puta ti „{expected}” zvuči kao {answered}.',
    '8': 'Osam puta ti „{expected}” zvuči kao {answered}.',
    '9': 'Devet puta ti „{expected}” zvuči kao {answered}.',
    '10': 'Deset puta ti „{expected}” zvuči kao {answered}.',
    '11': 'Jedanaest puta ti „{expected}” zvuči kao {answered}.',
    '12': 'Dvanaest puta ti „{expected}” zvuči kao {answered}.',
  }),
  slippedMany: plural({
    one: '{n}\u00a0put ti „{expected}” zvuči kao {answered}.',
    few: '{n}\u00a0puta ti „{expected}” zvuči kao {answered}.',
    other: '{n}\u00a0puta ti „{expected}” zvuči kao {answered}.',
  }),

  // ── Merc, beside a plate ──
  nothingToRead: 'Još nema očitanja. Kreni opet kad god želiš.',
  read: select({
    first: '{reading}. Prvo očitanje.',
    steady: '{reading}. Bez promjene.',
    finer: '{reading}. Finije nego prošli put.',
    more: '{reading}. Više nego prošli put.',
    worse: '{reading}. Jedan krug govori malo, važan je trend.',
  }),
  nothingKeptYet: 'Ništa nije spremljeno. Kreni opet kad god želiš.',
  rated: select({
    up: '{rating}, za {by} više.',
    down: '{rating}, za {by} manje. Malo gore, malo dolje.',
    same: '{rating}, bez promjene.',
  }),
  glassMarked: 'Na {index} stoji nova crta.',

  // ── A practice on one slip ──
  practise: 'Vježbaj: „{expected}” i „{answered}”',
  onlyThese: 'Ovaj put samo „{first}” i „{second}”. Imenuj ono što čuješ.',
  tally: plural({
    one: '{right}\u00a0od\u00a0{n}\u00a0točno.',
    few: '{right}\u00a0od\u00a0{n}\u00a0točno.',
    other: '{right}\u00a0od\u00a0{n}\u00a0točno.',
  }),
  tallyClean: plural({
    one: '{right}\u00a0od\u00a0{n}, bez\u00a0promašaja.',
    few: '{right}\u00a0od\u00a0{n}, bez\u00a0promašaja.',
    other: '{right}\u00a0od\u00a0{n}, bez\u00a0promašaja.',
  }),
  // `{drill}` can be a faculty's name, `Funkcija`, or a plural one,
  // `Akordi`: it stands behind the colon, with no verb of its own.
  untouched: 'Rejting ostaje isti: {drill}, {rating}',
  untouchedSet: 'Rejting ostaje isti: {drill}, ovaj izbor, {rating}',
  untouchedVoice: 'Rejting s mikrofonom ostaje isti: {rating}',
  untouchedVoiceSet: 'Rejting s mikrofonom za ovaj izbor ostaje isti: {rating}',
} satisfies Translation<MercLinesMessages>)
