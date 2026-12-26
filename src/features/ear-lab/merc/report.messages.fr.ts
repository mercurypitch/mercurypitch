// ============================================================
// The Ear Report, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A mix-up is `une confusion`, and what played is what the singer `entend
// comme` the answer given. A trace is `un graphique`, how far back it goes `la
// période`, and a map `un tableau`: `une carte` is a take card. A short date
// ends in a full stop of its own, so no line ends in one.
//
// `de` stands before a chart's first number because the drills with a chart
// read in ¢ and in ms, which it leaves as they are.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarReportMessages } from './report.messages'

export const MESSAGES = registerCatalog('i18n:ear-report.fr', {
  // ── The bar ──
  back: 'Retour à l’Ear Lab',
  subtitle: 'Ce qui a bougé et ce que ton oreille\u00a0confond',

  // ── Merc's line ──
  start:
    'Rien de scellé pour l’instant. Une calibration, et cette page commence à se\u00a0remplir.',
  nothingSealed: 'Rien de scellé pour l’instant.',
  sealedAt: 'Scellé à {index}.',
  indexMoved: select({
    up: 'Depuis le {date}, {by}\u00a0de\u00a0plus.',
    down: 'Depuis le {date}, {by}\u00a0de\u00a0moins.',
    level: 'Depuis le {date}, rien n’a\u00a0bougé.',
  }),
  noSlips: 'Aucune confusion pour l’instant.',
  slipsMost:
    'Ce qui coince le plus\u00a0: «\u00a0{expected}\u00a0», que tu entends comme {answered}.',

  // ── The switch: how far back the charts go ──
  range: 'Période des graphiques',
  rangeOf: select({ '4w': '4 semaines', '12w': '12 semaines', all: 'Tout' }),

  // ── The Mercury Index's card ──
  noSeal: 'Pas encore de sceau',
  // What a calibration's own sheet says of it (`staircasesLine` in
  // merc-lines): one drill, about 50 questions, about three minutes.
  noSealLine:
    'Le mercure ne bouge que si une calibration le dit\u00a0: environ 50\u00a0questions, à peu près trois\u00a0minutes.',
  indexWas: 'Le {date}, l’indice était à\u00a0{index}.',
  indexTrace: 'Le Mercury Index',
  sealsFourWeeks: select({
    '0': 'Aucun sceau ces quatre dernières semaines.',
    '1': 'Un sceau en quatre semaines.',
    '2': 'Deux sceaux en quatre semaines.',
    '3': 'Trois sceaux en quatre semaines.',
    '4': 'Quatre sceaux en quatre semaines.',
    '5': 'Cinq sceaux en quatre semaines.',
    '6': 'Six sceaux en quatre semaines.',
    '7': 'Sept sceaux en quatre semaines.',
    '8': 'Huit sceaux en quatre semaines.',
    '9': 'Neuf sceaux en quatre semaines.',
    '10': 'Dix sceaux en quatre semaines.',
    '11': 'Onze sceaux en quatre semaines.',
    '12': 'Douze sceaux en quatre semaines.',
  }),
  sealsFourWeeksMany: plural({
    one: '{n}\u00a0sceau en quatre semaines.',
    many: '{n}\u00a0de\u00a0sceaux en quatre semaines.',
    other: '{n}\u00a0sceaux en quatre semaines.',
  }),
  sealsTwelveWeeks: select({
    '0': 'Aucun sceau ces douze dernières semaines.',
    '1': 'Un sceau en douze semaines.',
    '2': 'Deux sceaux en douze semaines.',
    '3': 'Trois sceaux en douze semaines.',
    '4': 'Quatre sceaux en douze semaines.',
    '5': 'Cinq sceaux en douze semaines.',
    '6': 'Six sceaux en douze semaines.',
    '7': 'Sept sceaux en douze semaines.',
    '8': 'Huit sceaux en douze semaines.',
    '9': 'Neuf sceaux en douze semaines.',
    '10': 'Dix sceaux en douze semaines.',
    '11': 'Onze sceaux en douze semaines.',
    '12': 'Douze sceaux en douze semaines.',
  }),
  sealsTwelveWeeksMany: plural({
    one: '{n}\u00a0sceau en douze semaines.',
    many: '{n}\u00a0de\u00a0sceaux en douze semaines.',
    other: '{n}\u00a0sceaux en douze semaines.',
  }),
  sealsAllTime: select({
    '0': 'Pas encore de sceau.',
    '1': 'Un sceau jusqu’ici.',
    '2': 'Deux sceaux jusqu’ici.',
    '3': 'Trois sceaux jusqu’ici.',
    '4': 'Quatre sceaux jusqu’ici.',
    '5': 'Cinq sceaux jusqu’ici.',
    '6': 'Six sceaux jusqu’ici.',
    '7': 'Sept sceaux jusqu’ici.',
    '8': 'Huit sceaux jusqu’ici.',
    '9': 'Neuf sceaux jusqu’ici.',
    '10': 'Dix sceaux jusqu’ici.',
    '11': 'Onze sceaux jusqu’ici.',
    '12': 'Douze sceaux jusqu’ici.',
  }),
  sealsAllTimeMany: plural({
    one: '{n}\u00a0sceau jusqu’ici.',
    many: '{n}\u00a0de\u00a0sceaux jusqu’ici.',
    other: '{n}\u00a0sceaux jusqu’ici.',
  }),
  onlyCalibration: 'Seule une calibration fait bouger\u00a0l’indice.',

  // ── What moved ──
  moved: 'Ce qui a bougé',
  movedLine: 'Le seuil de chaque exercice sur cette\u00a0période.',
  best: 'record\u00a0: {reading}',
  emptyRange: 'Rien sur cette période.',
  finerClimbs:
    'Plus petit, c’est plus fin\u00a0: la ligne monte donc à mesure que ton oreille s’affine.',
  noReadings: select({
    one: '{names}\u00a0: pas encore de résultat. La première séance pose la première\u00a0marque.',
    more: '{names}\u00a0: pas encore de résultat. La première séance de chaque exercice pose sa première\u00a0marque.',
  }),

  // ── What your ear mixes up ──
  mixUps: 'Ce que ton oreille\u00a0confond',
  mixUpsLine:
    'Sur le côté, ce qui a été joué\u00a0; en haut, ce que tu as\u00a0répondu.',
  noMixUpsAtAll:
    'Aucune confusion pour l’instant. Travaille «\u00a0Maison\u00a0», «\u00a0Saut\u00a0», «\u00a0Accords\u00a0» ou «\u00a0Contour\u00a0», et leurs tableaux se\u00a0rempliront.',
  noMixUps: select({
    one: '{names}\u00a0: aucune confusion pour l’instant. Le tableau se remplit à la\u00a0première.',
    more: '{names}\u00a0: aucune confusion pour l’instant. Les tableaux se remplissent à la\u00a0première.',
  }),
  mapOf: select({
    items: 'quelle réponse pour quel\u00a0son',
    ways: 'dans quel sens ça\u00a0allait',
  }),
  onlyMixUps: 'Seulement là où il y a une confusion.',
  youAnswer: '{expected}\u00a0: tu as entendu {answered}',

  // ── A map, to a screen reader ──
  map: '{drill}\u00a0: sur le côté, ce qui a été joué\u00a0; en haut, ce que tu as répondu',
  whatPlayed: 'Ce qui a été joué',
  cellRight: '«\u00a0{expected}\u00a0»\u00a0: la bonne réponse',
  cellNever:
    '«\u00a0{expected}\u00a0», réponse «\u00a0{answered}\u00a0»\u00a0: jamais',
  cell: '«\u00a0{expected}\u00a0», réponse «\u00a0{answered}\u00a0»\u00a0: {times}',
  slips: '{drill}\u00a0: ce qui coince le plus',

  // ── The page's foot ──
  foot: 'Les marques vives sont des calibrations scellées\u00a0; la ligne en pointillés, c’est l’entraînement. La période change les graphiques. Les confusions se comptent depuis le\u00a0début.',

  // ── A chart, to a screen reader ──
  chartOne: select({
    finer:
      '{name}\u00a0: {reading} le {date}\u00a0; la ligne monte quand c’est plus fin.',
    better:
      '{name}\u00a0: {reading} le {date}\u00a0; plus c’est haut, mieux c’est.',
  }),
  chart: select({
    finer:
      '{name}\u00a0: de {first} le {start} à {last} le {end}\u00a0; la ligne monte quand c’est plus fin.',
    better:
      '{name}\u00a0: de {first} le {start} à {last} le {end}\u00a0; plus c’est haut, mieux c’est.',
  }),
  chartOneSealed: select({
    finer:
      '{name}\u00a0: {reading} le {date}, {sealed}\u00a0; la ligne monte quand c’est plus fin.',
    better:
      '{name}\u00a0: {reading} le {date}, {sealed}\u00a0; plus c’est haut, mieux c’est.',
  }),
  chartSealed: select({
    finer:
      '{name}\u00a0: de {first} le {start} à {last} le {end}, {sealed}\u00a0; la ligne monte quand c’est plus fin.',
    better:
      '{name}\u00a0: de {first} le {start} à {last} le {end}, {sealed}\u00a0; plus c’est haut, mieux c’est.',
  }),
  marksSealed: plural({
    one: '{n}\u00a0sceau',
    many: '{n}\u00a0de\u00a0sceaux',
    other: '{n}\u00a0sceaux',
  }),
  chartNothing: '{name}\u00a0: rien sur cette période.',
} satisfies Translation<EarReportMessages>)
