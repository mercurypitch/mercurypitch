// ============================================================
// The Ear Report, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A day comes in the genitive, as Croatian says "on 1 November", so it also
// stands behind `nego` and `kao`. No sentence ends on the Index's number: a
// figure before a full stop reads as an ordinal.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarReportMessages } from './report.messages'

export const MESSAGES = registerCatalog('i18n:ear-report.hr', {
  // ── The bar ──
  back: 'Natrag u Ear Lab',
  subtitle: 'Što se pomaknulo i što ti se\u00a0miješa',

  // ── Merc's line ──
  start:
    'Još ništa nije zapečaćeno. Jedna kalibracija i ova se stranica počinje puniti.',
  nothingSealed: 'Još ništa nije zapečaćeno.',
  sealedAt: 'Na {index} je prvi pečat.',
  indexMoved: select({
    up: 'Za {by} više nego {date}.',
    down: 'Za {by} manje nego {date}.',
    level: 'Isto kao {date}.',
  }),
  noSlips: 'Još nijedna zamjena.',
  slipsMost: 'Najčešće ti „{expected}” zvuči kao {answered}.',

  // ── The switch: how far back the charts go ──
  range: 'Razdoblje grafikona',
  rangeOf: select({
    '4w': '4\u00a0tjedna',
    '12w': '12\u00a0tjedana',
    all: 'Sve',
  }),

  // ── The Mercury Index's card ──
  noSeal: 'Još nema pečata',
  noSealLine:
    'Živa se pomiče samo kad to kaže kalibracija: oko 50\u00a0pitanja, oko tri\u00a0minute.',
  indexWas: 'Prošli put: {index} ({date}).',
  indexTrace: 'Mercury Index',
  sealsFourWeeks: select({
    '0': 'Nijedan pečat u zadnja četiri tjedna.',
    '1': 'Jedan pečat u četiri tjedna.',
    '2': 'Dva pečata u četiri tjedna.',
    '3': 'Tri pečata u četiri tjedna.',
    '4': 'Četiri pečata u četiri tjedna.',
    '5': 'Pet pečata u četiri tjedna.',
    '6': 'Šest pečata u četiri tjedna.',
    '7': 'Sedam pečata u četiri tjedna.',
    '8': 'Osam pečata u četiri tjedna.',
    '9': 'Devet pečata u četiri tjedna.',
    '10': 'Deset pečata u četiri tjedna.',
    '11': 'Jedanaest pečata u četiri tjedna.',
    '12': 'Dvanaest pečata u četiri tjedna.',
  }),
  sealsFourWeeksMany: plural({
    one: '{n}\u00a0pečat u četiri tjedna.',
    few: '{n}\u00a0pečata u četiri tjedna.',
    other: '{n}\u00a0pečata u četiri tjedna.',
  }),
  sealsTwelveWeeks: select({
    '0': 'Nijedan pečat u zadnjih dvanaest tjedana.',
    '1': 'Jedan pečat u dvanaest tjedana.',
    '2': 'Dva pečata u dvanaest tjedana.',
    '3': 'Tri pečata u dvanaest tjedana.',
    '4': 'Četiri pečata u dvanaest tjedana.',
    '5': 'Pet pečata u dvanaest tjedana.',
    '6': 'Šest pečata u dvanaest tjedana.',
    '7': 'Sedam pečata u dvanaest tjedana.',
    '8': 'Osam pečata u dvanaest tjedana.',
    '9': 'Devet pečata u dvanaest tjedana.',
    '10': 'Deset pečata u dvanaest tjedana.',
    '11': 'Jedanaest pečata u dvanaest tjedana.',
    '12': 'Dvanaest pečata u dvanaest tjedana.',
  }),
  sealsTwelveWeeksMany: plural({
    one: '{n}\u00a0pečat u dvanaest tjedana.',
    few: '{n}\u00a0pečata u dvanaest tjedana.',
    other: '{n}\u00a0pečata u dvanaest tjedana.',
  }),
  sealsAllTime: select({
    '0': 'Još nijedan pečat.',
    '1': 'Zasad jedan pečat.',
    '2': 'Zasad dva pečata.',
    '3': 'Zasad tri pečata.',
    '4': 'Zasad četiri pečata.',
    '5': 'Zasad pet pečata.',
    '6': 'Zasad šest pečata.',
    '7': 'Zasad sedam pečata.',
    '8': 'Zasad osam pečata.',
    '9': 'Zasad devet pečata.',
    '10': 'Zasad deset pečata.',
    '11': 'Zasad jedanaest pečata.',
    '12': 'Zasad dvanaest pečata.',
  }),
  sealsAllTimeMany: plural({
    one: 'Zasad {n}\u00a0pečat.',
    few: 'Zasad {n}\u00a0pečata.',
    other: 'Zasad {n}\u00a0pečata.',
  }),
  onlyCalibration: 'Samo kalibracija pomiče Mercury\u00a0Index.',

  // ── What moved ──
  moved: 'Što se pomaknulo',
  movedLine: 'Prag svake vježbe u odabranom\u00a0razdoblju.',
  best: 'rekord: {reading}',
  emptyRange: 'U ovom razdoblju nema očitanja.',
  finerClimbs:
    'Manji broj znači finiji sluh, pa se linija penje kako se sluh\u00a0izoštrava.',
  noReadings: select({
    one: 'Još nema očitanja: {names}. Prvi krug ucrtava prvu\u00a0točku.',
    more: 'Još nema očitanja: {names}. Prvi krug svake vježbe ucrtava prvu\u00a0točku.',
  }),

  // ── What your ear mixes up ──
  mixUps: 'Što ti se miješa',
  mixUpsLine: 'Lijevo je ono što se čulo, a gore tvoj\u00a0odgovor.',
  noMixUpsAtAll:
    'Još nijedna zamjena. Tablice se pune iz vježbi „Dom”, „Skok”, „Akordi” i „Gore ili\u00a0dolje”.',
  noMixUps: select({
    one: 'Još nema zamjena: {names}. S prvom se pojavljuje i\u00a0tablica.',
    more: 'Još nema zamjena: {names}. Svaka tablica pojavljuje se s prvom\u00a0zamjenom.',
  }),
  mapOf: select({
    items: 'što ti kako zvuči',
    ways: 'u kojem smjeru',
  }),
  onlyMixUps: 'Prikazano je samo ono što ti se\u00a0miješalo.',
  youAnswer: '{expected} ti zvuči kao {answered}',

  // ── A map, to a screen reader ──
  map: '{drill}: lijevo je ono što se čulo, a gore tvoj odgovor',
  whatPlayed: 'Što se čulo',
  cellRight: '{expected}: točan odgovor',
  cellNever: '{expected}, a odgovor {answered}: nijednom',
  cell: '{expected}, a odgovor {answered}: {times}',
  slips: '{drill}: najčešće zamjene',

  // ── The page's foot ──
  foot: 'Svijetle točke su zapečaćene kalibracije, a crtkana linija je vježbanje. Razdoblje vrijedi za grafikone. Zamjene se broje od samog\u00a0početka.',

  // ── A chart, to a screen reader ──
  chartOne: select({
    finer: '{name}: {reading} ({date}); viša linija znači finiji sluh.',
    better: '{name}: {reading} ({date}); što više, to bolje.',
  }),
  chart: select({
    finer:
      '{name}: od {first} ({start}) do {last} ({end}); viša linija znači finiji sluh.',
    better:
      '{name}: od {first} ({start}) do {last} ({end}); što više, to bolje.',
  }),
  chartOneSealed: select({
    finer:
      '{name}: {reading} ({date}), {sealed}; viša linija znači finiji sluh.',
    better: '{name}: {reading} ({date}), {sealed}; što više, to bolje.',
  }),
  chartSealed: select({
    finer:
      '{name}: od {first} ({start}) do {last} ({end}), {sealed}; viša linija znači finiji sluh.',
    better:
      '{name}: od {first} ({start}) do {last} ({end}), {sealed}; što više, to bolje.',
  }),
  marksSealed: plural({
    one: '{n}\u00a0pečat',
    few: '{n}\u00a0pečata',
    other: '{n}\u00a0pečata',
  }),
  chartNothing: '{name}: u ovom razdoblju nema očitanja.',
} satisfies Translation<EarReportMessages>)
