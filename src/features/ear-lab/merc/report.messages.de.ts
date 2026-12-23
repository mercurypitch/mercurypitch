// ============================================================
// The Ear Report, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A mix-up is a `Verwechslung`, and what played `klang für dich wie` the
// answer given. A trace is a `Diagramm`, how far back it goes a `Zeitraum`,
// and a map a `Tabelle`: `Karte` is a card. A short date has a full stop of
// its own, so no line ends in one.
//
// `von` stands before a chart's first number because the drills with a chart
// read in ¢ and in ms, which it leaves as they are.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarReportMessages } from './report.messages'

export const MESSAGES = registerCatalog('i18n:ear-report.de', {
  // ── The bar ──
  back: 'Zurück ins Ear Lab',
  subtitle: 'Was sich bewegt und was dein Gehör verwechselt',

  // ── Merc's line ──
  start:
    'Noch nichts versiegelt. Eine Kalibrierung, und diese Seite beginnt zu zeichnen.',
  nothingSealed: 'Noch nichts versiegelt.',
  sealedAt: 'Bei {index} versiegelt.',
  indexMoved: select({
    up: 'Seit dem {date} um {by} gestiegen.',
    down: 'Seit dem {date} um {by} gefallen.',
    level: 'Seit dem {date} unverändert.',
  }),
  noSlips: 'Bisher keine Verwechslungen.',
  slipsMost:
    'Am meisten hakt es bei „{expected}“: Das klang für dich wie {answered}.',

  // ── The switch: how far back the charts go ──
  range: 'Zeitraum der Diagramme',
  rangeOf: select({ '4w': '4 Wochen', '12w': '12 Wochen', all: 'Gesamt' }),

  // ── The Mercury Index's card ──
  noSeal: 'Noch kein Siegel',
  noSealLine:
    'Das Quecksilber bewegt sich nur, wenn eine Kalibrierung es sagt: etwa vier Minuten, drei Instrumente.',
  indexWas: 'Am {date} hat er bei {index} gestanden.',
  indexTrace: 'Der Mercury Index',
  sealsFourWeeks: select({
    '0': 'Kein Siegel in den letzten vier Wochen.',
    '1': 'Ein Siegel in vier Wochen.',
    '2': 'Zwei Siegel in vier Wochen.',
    '3': 'Drei Siegel in vier Wochen.',
    '4': 'Vier Siegel in vier Wochen.',
    '5': 'Fünf Siegel in vier Wochen.',
    '6': 'Sechs Siegel in vier Wochen.',
    '7': 'Sieben Siegel in vier Wochen.',
    '8': 'Acht Siegel in vier Wochen.',
    '9': 'Neun Siegel in vier Wochen.',
    '10': 'Zehn Siegel in vier Wochen.',
    '11': 'Elf Siegel in vier Wochen.',
    '12': 'Zwölf Siegel in vier Wochen.',
  }),
  sealsFourWeeksMany: plural({
    one: '{n} Siegel in vier Wochen.',
    other: '{n} Siegel in vier Wochen.',
  }),
  sealsTwelveWeeks: select({
    '0': 'Kein Siegel in den letzten zwölf Wochen.',
    '1': 'Ein Siegel in zwölf Wochen.',
    '2': 'Zwei Siegel in zwölf Wochen.',
    '3': 'Drei Siegel in zwölf Wochen.',
    '4': 'Vier Siegel in zwölf Wochen.',
    '5': 'Fünf Siegel in zwölf Wochen.',
    '6': 'Sechs Siegel in zwölf Wochen.',
    '7': 'Sieben Siegel in zwölf Wochen.',
    '8': 'Acht Siegel in zwölf Wochen.',
    '9': 'Neun Siegel in zwölf Wochen.',
    '10': 'Zehn Siegel in zwölf Wochen.',
    '11': 'Elf Siegel in zwölf Wochen.',
    '12': 'Zwölf Siegel in zwölf Wochen.',
  }),
  sealsTwelveWeeksMany: plural({
    one: '{n} Siegel in zwölf Wochen.',
    other: '{n} Siegel in zwölf Wochen.',
  }),
  sealsAllTime: select({
    '0': 'Noch kein Siegel.',
    '1': 'Bisher ein Siegel.',
    '2': 'Bisher zwei Siegel.',
    '3': 'Bisher drei Siegel.',
    '4': 'Bisher vier Siegel.',
    '5': 'Bisher fünf Siegel.',
    '6': 'Bisher sechs Siegel.',
    '7': 'Bisher sieben Siegel.',
    '8': 'Bisher acht Siegel.',
    '9': 'Bisher neun Siegel.',
    '10': 'Bisher zehn Siegel.',
    '11': 'Bisher elf Siegel.',
    '12': 'Bisher zwölf Siegel.',
  }),
  sealsAllTimeMany: plural({
    one: 'Bisher {n} Siegel.',
    other: 'Bisher {n} Siegel.',
  }),
  onlyCalibration: 'Nur eine Kalibrierung bewegt den Index.',

  // ── What moved ──
  moved: 'Was sich bewegt hat',
  movedLine: 'Die Schwelle jedes Instruments in diesem Zeitraum.',
  best: 'Bestwert {reading}',
  emptyRange: 'Nichts in diesem Zeitraum.',
  finerClimbs:
    'Niedriger ist feiner, also steigt die Linie, je feiner dein Gehör wird.',
  noReadings: select({
    one: '{names}: noch keine Messwerte. Die erste Runde zeichnet die erste Marke.',
    more: '{names}: noch keine Messwerte. Die erste Runde zeichnet jeweils die erste Marke.',
  }),

  // ── What your ear mixes up ──
  mixUps: 'Was dein Gehör verwechselt',
  mixUpsLine: 'Links steht, was klang, oben, was du geantwortet hast.',
  noMixUpsAtAll:
    'Noch keine Verwechslungen. Übe „Zuhause“, „Sprung“, „Akkorde“ oder „Kontur“, und die Tabellen füllen sich.',
  noMixUps: select({
    one: '{names}: noch keine Verwechslungen. Die Tabelle füllt sich mit der ersten.',
    more: '{names}: noch keine Verwechslungen. Die Tabellen füllen sich mit der ersten.',
  }),
  mapOf: select({
    items: 'was für dich wie was klingt',
    ways: 'wohin es ging',
  }),
  onlyMixUps: 'Nur, was schon verwechselt wurde.',
  youAnswer: '{expected} klang für dich wie {answered}',

  // ── A map, to a screen reader ──
  map: '{drill}: links, was klang, oben, was du geantwortet hast',
  whatPlayed: 'Was klang',
  cellRight: '„{expected}“: die richtige Antwort',
  cellNever: '„{expected}“ klang wie „{answered}“: nie',
  cell: '„{expected}“ klang wie „{answered}“: {times}',
  slips: '{drill}: wo es am meisten hakt',

  // ── The page's foot ──
  foot: 'Helle Marken sind versiegelte Kalibrierungen, die gestrichelte Linie ist das Üben. Der Zeitraum verändert die Diagramme. Verwechslungen zählen von Anfang an.',

  // ── A chart, to a screen reader ──
  chartOne: select({
    finer: '{name}: {reading} am {date}; eine steigende Linie heißt feiner.',
    better: '{name}: {reading} am {date}; höher ist besser.',
  }),
  chart: select({
    finer:
      '{name}: von {first} am {start} auf {last} am {end}; eine steigende Linie heißt feiner.',
    better:
      '{name}: von {first} am {start} auf {last} am {end}; höher ist besser.',
  }),
  chartOneSealed: select({
    finer:
      '{name}: {reading} am {date}, {sealed}; eine steigende Linie heißt feiner.',
    better: '{name}: {reading} am {date}, {sealed}; höher ist besser.',
  }),
  chartSealed: select({
    finer:
      '{name}: von {first} am {start} auf {last} am {end}, {sealed}; eine steigende Linie heißt feiner.',
    better:
      '{name}: von {first} am {start} auf {last} am {end}, {sealed}; höher ist besser.',
  }),
  marksSealed: plural({
    one: '{n} versiegelt',
    other: '{n} versiegelt',
  }),
  chartNothing: '{name}: nichts in diesem Zeitraum.',
} satisfies Translation<EarReportMessages>)
