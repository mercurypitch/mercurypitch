// ============================================================
// The Ear Report, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A mix-up is a `confusión`, and the answer that played `te suena a` the one
// given. A trace is a `gráfica`, how far back it goes a `periodo`, and to
// sharpen the ear is what Spanish says of it anyway: `afinar el oído`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarReportMessages } from './report.messages'

export const MESSAGES = registerCatalog('i18n:ear-report.es', {
  // ── The bar ──
  back: 'Volver a la sala Ear Lab',
  subtitle: 'Qué ha cambiado y qué confunde tu oído',

  // ── Merc's line ──
  start:
    'Aún no hay nada sellado. Con una calibración, esta página empieza a dibujarse.',
  nothingSealed: 'Aún no hay nada sellado.',
  sealedAt: 'Sellado en {index}.',
  indexMoved: select({
    up: 'Sube {by} desde el {date}.',
    down: 'Baja {by} desde el {date}.',
    level: 'Igual que el {date}.',
  }),
  noSlips: 'Ninguna confusión hasta ahora.',
  slipsMost: 'Lo que más se escapa: «{expected}» te suena a {answered}.',

  // ── The switch: how far back the charts go ──
  range: 'Periodo de las gráficas',
  rangeOf: select({ '4w': '4 semanas', '12w': '12 semanas', all: 'Todo' }),

  // ── The Mercury Index's card ──
  noSeal: 'Aún sin sello',
  noSealLine:
    'El mercurio solo se mueve cuando lo dice una calibración: unas 50 preguntas, cerca de tres minutos.',
  indexWas: 'El {date} estaba en {index}.',
  indexTrace: 'El Mercury Index',
  sealsFourWeeks: select({
    '0': 'Ningún sello en las últimas cuatro semanas.',
    '1': 'Un sello en cuatro semanas.',
    '2': 'Dos sellos en cuatro semanas.',
    '3': 'Tres sellos en cuatro semanas.',
    '4': 'Cuatro sellos en cuatro semanas.',
    '5': 'Cinco sellos en cuatro semanas.',
    '6': 'Seis sellos en cuatro semanas.',
    '7': 'Siete sellos en cuatro semanas.',
    '8': 'Ocho sellos en cuatro semanas.',
    '9': 'Nueve sellos en cuatro semanas.',
    '10': 'Diez sellos en cuatro semanas.',
    '11': 'Once sellos en cuatro semanas.',
    '12': 'Doce sellos en cuatro semanas.',
  }),
  sealsFourWeeksMany: plural({
    one: '{n} sello en cuatro semanas.',
    many: '{n} de sellos en cuatro semanas.',
    other: '{n} sellos en cuatro semanas.',
  }),
  sealsTwelveWeeks: select({
    '0': 'Ningún sello en las últimas doce semanas.',
    '1': 'Un sello en doce semanas.',
    '2': 'Dos sellos en doce semanas.',
    '3': 'Tres sellos en doce semanas.',
    '4': 'Cuatro sellos en doce semanas.',
    '5': 'Cinco sellos en doce semanas.',
    '6': 'Seis sellos en doce semanas.',
    '7': 'Siete sellos en doce semanas.',
    '8': 'Ocho sellos en doce semanas.',
    '9': 'Nueve sellos en doce semanas.',
    '10': 'Diez sellos en doce semanas.',
    '11': 'Once sellos en doce semanas.',
    '12': 'Doce sellos en doce semanas.',
  }),
  sealsTwelveWeeksMany: plural({
    one: '{n} sello en doce semanas.',
    many: '{n} de sellos en doce semanas.',
    other: '{n} sellos en doce semanas.',
  }),
  sealsAllTime: select({
    '0': 'Aún no hay ningún sello.',
    '1': 'Un sello hasta ahora.',
    '2': 'Dos sellos hasta ahora.',
    '3': 'Tres sellos hasta ahora.',
    '4': 'Cuatro sellos hasta ahora.',
    '5': 'Cinco sellos hasta ahora.',
    '6': 'Seis sellos hasta ahora.',
    '7': 'Siete sellos hasta ahora.',
    '8': 'Ocho sellos hasta ahora.',
    '9': 'Nueve sellos hasta ahora.',
    '10': 'Diez sellos hasta ahora.',
    '11': 'Once sellos hasta ahora.',
    '12': 'Doce sellos hasta ahora.',
  }),
  sealsAllTimeMany: plural({
    one: '{n} sello hasta ahora.',
    many: '{n} de sellos hasta ahora.',
    other: '{n} sellos hasta ahora.',
  }),
  onlyCalibration: 'Solo lo mueve una calibración.',

  // ── What moved ──
  moved: 'Qué ha cambiado',
  movedLine: 'El umbral de cada instrumento en este periodo.',
  best: 'mejor: {reading}',
  emptyRange: 'Nada en este periodo.',
  finerClimbs:
    'Más bajo es más fino, así que la línea sube a medida que afinas el oído.',
  noReadings: select({
    one: '{names} aún no tiene lecturas. Su primera ronda dibuja la primera marca.',
    more: '{names} aún no tienen lecturas. Su primera ronda dibuja la primera marca.',
  }),

  // ── What your ear mixes up ──
  mixUps: 'Qué confunde tu oído',
  mixUpsLine:
    'En cada fila, lo que ha sonado; en cada columna, lo que has respondido.',
  noMixUpsAtAll:
    'Aún no hay confusiones. Practica con Casa, Salto, Acordes o Contorno y sus mapas se irán llenando.',
  noMixUps: select({
    one: '{names} aún no tiene confusiones. Su mapa empieza a llenarse con la primera.',
    more: '{names} aún no tienen confusiones. Sus mapas empiezan a llenarse con la primera.',
  }),
  mapOf: select({
    items: 'qué te suena a qué',
    ways: 'hacia dónde iba',
  }),
  onlyMixUps: 'Solo lo que se ha confundido alguna vez.',
  youAnswer: '{expected} te ha sonado a {answered}',

  // ── A map, to a screen reader ──
  map: '{drill}: en cada fila, lo que ha sonado; en cada columna, lo que has respondido',
  whatPlayed: 'Lo que ha sonado',
  cellRight: '{expected}: la respuesta correcta',
  cellNever: '«{expected}» te ha sonado a {answered}: nunca',
  cell: '«{expected}» te ha sonado a {answered}: {times}',
  slips: '{drill}: lo que más se escapa',

  // ── The page's foot ──
  foot: 'Las marcas brillantes son calibraciones selladas; la línea discontinua es la práctica. El periodo cambia las gráficas. Las confusiones se cuentan desde el principio.',

  // ── A chart, to a screen reader ──
  chartOne: select({
    finer:
      '{name}: {reading} el {date}; la línea sube a medida que afinas el oído.',
    better: '{name}: {reading} el {date}; más alto, mejor.',
  }),
  chart: select({
    finer:
      '{name}: de {first} el {start} a {last} el {end}; la línea sube a medida que afinas el oído.',
    better: '{name}: de {first} el {start} a {last} el {end}; más alto, mejor.',
  }),
  chartOneSealed: select({
    finer:
      '{name}: {reading} el {date}, {sealed}; la línea sube a medida que afinas el oído.',
    better: '{name}: {reading} el {date}, {sealed}; más alto, mejor.',
  }),
  chartSealed: select({
    finer:
      '{name}: de {first} el {start} a {last} el {end}, {sealed}; la línea sube a medida que afinas el oído.',
    better:
      '{name}: de {first} el {start} a {last} el {end}, {sealed}; más alto, mejor.',
  }),
  marksSealed: plural({
    one: '{n} sellada',
    many: '{n} selladas',
    other: '{n} selladas',
  }),
  chartNothing: '{name}: nada en este periodo.',
} satisfies Translation<EarReportMessages>)
