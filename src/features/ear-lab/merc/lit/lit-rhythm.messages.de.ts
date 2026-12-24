// ============================================================
// The rhythm lane's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The two rows are the `Vorgabe` or the `Noten`, and the singer: `Du`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitRhythmMessages } from './lit-rhythm.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-rhythm.de', {
  // ── On the lane ──
  row: select({ call: 'Vorgabe', chart: 'Noten' }),
  rowYours: 'Du',
  now: select({
    count: 'Einzähler',
    call: 'Vorgabe',
    response: 'Du bist dran',
  }),
  told: select({
    call: 'Die Vorgabe in Noten, darunter deine Schläge',
    chart: 'Die Noten, darunter deine Schläge',
  }),

  // ── The lane, to a screen reader ──
  atRest: 'Ein Takt Rhythmus, noch nichts gespielt',
  beat: select({
    count: 'Ein Takt Rhythmus, Einzähler, Zählzeit {beat}',
    call: 'Ein Takt Rhythmus, die Vorgabe, Zählzeit {beat}',
    response: 'Ein Takt Rhythmus, du bist dran, Zählzeit {beat}',
  }),
  waiting: 'Ein Takt Rhythmus, du bist dran: Tippe, um ihn zu starten',
  allMet: select({
    call: 'Ein Takt Rhythmus: jeder Schlag der Vorgabe getroffen',
    chart: 'Ein Takt Rhythmus: jeder notierte Schlag getroffen',
  }),
  notAllMet: 'Ein Takt Rhythmus: {missed}, {extra}',
} satisfies Translation<LitRhythmMessages>)
