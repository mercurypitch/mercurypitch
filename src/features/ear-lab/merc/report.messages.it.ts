// ============================================================
// The Ear Report, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A mix-up is `uno scambio`, a map `la tabella`, a trace `il grafico`. The
// answers' names stand alone, as in a list, so each is in quotation marks. No
// date takes an article: it stands in parentheses.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarReportMessages } from './report.messages'

export const MESSAGES = registerCatalog('i18n:ear-report.it', {
  // ── The bar ──
  back: 'Torna all’Ear Lab',
  subtitle: 'Che cosa è cambiato, e quali suoni\u00a0scambi',

  // ── Merc's line ──
  start:
    'Ancora nessun sigillo. Basta una calibrazione, e questa pagina comincia a prendere forma.',
  nothingSealed: 'Ancora nessun sigillo.',
  sealedAt: 'Sigillato a {index}.',
  indexMoved: select({
    up: '{by}\u00a0in più dal sigillo precedente ({date}).',
    down: '{by}\u00a0in meno dal sigillo precedente ({date}).',
    level: 'Come al sigillo precedente ({date}).',
  }),
  noSlips: 'Nessuno scambio finora.',
  slipsMost:
    'Lo\u00a0scambio più frequente: “{expected}”, che senti come {answered}.',

  // ── The switch: how far back the charts go ──
  range: 'Periodo dei grafici',
  rangeOf: select({
    '4w': '4\u00a0settimane',
    '12w': '12\u00a0settimane',
    all: 'Tutto',
  }),

  // ── The Mercury Index's card ──
  noSeal: 'Ancora nessun sigillo',
  noSealLine:
    'Il mercurio si muove solo quando lo dice una calibrazione: circa 50\u00a0domande, circa tre\u00a0minuti.',
  // It stands behind `Calibrazione sigillata: {date}.`
  indexWas: 'La precedente ({date}): {index}.',
  indexTrace: 'Il Mercury Index',
  sealsFourWeeks: select({
    '0': 'Nessun sigillo nelle ultime quattro settimane.',
    '1': 'Un sigillo in quattro settimane.',
    '2': 'Due sigilli in quattro settimane.',
    '3': 'Tre sigilli in quattro settimane.',
    '4': 'Quattro sigilli in quattro settimane.',
    '5': 'Cinque sigilli in quattro settimane.',
    '6': 'Sei sigilli in quattro settimane.',
    '7': 'Sette sigilli in quattro settimane.',
    '8': 'Otto sigilli in quattro settimane.',
    '9': 'Nove sigilli in quattro settimane.',
    '10': 'Dieci sigilli in quattro settimane.',
    '11': 'Undici sigilli in quattro settimane.',
    '12': 'Dodici sigilli in quattro settimane.',
  }),
  sealsFourWeeksMany: plural({
    one: '{n}\u00a0sigillo in quattro settimane.',
    many: '{n}\u00a0di sigilli in quattro settimane.',
    other: '{n}\u00a0sigilli in quattro settimane.',
  }),
  sealsTwelveWeeks: select({
    '0': 'Nessun sigillo nelle ultime dodici settimane.',
    '1': 'Un sigillo in dodici settimane.',
    '2': 'Due sigilli in dodici settimane.',
    '3': 'Tre sigilli in dodici settimane.',
    '4': 'Quattro sigilli in dodici settimane.',
    '5': 'Cinque sigilli in dodici settimane.',
    '6': 'Sei sigilli in dodici settimane.',
    '7': 'Sette sigilli in dodici settimane.',
    '8': 'Otto sigilli in dodici settimane.',
    '9': 'Nove sigilli in dodici settimane.',
    '10': 'Dieci sigilli in dodici settimane.',
    '11': 'Undici sigilli in dodici settimane.',
    '12': 'Dodici sigilli in dodici settimane.',
  }),
  sealsTwelveWeeksMany: plural({
    one: '{n}\u00a0sigillo in dodici settimane.',
    many: '{n}\u00a0di sigilli in dodici settimane.',
    other: '{n}\u00a0sigilli in dodici settimane.',
  }),
  sealsAllTime: select({
    '0': 'Ancora nessun sigillo.',
    '1': 'Un sigillo finora.',
    '2': 'Due sigilli finora.',
    '3': 'Tre sigilli finora.',
    '4': 'Quattro sigilli finora.',
    '5': 'Cinque sigilli finora.',
    '6': 'Sei sigilli finora.',
    '7': 'Sette sigilli finora.',
    '8': 'Otto sigilli finora.',
    '9': 'Nove sigilli finora.',
    '10': 'Dieci sigilli finora.',
    '11': 'Undici sigilli finora.',
    '12': 'Dodici sigilli finora.',
  }),
  sealsAllTimeMany: plural({
    one: '{n}\u00a0sigillo finora.',
    many: '{n}\u00a0di sigilli finora.',
    other: '{n}\u00a0sigilli finora.',
  }),
  onlyCalibration: 'Solo una calibrazione muove il Mercury\u00a0Index.',

  // ── What moved ──
  moved: 'Che cosa è cambiato',
  movedLine: 'La soglia di ogni prova in questo\u00a0periodo.',
  best: 'record: {reading}',
  emptyRange: 'Niente in questo periodo.',
  finerClimbs:
    'Più piccolo è più fine: la linea sale man mano che il tuo orecchio si\u00a0affina.',
  noReadings: select({
    one: '{names}: ancora nessun risultato. La prima sessione traccia il primo\u00a0punto.',
    more: '{names}: ancora nessun risultato. La prima sessione di ogni prova traccia il primo\u00a0punto.',
  }),

  // ── What your ear mixes up ──
  mixUps: 'Che cosa scambia il tuo\u00a0orecchio',
  mixUpsLine: 'Di lato i suoni ascoltati, in alto le tue\u00a0risposte.',
  noMixUpsAtAll:
    'Ancora nessuno scambio. Fai le prove “Casa”, “Salto”, “Accordi” o “Su o giù”, e le loro tabelle si\u00a0riempiono.',
  noMixUps: select({
    one: '{names}: ancora nessuno scambio. La tabella si riempie con il\u00a0primo.',
    more: '{names}: ancora nessuno scambio. Le tabelle si riempiono con il\u00a0primo.',
  }),
  mapOf: select({
    items: 'quale risposta per quale\u00a0suono',
    ways: 'in che direzione\u00a0andava',
  }),
  onlyMixUps: 'Solo i suoni con uno scambio.',
  youAnswer: '“{expected}”, che senti come “{answered}”',

  // ── A map, to a screen reader ──
  map: '{drill}: di lato i suoni ascoltati, in alto le tue risposte',
  whatPlayed: 'Suoni ascoltati',
  cellRight: '“{expected}”: la risposta giusta',
  cellNever: '“{expected}”, risposta “{answered}”: mai',
  cell: '“{expected}”, risposta “{answered}”: {times}',
  slips: '{drill}: gli scambi più frequenti',

  // ── The page's foot ──
  foot: 'I segni luminosi sono calibrazioni sigillate; la linea tratteggiata è l’allenamento. Il periodo cambia i grafici. Gli scambi si contano\u00a0dall’inizio.',

  // ── A chart, to a screen reader ──
  chartOne: select({
    finer:
      '{name}: {reading} ({date}); più la linea è alta, più il risultato è fine.',
    better: '{name}: {reading} ({date}); più è alto, meglio è.',
  }),
  chart: select({
    finer:
      '{name}: da {first} ({start}) a {last} ({end}); più la linea è alta, più il risultato è fine.',
    better:
      '{name}: da {first} ({start}) a {last} ({end}); più è alto, meglio è.',
  }),
  chartOneSealed: select({
    finer:
      '{name}: {reading} ({date}), {sealed}; più la linea è alta, più il risultato è fine.',
    better: '{name}: {reading} ({date}), {sealed}; più è alto, meglio è.',
  }),
  chartSealed: select({
    finer:
      '{name}: da {first} ({start}) a {last} ({end}), {sealed}; più la linea è alta, più il risultato è fine.',
    better:
      '{name}: da {first} ({start}) a {last} ({end}), {sealed}; più è alto, meglio è.',
  }),
  marksSealed: plural({
    one: '{n}\u00a0sigillo',
    many: '{n}\u00a0di sigilli',
    other: '{n}\u00a0sigilli',
  }),
  chartNothing: '{name}: niente in questo periodo.',
} satisfies Translation<EarReportMessages>)
