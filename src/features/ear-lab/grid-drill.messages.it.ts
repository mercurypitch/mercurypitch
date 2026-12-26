// ============================================================
// The Grid's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GridDrillMessages } from './grid-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-grid-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · millisecondi',
  description:
    'Sei clic su una griglia perfettamente regolare. Uno degli ultimi quattro arriva un po’ in anticipo o un po’ in ritardo. Indica quale. Lo scarto si riduce fino al più piccolo difetto di tempo che il tuo orecchio nota ancora, in millisecondi. Qui ascolti soltanto: non batti mai, quindi l’andata e ritorno del suono nel tuo dispositivo non entra in questo\u00a0numero.',

  // ── Before the first question ──
  prompt:
    'Sei clic su una griglia regolare. Uno degli ultimi quattro è in anticipo o in ritardo.',

  // ── The answer is due ──
  question:
    'Quale clic era fuori tempo: il terzo, il quarto, il quinto o il sesto?',
  padsName: 'Quale clic era fuori tempo?',
  // The number over the rod: `Quarto` breaks in two on a phone 320 px wide once
  // its pad carries a mark.
  pad: select({
    third: '3º',
    fourth: '4º',
    fifth: '5º',
    sixth: '6º',
  }),

  // ── The staircase's level ──
  caption: 'Scarto',

  // ── The verdict, said over the stage ──
  right: select({
    'third-early': 'Sì. Il terzo clic era in anticipo di {offset}.',
    'third-late': 'Sì. Il terzo clic era in ritardo di {offset}.',
    'fourth-early': 'Sì. Il quarto clic era in anticipo di {offset}.',
    'fourth-late': 'Sì. Il quarto clic era in ritardo di {offset}.',
    'fifth-early': 'Sì. Il quinto clic era in anticipo di {offset}.',
    'fifth-late': 'Sì. Il quinto clic era in ritardo di {offset}.',
    'sixth-early': 'Sì. Il sesto clic era in anticipo di {offset}.',
    'sixth-late': 'Sì. Il sesto clic era in ritardo di {offset}.',
  }),
  wrong: select({
    'third-early': 'Era il terzo, in anticipo di {offset}.',
    'third-late': 'Era il terzo, in ritardo di {offset}.',
    'fourth-early': 'Era il quarto, in anticipo di {offset}.',
    'fourth-late': 'Era il quarto, in ritardo di {offset}.',
    'fifth-early': 'Era il quinto, in anticipo di {offset}.',
    'fifth-late': 'Era il quinto, in ritardo di {offset}.',
    'sixth-early': 'Era il sesto, in anticipo di {offset}.',
    'sixth-late': 'Era il sesto, in ritardo di {offset}.',
  }),
  widens: 'Lo\u00a0scarto\u00a0aumenta.',

  // ── Under the pads that begin a run ──
  clickNow: 'Clic: {voice}, volume {volume} (si cambia nella stanza)',
} satisfies Translation<GridDrillMessages>)
