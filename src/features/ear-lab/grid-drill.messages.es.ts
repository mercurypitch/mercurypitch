// ============================================================
// The Grid's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// How far off a click comes is its `desfase`; it goes `a destiempo`, and
// `se adelanta` or `se retrasa`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GridDrillMessages } from './grid-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-grid-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · milisegundos',
  description:
    'Seis clics sobre una cuadrícula perfectamente regular. Uno de los cuatro últimos llega un poco antes o un poco después. Di cuál. El desfase se reduce hasta el fallo más fino que tu oído aún nota, en milisegundos. Aquí solo escuchas y no tocas nunca, así que la latencia de tu dispositivo no entra en este número.',

  // ── Before the first question ──
  prompt:
    'Seis clics sobre una cuadrícula regular. Uno de los cuatro últimos se adelanta o se retrasa.',

  // ── The answer is due ──
  question:
    '¿Qué clic ha ido a destiempo: el tercero, el cuarto, el quinto o el sexto?',
  padsName: '¿Qué clic ha ido a destiempo?',
  // The number over the rod: `Tercero` is wider than a pad on a phone 375 px
  // wide.
  pad: select({
    third: '3.º',
    fourth: '4.º',
    fifth: '5.º',
    sixth: '6.º',
  }),

  // ── The staircase's level ──
  caption: 'Desfase',

  // ── The verdict, said over the stage ──
  right: select({
    'third-early': 'Sí. El tercer clic se ha adelantado {offset}.',
    'third-late': 'Sí. El tercer clic se ha retrasado {offset}.',
    'fourth-early': 'Sí. El cuarto clic se ha adelantado {offset}.',
    'fourth-late': 'Sí. El cuarto clic se ha retrasado {offset}.',
    'fifth-early': 'Sí. El quinto clic se ha adelantado {offset}.',
    'fifth-late': 'Sí. El quinto clic se ha retrasado {offset}.',
    'sixth-early': 'Sí. El sexto clic se ha adelantado {offset}.',
    'sixth-late': 'Sí. El sexto clic se ha retrasado {offset}.',
  }),
  wrong: select({
    'third-early':
      'Era el tercero: se ha adelantado {offset}. El desfase aumenta.',
    'third-late':
      'Era el tercero: se ha retrasado {offset}. El desfase aumenta.',
    'fourth-early':
      'Era el cuarto: se ha adelantado {offset}. El desfase aumenta.',
    'fourth-late':
      'Era el cuarto: se ha retrasado {offset}. El desfase aumenta.',
    'fifth-early':
      'Era el quinto: se ha adelantado {offset}. El desfase aumenta.',
    'fifth-late':
      'Era el quinto: se ha retrasado {offset}. El desfase aumenta.',
    'sixth-early':
      'Era el sexto: se ha adelantado {offset}. El desfase aumenta.',
    'sixth-late': 'Era el sexto: se ha retrasado {offset}. El desfase aumenta.',
  }),

  // ── Under the pads that begin a run ──
  clickNow: 'Clic: {voice} al {volume} (cámbialo en la sala)',
} satisfies Translation<GridDrillMessages>)
