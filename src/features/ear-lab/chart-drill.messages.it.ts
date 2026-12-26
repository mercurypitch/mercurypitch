// ============================================================
// The Chart, a written bar tapped at sight, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A chart, the bar that is written, is `la battuta`: `12 battute`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ChartDrillMessages } from './chart-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-chart-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · lettura a prima vista',
  description:
    'Il ritmo è scritto sopra il tasto, e senti solo la pulsazione. Quattro clic danno il tempo, poi l’app aspetta: nessun suono fino al tuo primo colpo, che vale come il primo colpo scritto, in qualunque momento arrivi. Da lì la pulsazione ti accompagna e la battuta si riempie da sinistra a destra. Batti il resto tenendo il tempo, ogni colpo in ordine e nessuno in più. Qui leggi il ritmo; in “Pulsazione” lo ripeti a\u00a0orecchio.',

  // ── Before the first chart ──
  prompt: 'Una battuta scritta, con il clic. Batti il ritmo a prima vista.',
  charts: plural({
    one: '{n}\u00a0battuta',
    many: '{n}\u00a0di battute',
    other: '{n}\u00a0battute',
  }),
  // A million would need `di`, and the slot has no room for it.
  chartsAsking: plural({
    one: '{n}\u00a0battuta · {asks}',
    many: '{n}\u00a0battute · {asks}',
    other: '{n}\u00a0battute · {asks}',
  }),
  asks: 'solo {values}',

  setLine: select({
    '3/15': 'Questa volta solo tre delle quindici\u00a0battute.',
    '4/15': 'Questa volta solo quattro delle quindici\u00a0battute.',
    '5/15': 'Questa volta solo cinque delle quindici\u00a0battute.',
    '6/15': 'Questa volta solo sei delle quindici\u00a0battute.',
    '7/15': 'Questa volta solo sette delle quindici\u00a0battute.',
    '8/15': 'Questa volta solo otto delle quindici\u00a0battute.',
    '9/15': 'Questa volta solo nove delle quindici\u00a0battute.',
    '10/15': 'Questa volta solo dieci delle quindici\u00a0battute.',
    '11/15': 'Questa volta solo undici delle quindici\u00a0battute.',
    '12/15': 'Questa volta solo dodici delle quindici\u00a0battute.',
    '13/15': 'Questa volta solo tredici delle quindici\u00a0battute.',
    '14/15': 'Questa volta solo quattordici delle quindici\u00a0battute.',
  }),
  setLineMany: plural({
    one: 'Questa volta solo {n}\u00a0battuta su\u00a0{whole}.',
    many: 'Questa volta solo {n}\u00a0di battute su\u00a0{whole}.',
    other: 'Questa volta solo {n}\u00a0battute su\u00a0{whole}.',
  }),
  setLineWithout: select({
    '2/15':
      'Questa volta solo due delle quindici battute, nessuna con {values}.',
    '3/15':
      'Questa volta solo tre delle quindici battute, nessuna con {values}.',
    '4/15':
      'Questa volta solo quattro delle quindici battute, nessuna con {values}.',
    '5/15':
      'Questa volta solo cinque delle quindici battute, nessuna con {values}.',
    '6/15':
      'Questa volta solo sei delle quindici battute, nessuna con {values}.',
    '7/15':
      'Questa volta solo sette delle quindici battute, nessuna con {values}.',
    '8/15':
      'Questa volta solo otto delle quindici battute, nessuna con {values}.',
    '9/15':
      'Questa volta solo nove delle quindici battute, nessuna con {values}.',
    '10/15':
      'Questa volta solo dieci delle quindici battute, nessuna con {values}.',
    '11/15':
      'Questa volta solo undici delle quindici battute, nessuna con {values}.',
    '12/15':
      'Questa volta solo dodici delle quindici battute, nessuna con {values}.',
  }),
  setLineWithoutMany: plural({
    one: 'Questa volta solo {n}\u00a0battuta su\u00a0{whole}, nessuna con {values}.',
    many: 'Questa volta solo {n}\u00a0di battute su\u00a0{whole}, nessuna con {values}.',
    other:
      'Questa volta solo {n}\u00a0battute su\u00a0{whole}, nessuna con {values}.',
  }),

  // ── Its rating ──
  ratingName: 'A prima vista',

  // ── On the pad, while the clicks count in and after the verdict ──
  padRead: 'Leggi',
  padNextChart: 'arriva la prossima battuta',
} satisfies Translation<ChartDrillMessages>)
