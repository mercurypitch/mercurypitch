// ============================================================
// The rhythm lane's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A call is `il ritmo` while it sounds and `il modello` over its row; a chart
// is `lo spartito` there. The singer's own are `i tuoi colpi`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRhythmMessages } from './lit-rhythm.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rhythm.it', {
  // ── On the lane ──
  row: select({ call: 'Modello', chart: 'Spartito' }),
  rowYours: 'Tu',
  now: select({
    count: 'Conteggio',
    call: 'Il modello',
    response: 'Tocca a te',
  }),
  told: select({
    call: 'Il modello, scritto sopra i tuoi colpi',
    chart: 'La tua battuta e lo spartito a confronto',
  }),

  // ── The lane, to a screen reader ──
  atRest: 'Una battuta di ritmo, non ancora iniziata',
  beat: select({
    count: 'Una battuta di ritmo, conteggio, battito\u00a0{beat}',
    call: 'Una battuta di ritmo, il modello, battito\u00a0{beat}',
    response: 'Una battuta di ritmo, tocca a te, battito\u00a0{beat}',
  }),
  waiting: 'Una battuta di ritmo, tocca a te: batti per farla partire',
  allMet: select({
    call: 'Una battuta di ritmo: ci sono tutti i colpi del modello',
    chart: 'Una battuta di ritmo: ci sono tutti i colpi dello spartito',
  }),
  // The extra ones first: `in più` behind the other count would count both.
  notAllMet: 'Una battuta di ritmo: {extra}, e {missed}',
} satisfies Translation<LitRhythmMessages>)
