// ============================================================
// The desk's strips of glass, to a screen reader, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A strip of a desk is `un canal`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitDeskMessages } from './lit-desk.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-desk.es',
  {
    equalizer: 'EQ',

    // ── The instrument's name, to a screen reader ──
    atRest: plural({
      one: '{n} canal de la mesa, en reposo',
      many: '{n} de canales de la mesa, en reposo',
      other: '{n} canales de la mesa, en reposo',
    }),
    playing: plural({
      one: '{n} canal de la mesa: suena la mezcla',
      many: '{n} de canales de la mesa: suena la mezcla',
      other: '{n} canales de la mesa: suena la mezcla',
    }),
    renderPlaying: select({
      first: '2 canales de la mesa: suena la primera versión',
      second: '2 canales de la mesa: suena la segunda versión',
    }),
    told: plural({
      one: '{n} canal de la mesa: {answer}',
      many: '{n} de canales de la mesa: {answer}',
      other: '{n} canales de la mesa: {answer}',
    }),
    toldWithLift: plural({
      one: '{n} canal de la mesa: {answer}, {lift}',
      many: '{n} de canales de la mesa: {answer}, {lift}',
      other: '{n} canales de la mesa: {answer}, {lift}',
    }),
  } satisfies Translation<LitDeskMessages>,
  { sameAsEnglish: ['equalizer'] },
)
