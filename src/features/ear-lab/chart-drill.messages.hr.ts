// ============================================================
// The Chart, a written bar tapped at sight, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `{values}` arrives in the nominative, joined by `ili`, so a set's line has
// the notes as its subject: `a u njima se ne pojavljuju triole ili
// šesnaestinke`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ChartDrillMessages } from './chart-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-chart-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · čitanje nota',
  description:
    'Takt je zapisan iznad tipke, a čuje se samo puls. Četiri klika zadaju tempo, onda aplikacija čeka: nema zvuka do tvog prvog udarca. On vrijedi kao prvi zapisani udarac, kad god dođe. Od tada te puls prati, a takt se puni slijeva nadesno. Ostatak kuckaj u istom tempu, svaki udarac redom i nijedan viška. Ovdje čitaš ritam, a u vježbi „Puls” ponavljaš ga po\u00a0sluhu.',

  // ── Before the first chart ──
  prompt: 'Zapisani takt, uz klik. Kuckaj ga iz\u00a0nota.',
  charts: plural({
    one: '{n}\u00a0takt',
    few: '{n}\u00a0takta',
    other: '{n}\u00a0taktova',
  }),
  chartsAsking: plural({
    one: '{n}\u00a0takt · {asks}',
    few: '{n}\u00a0takta · {asks}',
    other: '{n}\u00a0taktova · {asks}',
  }),
  asks: 'samo {values}',

  setLine: select({
    '3/15': 'Ovaj put samo tri od petnaest\u00a0taktova.',
    '4/15': 'Ovaj put samo četiri od petnaest\u00a0taktova.',
    '5/15': 'Ovaj put samo pet od petnaest\u00a0taktova.',
    '6/15': 'Ovaj put samo šest od petnaest\u00a0taktova.',
    '7/15': 'Ovaj put samo sedam od petnaest\u00a0taktova.',
    '8/15': 'Ovaj put samo osam od petnaest\u00a0taktova.',
    '9/15': 'Ovaj put samo devet od petnaest\u00a0taktova.',
    '10/15': 'Ovaj put samo deset od petnaest\u00a0taktova.',
    '11/15': 'Ovaj put samo jedanaest od petnaest\u00a0taktova.',
    '12/15': 'Ovaj put samo dvanaest od petnaest\u00a0taktova.',
    '13/15': 'Ovaj put samo trinaest od petnaest\u00a0taktova.',
    '14/15': 'Ovaj put samo četrnaest od petnaest\u00a0taktova.',
  }),
  setLineMany: plural({
    one: 'Ovaj put samo {n}\u00a0od\u00a0{whole}\u00a0taktova.',
    few: 'Ovaj put samo {n}\u00a0od\u00a0{whole}\u00a0taktova.',
    other: 'Ovaj put samo {n}\u00a0od\u00a0{whole}\u00a0taktova.',
  }),
  setLineWithout: select({
    '2/15':
      'Ovaj put samo dva od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '3/15':
      'Ovaj put samo tri od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '4/15':
      'Ovaj put samo četiri od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '5/15':
      'Ovaj put samo pet od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '6/15':
      'Ovaj put samo šest od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '7/15':
      'Ovaj put samo sedam od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '8/15':
      'Ovaj put samo osam od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '9/15':
      'Ovaj put samo devet od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '10/15':
      'Ovaj put samo deset od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '11/15':
      'Ovaj put samo jedanaest od petnaest taktova, a u njima nema podjela kao što su {values}.',
    '12/15':
      'Ovaj put samo dvanaest od petnaest taktova, a u njima nema podjela kao što su {values}.',
  }),
  setLineWithoutMany: plural({
    one: 'Ovaj put samo {n}\u00a0od\u00a0{whole}\u00a0taktova, a u njima nema podjela kao što su {values}.',
    few: 'Ovaj put samo {n}\u00a0od\u00a0{whole}\u00a0taktova, a u njima nema podjela kao što su {values}.',
    other:
      'Ovaj put samo {n}\u00a0od\u00a0{whole}\u00a0taktova, a u njima nema podjela kao što su {values}.',
  }),

  // ── Its rating ──
  ratingName: 'Iz nota',

  // ── On the pad, while the clicks count in and after the verdict ──
  padRead: 'Čitaj',
  padNextChart: 'stiže sljedeći takt',
} satisfies Translation<ChartDrillMessages>)
