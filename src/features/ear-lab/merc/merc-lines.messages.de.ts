// ============================================================
// Merc's lines in the Ear Lab, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A run is a `Runde` and what it counts a `Frage`, whether the drill calls it
// a round or a question. A rated run is a `Wertungsrunde`, a staircase's turn
// an `Umkehrpunkt`, and in small print a `Wende`. Where one answer stood for
// another it `klang für dich wie` the other, which blames nobody.
//
// A level comes from the code as it stands alone (`5 Töne`), so no
// preposition goes before it. The misses that are none below a level are
// Span's, whose level is how long a phrase was.

import type { Translation } from '@/lib/i18n/copy'
import { ordinal, plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MercLinesMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:ear-merc-lines.de', {
  // ── Merc over the bench ──
  newHere: 'Neu hier? Starte mit den drei Übungen von heute.',
  // What is left is told in digits: `noch eine` is one more. The name follows
  // a colon, as `„Schwebungen“?` is 123.9 px of the bubble's 115.9.
  drillsLeft: select({
    '1': 'Noch 1 Übung: {drill}.',
    '2': 'Noch 2 Übungen. Als Nächstes: {drill}?',
    '3': 'Heute drei kurze Übungen. Zuerst: {drill}?',
  }),
  doneForToday: 'Fertig für heute. Die Stationen bleiben offen.',

  // ── The bench's headline before anything is measured ──
  noReadings: 'Noch keine Messwerte.',
  firstThree: 'Die drei Übungen von heute bringen die ersten.',

  // ── Under the glass ──
  glassEmpty:
    'Eine versiegelte Kalibrierung setzt eine Marke ins Glas: deinen Mercury Index.',
  glassSealed: 'Am {date} versiegelt',
  glassNotSealed: 'Noch nicht versiegelt',
  glassEstimate: 'Schätzung aus den Übungen: {estimate}, ohne Marke',

  // ── The bench's one filled button ──
  startWith: 'Mit „{drill}“ starten',
  start: '{drill} starten',
  shortRun: 'Kurzrunde',

  // ── Beside "Today", and on the day's close ──
  benchDays: ordinal({ other: 'Werkbank, Tag {n}' }),

  // ── The Ear Report, where it is offered ──
  earReport: 'Gehörbericht',
  reportLine:
    'Was dein Gehör verwechselt und wie sich jede Fähigkeit entwickelt hat.',

  // ── The kind of run, under the drill's name ──
  mode: select({
    practice: 'Übungsrunde',
    rated: 'Wertungsrunde',
    short: 'heutige Kurzrunde',
    sealed: 'Kalibrierung',
  }),

  // ── The row under the answers ──
  playsOnce: select({
    rated: 'In Wertungsrunden nur\u00a0einmal.',
    sealed: 'Beim Kalibrieren nur\u00a0einmal.',
  }),
  replaysAfter: 'Erst antworten, dann\u00a0noch\u00a0mal.',

  // ── Compare, after a miss ──
  compare: 'Vergleichen: {answer}, dann deine Antwort: {pick}',
  compareHint: '„Vergleichen“ spielt beide nacheinander.',

  // ── Closing a run before its end ──
  endRunAsk: 'Runde beenden?',
  endRun: 'Runde beenden',
  keepGoing: 'Weitermachen',
  turnsIn: select({
    '1': 'Schon ein Umkehrpunkt.',
    '2': 'Schon zwei Umkehrpunkte.',
    '3': 'Schon drei Umkehrpunkte.',
    '4': 'Schon vier Umkehrpunkte.',
    '5': 'Schon fünf Umkehrpunkte.',
    '6': 'Schon sechs Umkehrpunkte.',
    '7': 'Schon sieben Umkehrpunkte.',
    '8': 'Schon acht Umkehrpunkte.',
  }),
  turnsInMany: plural({
    one: 'Schon {n} Umkehrpunkt.',
    other: 'Schon {n} Umkehrpunkte.',
  }),
  questionsIn: select({
    '1': 'Schon eine Frage beantwortet.',
    '2': 'Schon zwei Fragen beantwortet.',
    '3': 'Schon drei Fragen beantwortet.',
    '4': 'Schon vier Fragen beantwortet.',
    '5': 'Schon fünf Fragen beantwortet.',
    '6': 'Schon sechs Fragen beantwortet.',
    '7': 'Schon sieben Fragen beantwortet.',
    '8': 'Schon acht Fragen beantwortet.',
    '9': 'Schon neun Fragen beantwortet.',
    '10': 'Schon zehn Fragen beantwortet.',
    '11': 'Schon elf Fragen beantwortet.',
    '12': 'Schon zwölf Fragen beantwortet.',
  }),
  questionsInMany: plural({
    one: 'Schon {n} Frage beantwortet.',
    other: 'Schon {n} Fragen beantwortet.',
  }),
  roundsIn: select({
    '1': 'Schon eine Frage beantwortet.',
    '2': 'Schon zwei Fragen beantwortet.',
    '3': 'Schon drei Fragen beantwortet.',
    '4': 'Schon vier Fragen beantwortet.',
    '5': 'Schon fünf Fragen beantwortet.',
    '6': 'Schon sechs Fragen beantwortet.',
    '7': 'Schon sieben Fragen beantwortet.',
    '8': 'Schon acht Fragen beantwortet.',
    '9': 'Schon neun Fragen beantwortet.',
    '10': 'Schon zehn Fragen beantwortet.',
    '11': 'Schon elf Fragen beantwortet.',
    '12': 'Schon zwölf Fragen beantwortet.',
  }),
  roundsInMany: plural({
    one: 'Schon {n} Frage beantwortet.',
    other: 'Schon {n} Fragen beantwortet.',
  }),
  callsIn: select({
    '1': 'Schon ein Rhythmus.',
    '2': 'Schon zwei Rhythmen.',
    '3': 'Schon drei Rhythmen.',
    '4': 'Schon vier Rhythmen.',
    '5': 'Schon fünf Rhythmen.',
    '6': 'Schon sechs Rhythmen.',
    '7': 'Schon sieben Rhythmen.',
    '8': 'Schon acht Rhythmen.',
    '9': 'Schon neun Rhythmen.',
    '10': 'Schon zehn Rhythmen.',
    '11': 'Schon elf Rhythmen.',
    '12': 'Schon zwölf Rhythmen.',
  }),
  callsInMany: plural({
    one: 'Schon {n} Rhythmus.',
    other: 'Schon {n} Rhythmen.',
  }),
  chartsIn: select({
    '1': 'Schon ein Takt.',
    '2': 'Schon zwei Takte.',
    '3': 'Schon drei Takte.',
    '4': 'Schon vier Takte.',
    '5': 'Schon fünf Takte.',
    '6': 'Schon sechs Takte.',
    '7': 'Schon sieben Takte.',
    '8': 'Schon acht Takte.',
    '9': 'Schon neun Takte.',
    '10': 'Schon zehn Takte.',
    '11': 'Schon elf Takte.',
    '12': 'Schon zwölf Takte.',
  }),
  chartsInMany: plural({
    one: 'Schon {n} Takt.',
    other: 'Schon {n} Takte.',
  }),
  nothingKept:
    'Von dieser Runde wird nichts gespeichert, und „Heute“ bleibt, wie es war.',

  // ── The sound taken away in the middle of a run ──
  soundStopped: 'Der Ton wurde unterbrochen',
  stopCause: select({
    headphones: 'Kopfhörer nicht mehr verbunden',
    route: 'Der Ton läuft jetzt über einen anderen Ausgang',
    away: 'Mercury Pitch wechselte in den Hintergrund',
    interrupted: 'Etwas anderes hat den Ton übernommen',
  }),
  runPaused: 'die Runde ist pausiert',
  waiting: select({
    pair: 'Ich warte. Dieses Paar beginnt noch mal von vorn.',
    one: 'Ich warte. Diese Frage beginnt noch mal von vorn.',
    kept: 'Ich warte. Es ging nichts verloren.',
  }),
  answersKept: 'Deine Antworten bis hierher bleiben erhalten.',
  onSpeaker:
    '„Fortsetzen“ spielt über den Lautsprecher; mit Kopfhörern wird der Messwert genauer.',

  // ── A calibration, before it starts ──
  calibrationSub:
    'Versiegelt. Der einzige Messwert, der eine Marke ins Glas setzt.',
  quietSpot: select({
    pair: 'Such dir einen Ort, an dem es leise ist. Jedes Paar hörst du einmal.',
    question:
      'Such dir einen Ort, an dem es leise ist. Jede Frage hörst du einmal.',
  }),
  staircasesHead: 'Drei Treppen, durcheinandergemischt',
  staircasesLine: 'Etwa 50 Fragen, etwa drei Minuten',
  onceHead: 'Keine Hinweise, keine Wiederholung vorab',
  onceLine: select({
    pair: 'Nach deiner Antwort kannst du das Paar noch mal hören.',
    question: 'Nach deiner Antwort kannst du die Frage noch mal hören.',
  }),
  headphonesHead: 'Kopfhörer helfen',
  headphonesLine: 'Ein kleiner Lautsprecher verwischt die feinsten Abstände.',
  marksHead: 'Eine Marke kommt ins Glas',
  marksLine: 'Die Kalibrierung versiegelt, wo du jetzt stehst.',
  marksLineFrom:
    'Bei {estimate} liegt die Schätzung aus den Übungen. Die Kalibrierung versiegelt, wo du jetzt stehst.',
  stopHead: 'Du kannst jederzeit stoppen',
  stopLine: 'Vor dem Ende wird nichts gespeichert. Das Glas bleibt ohne Marke.',
  stopLineAt:
    'Vor dem Ende wird nichts gespeichert. Die Marke im Glas bleibt bei {index} stehen.',
  notNow: 'Nicht jetzt',
  // `Kalibrierung starten` is wider than the button.
  beginCalibration: 'Kalibrieren',

  // ── On a plate: what the number means ──
  meaning: select({
    home: 'Wie sicher du einen Ton in seiner Tonart einordnest.',
    gravity: 'Wie sicher du jeden beliebigen Ton über einer Tonart einordnest.',
    'the-pull': 'Wie sicher du spürst, wohin ein Ton will.',
    cadence: 'Wie sicher du eine Akkordfolge nach Gehör benennst.',
    bassline: 'Wie sicher du den Grundtönen unter einem Song folgst.',
    leap: 'Wie sicher du den Abstand zwischen zwei Tönen benennst.',
    contour: 'Wie sicher du hörst, wohin eine Melodie geht.',
    echo: 'Wie sicher du eine Phrase behältst und wiedergibst.',
    stack: 'Wie sicher du den Akkordtyp hörst.',
    pulse: 'Wie genau du einen Rhythmus nachtippst.',
    chart: 'Wie genau du einen notierten Rhythmus tippst.',
    subdivide: 'Wie sicher du die Taktart hörst.',
  }),
  indexMeaning: 'Dein Gehör, in einer Zahl, die dir nicht schmeicheln kann.',

  // ── A number against the one before ──
  higherIsBetter: 'höher ist besser',
  firstReadingHere: 'Dein erster Messwert hier',
  compared: select({
    same: 'Wie beim letzten Mal ({reading})',
    finer: 'Feiner als beim letzten Mal ({reading})',
    coarser: 'Nicht so fein wie beim letzten Mal ({reading})',
    more: 'Mehr als beim letzten Mal ({reading})',
    fewer: 'Weniger als beim letzten Mal ({reading})',
  }),
  moved: select({
    up: 'Um {by} gestiegen, vorher {before}',
    down: 'Um {by} gefallen, vorher {before}',
    same: 'Wie vorher, {before}',
  }),
  sealedMoved: select({
    up: 'Um {by} gestiegen, vorher {before}, am {date} versiegelt',
    down: 'Um {by} gefallen, vorher {before}, am {date} versiegelt',
    same: 'Wie vorher, {before}, am {date} versiegelt',
  }),
  firstMark: 'Die erste Marke im Glas',
  sealedSmallPrint:
    'Beim Üben bewegt sich die schwache Linie. Diese Marke bleibt, bis du wieder kalibrierst.',

  // ── A run, counted ──
  named: plural({ one: '{n} richtig', other: '{n} richtig' }),
  tapped: plural({ one: '{n} richtig', other: '{n} richtig' }),
  sang: plural({ one: '{n} richtig', other: '{n} richtig' }),
  tappedBackClean: plural({
    one: '{n} ganz richtig',
    other: '{n} ganz richtig',
  }),
  tappedClean: plural({
    one: '{n} ganz richtig',
    other: '{n} ganz richtig',
  }),
  questions: plural({ one: '{n} Frage', other: '{n} Fragen' }),
  turns: plural({ one: '{n} Wende', other: '{n} Wenden' }),
  noReplays: 'ohne Wiederholung',
  replays: plural({
    one: '{n}-mal wiederholt',
    other: '{n}-mal wiederholt',
  }),
  trackNoReading: 'kein Messwert',

  // ── Where it slipped ──
  missedOnce: '1 daneben ({level})',
  missesAbove: plural({
    one: '{n} daneben, nicht über {level}',
    other: '{n} daneben, keine über {level}',
  }),
  missesBelow: plural({
    one: '{n} daneben, nicht kürzer als {level}',
    other: '{n} daneben, keine kürzer als {level}',
  }),
  times: select({
    '1': 'einmal',
    '2': 'zweimal',
    '3': 'dreimal',
    '4': 'viermal',
    '5': 'fünfmal',
    '6': 'sechsmal',
    '7': 'siebenmal',
    '8': 'achtmal',
    '9': 'neunmal',
    '10': 'zehnmal',
    '11': 'elfmal',
    '12': 'zwölfmal',
  }),
  timesMany: plural({ one: '{n}-mal', other: '{n}-mal' }),
  slipped: select({
    '1': '„{expected}“ klang für dich einmal wie {answered}.',
    '2': '„{expected}“ klang für dich zweimal wie {answered}.',
    '3': '„{expected}“ klang für dich dreimal wie {answered}.',
    '4': '„{expected}“ klang für dich viermal wie {answered}.',
    '5': '„{expected}“ klang für dich fünfmal wie {answered}.',
    '6': '„{expected}“ klang für dich sechsmal wie {answered}.',
    '7': '„{expected}“ klang für dich siebenmal wie {answered}.',
    '8': '„{expected}“ klang für dich achtmal wie {answered}.',
    '9': '„{expected}“ klang für dich neunmal wie {answered}.',
    '10': '„{expected}“ klang für dich zehnmal wie {answered}.',
    '11': '„{expected}“ klang für dich elfmal wie {answered}.',
    '12': '„{expected}“ klang für dich zwölfmal wie {answered}.',
  }),
  slippedMany: plural({
    one: '„{expected}“ klang für dich {n}-mal wie {answered}.',
    other: '„{expected}“ klang für dich {n}-mal wie {answered}.',
  }),

  // ── Merc, beside a plate ──
  nothingToRead: 'Noch kein Messwert. Fang wieder an, wann du willst.',
  read: select({
    first: '{reading}. Ein erster Messwert.',
    steady: '{reading}. Stabil.',
    finer: '{reading}. Feiner als beim letzten Mal.',
    more: '{reading}. Mehr als beim letzten Mal.',
    worse:
      '{reading}. Eine einzelne Runde ist wie das Wetter; was zählt, ist der Trend.',
  }),
  nothingKeptYet: 'Nichts gespeichert. Fang wieder an, wann du willst.',
  rated: select({
    up: '{rating}, {by} mehr.',
    down: '{rating}, {by} weniger. Wertungen schwanken.',
    same: '{rating}, unverändert.',
  }),
  glassMarked: 'Bei {index} steht jetzt die Marke im Glas.',

  // ── A practice on one slip ──
  practise: '„{expected}“ gegen „{answered}“ üben',
  onlyThese:
    'Diesmal nur „{first}“ und „{second}“. Nenne jedes Mal, was du hörst.',
  tally: plural({
    one: '{right} von {n} richtig.',
    other: '{right} von {n} richtig.',
  }),
  tallyClean: plural({
    one: '{right} von {n}, alles richtig.',
    other: '{right} von {n}, alles richtig.',
  }),
  untouched: 'Zählt nicht für deine Wertung: „{drill}“ bleibt bei {rating}',
  untouchedSet:
    'Zählt nicht für deine Wertung: „{drill}“ bleibt in dieser Auswahl bei {rating}',
  untouchedVoice:
    'Zählt nicht für deine Wertung: Die Stimme bleibt bei {rating}',
  untouchedVoiceSet:
    'Zählt nicht für deine Wertung: Die Stimme bleibt in dieser Auswahl bei {rating}',
} satisfies Translation<MercLinesMessages>)
