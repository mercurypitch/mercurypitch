// ============================================================
// The Chart's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A chart is a `partitura`, and the notes one is written in come from
// instruments.messages.es.ts (`negras y corcheas`).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ChartDrillMessages } from './chart-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-chart-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · lectura a primera vista',
  description:
    'El ritmo está escrito encima de donde tocas, y no suena nada más que el pulso. Cuatro clics marcan el tempo y después la app te espera: no suena nada hasta tu primer toque (en la pantalla o con la tecla Espacio), que es el primer golpe escrito, llegue cuando llegue. Desde ahí el pulso te acompaña y el compás se llena de izquierda a derecha. Toca el resto de la partitura al mismo tempo, cada golpe en orden y ninguno de más. Aquí lees; en Pulso, es un dictado.',

  // ── Before the first chart ──
  prompt: 'Un compás escrito sobre el clic. Tócalo a primera vista.',
  charts: plural({
    one: '{n} partitura',
    many: '{n} de partituras',
    other: '{n} partituras',
  }),
  chartsAsking: plural({
    one: '{n} partitura: {asks}',
    many: '{n} partituras: {asks}',
    other: '{n} partituras: {asks}',
  }),
  asks: 'solo {values}',

  setLine: select({
    '3/15': 'Esta vez solo tres de las quince partituras.',
    '4/15': 'Esta vez solo cuatro de las quince partituras.',
    '5/15': 'Esta vez solo cinco de las quince partituras.',
    '6/15': 'Esta vez solo seis de las quince partituras.',
    '7/15': 'Esta vez solo siete de las quince partituras.',
    '8/15': 'Esta vez solo ocho de las quince partituras.',
    '9/15': 'Esta vez solo nueve de las quince partituras.',
    '10/15': 'Esta vez solo diez de las quince partituras.',
    '11/15': 'Esta vez solo once de las quince partituras.',
    '12/15': 'Esta vez solo doce de las quince partituras.',
    '13/15': 'Esta vez solo trece de las quince partituras.',
    '14/15': 'Esta vez solo catorce de las quince partituras.',
  }),
  setLineMany: plural({
    one: 'Esta vez solo {n} de las {whole} partituras.',
    many: 'Esta vez solo {n} de las {whole} partituras.',
    other: 'Esta vez solo {n} de las {whole} partituras.',
  }),
  setLineWithout: select({
    '2/15': 'Esta vez solo dos de las quince partituras, ninguna con {values}.',
    '3/15':
      'Esta vez solo tres de las quince partituras, ninguna con {values}.',
    '4/15':
      'Esta vez solo cuatro de las quince partituras, ninguna con {values}.',
    '5/15':
      'Esta vez solo cinco de las quince partituras, ninguna con {values}.',
    '6/15':
      'Esta vez solo seis de las quince partituras, ninguna con {values}.',
    '7/15':
      'Esta vez solo siete de las quince partituras, ninguna con {values}.',
    '8/15':
      'Esta vez solo ocho de las quince partituras, ninguna con {values}.',
    '9/15':
      'Esta vez solo nueve de las quince partituras, ninguna con {values}.',
    '10/15':
      'Esta vez solo diez de las quince partituras, ninguna con {values}.',
    '11/15':
      'Esta vez solo once de las quince partituras, ninguna con {values}.',
    '12/15':
      'Esta vez solo doce de las quince partituras, ninguna con {values}.',
  }),
  setLineWithoutMany: plural({
    one: 'Esta vez solo {n} de las {whole} partituras, ninguna con {values}.',
    many: 'Esta vez solo {n} de las {whole} partituras, ninguna con {values}.',
    other: 'Esta vez solo {n} de las {whole} partituras, ninguna con {values}.',
  }),

  // ── Its rating ──
  ratingName: 'Partitura',

  // ── On the pad, while the clicks count in and after the verdict ──
  padRead: 'Lee',
  padNextChart: 'ya viene la siguiente',
} satisfies Translation<ChartDrillMessages>)
