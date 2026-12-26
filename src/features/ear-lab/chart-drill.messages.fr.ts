// ============================================================
// The Chart's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A chart is a `mesure`, written, and the notes one is written in come from
// instruments.messages.fr.ts (`noires et croches`). The list of what a set
// leaves out is joined by `ou` (subsets.messages.fr.ts), which is right after
// `aucune avec`; after `sans` it would have to be `ni`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ChartDrillMessages } from './chart-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-chart-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · lecture à vue',
  description:
    'Le rythme est écrit au-dessus de la touche, et tu n’entends que la pulsation. Quatre clics donnent le tempo, puis l’app attend\u00a0: aucun son avant ta première frappe (sur la touche ou avec la barre d’espace). C’est la première frappe écrite, quel que soit le moment où tu la places. À partir de là, la pulsation t’accompagne et la mesure se remplit de gauche à droite. Tape le reste au même tempo, chaque frappe dans l’ordre, et rien en trop. Ici, tu lis\u00a0; dans «\u00a0Pulsation\u00a0», c’est une dictée.',

  // ── Before the first chart ──
  prompt: 'Une mesure écrite, avec le clic. Tape-\u2060la à\u00a0vue.',
  charts: plural({
    one: '{n}\u00a0mesure',
    many: '{n}\u00a0de\u00a0mesures',
    other: '{n}\u00a0mesures',
  }),
  chartsAsking: plural({
    one: '{n}\u00a0mesure · {asks}',
    many: '{n}\u00a0mesures · {asks}',
    other: '{n}\u00a0mesures · {asks}',
  }),
  asks: '{values}',

  setLine: select({
    '3/15': 'Cette fois, seulement trois des quinze\u00a0mesures.',
    '4/15': 'Cette fois, seulement quatre des quinze\u00a0mesures.',
    '5/15': 'Cette fois, seulement cinq des quinze\u00a0mesures.',
    '6/15': 'Cette fois, seulement six des quinze\u00a0mesures.',
    '7/15': 'Cette fois, seulement sept des quinze\u00a0mesures.',
    '8/15': 'Cette fois, seulement huit des quinze\u00a0mesures.',
    '9/15': 'Cette fois, seulement neuf des quinze\u00a0mesures.',
    '10/15': 'Cette fois, seulement dix des quinze\u00a0mesures.',
    '11/15': 'Cette fois, seulement onze des quinze\u00a0mesures.',
    '12/15': 'Cette fois, seulement douze des quinze\u00a0mesures.',
    '13/15': 'Cette fois, seulement treize des quinze\u00a0mesures.',
    '14/15': 'Cette fois, seulement quatorze des quinze\u00a0mesures.',
  }),
  setLineMany: plural({
    one: 'Cette fois, seulement {n}\u00a0des\u00a0{whole}\u00a0mesures.',
    many: 'Cette fois, seulement {n}\u00a0des\u00a0{whole}\u00a0mesures.',
    other: 'Cette fois, seulement {n}\u00a0des\u00a0{whole}\u00a0mesures.',
  }),
  setLineWithout: select({
    '2/15':
      'Cette fois, seulement deux des quinze mesures, aucune avec {values}.',
    '3/15':
      'Cette fois, seulement trois des quinze mesures, aucune avec {values}.',
    '4/15':
      'Cette fois, seulement quatre des quinze mesures, aucune avec {values}.',
    '5/15':
      'Cette fois, seulement cinq des quinze mesures, aucune avec {values}.',
    '6/15':
      'Cette fois, seulement six des quinze mesures, aucune avec {values}.',
    '7/15':
      'Cette fois, seulement sept des quinze mesures, aucune avec {values}.',
    '8/15':
      'Cette fois, seulement huit des quinze mesures, aucune avec {values}.',
    '9/15':
      'Cette fois, seulement neuf des quinze mesures, aucune avec {values}.',
    '10/15':
      'Cette fois, seulement dix des quinze mesures, aucune avec {values}.',
    '11/15':
      'Cette fois, seulement onze des quinze mesures, aucune avec {values}.',
    '12/15':
      'Cette fois, seulement douze des quinze mesures, aucune avec {values}.',
  }),
  setLineWithoutMany: plural({
    one: 'Cette fois, seulement {n}\u00a0des\u00a0{whole}\u00a0mesures, aucune avec {values}.',
    many: 'Cette fois, seulement {n}\u00a0des\u00a0{whole}\u00a0mesures, aucune avec {values}.',
    other:
      'Cette fois, seulement {n}\u00a0des\u00a0{whole}\u00a0mesures, aucune avec {values}.',
  }),

  // ── Its rating ──
  ratingName: 'Déchiffrage',

  // ── On the pad, while the clicks count in and after the verdict ──
  padRead: 'Lis',
  padNextChart: 'la mesure suivante arrive',
} satisfies Translation<ChartDrillMessages>)
