// ============================================================
// The rhythm lane's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The two rows are the `Ritmo` or the `Partitura`, and the singer: `Tú`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRhythmMessages } from './lit-rhythm.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rhythm.es', {
  // ── On the lane ──
  row: select({ call: 'Ritmo', chart: 'Partitura' }),
  rowYours: 'Tú',
  now: select({
    count: 'La entrada',
    call: 'El ritmo',
    response: 'Tu turno',
  }),
  told: select({
    call: 'El ritmo, escrito sobre el tuyo',
    chart: 'Tu compás frente a la partitura',
  }),

  // ── The lane, to a screen reader ──
  atRest: 'Un compás de ritmo, aún sin tocar',
  beat: select({
    count: 'Un compás de ritmo, cuenta de entrada, tiempo {beat}',
    call: 'Un compás de ritmo que suena, tiempo {beat}',
    response: 'Un compás de ritmo, tu turno, tiempo {beat}',
  }),
  waiting: 'Un compás de ritmo, tu turno: toca para empezarlo',
  allMet: select({
    call: 'Un compás de ritmo: cada golpe, en su sitio',
    chart: 'Un compás de ritmo: cada golpe de la partitura, en su sitio',
  }),
  notAllMet: 'Un compás de ritmo: {missed}, {extra}',
} satisfies Translation<LitRhythmMessages>)
