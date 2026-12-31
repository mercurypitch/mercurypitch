// ============================================================
// The rhythm lane of Pulse and The Chart, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// rhythm to give back is `uzorak` on the drawing, and a written one `zapis`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRhythmMessages } from './lit-rhythm.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rhythm.hr', {
  // ── On the lane ──
  row: select({ call: 'Uzorak', chart: 'Zapis' }),
  rowYours: 'Ti',
  now: select({
    count: 'Uvodno brojanje',
    call: 'Uzorak',
    response: 'Ti si na redu',
  }),
  told: select({
    call: 'Uzorak, a ispod njega tvoj ritam',
    chart: 'Zapis, a ispod njega tvoj takt',
  }),

  // ── The lane, to a screen reader ──
  atRest: 'Takt ritma, još nije počeo',
  beat: select({
    count: 'Takt ritma, uvodno brojanje, {beat}.\u00a0doba',
    call: 'Takt ritma, uzorak, {beat}.\u00a0doba',
    response: 'Takt ritma, ti si na redu, {beat}.\u00a0doba',
  }),
  waiting: 'Takt ritma, ti si na redu: pokreće ga prvi udarac',
  allMet: select({
    call: 'Takt ritma: svaki udarac uzorka je na mjestu',
    chart: 'Takt ritma: svaki zapisani udarac je na mjestu',
  }),
  notAllMet: 'Takt ritma: {missed}, {extra}',
} satisfies Translation<LitRhythmMessages>)
