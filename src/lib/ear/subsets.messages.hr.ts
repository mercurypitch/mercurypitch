// ============================================================
// A drill on only what a lesson taught, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// counts agree with `interval`, `stupanj` and `akord`, all masculine, and
// with `mjera`, feminine.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarSubsetsMessages } from './subsets.messages'

export const MESSAGES = registerCatalog('i18n:ear-subsets.hr', {
  // ── A list's last two words ──
  listAnd: '{list} i\u00a0{last}',
  listOr: '{list} ili\u00a0{last}',

  // ── What a set asks ──
  setLine: select({
    '2/6': 'Ovaj put samo {list}, dva od\u00a0šest.',
    '3/6': 'Ovaj put samo {list}, tri od\u00a0šest.',
    '4/6': 'Ovaj put samo {list}, četiri od\u00a0šest.',
    '5/6': 'Ovaj put samo {list}, pet od\u00a0šest.',
    '2/12': 'Ovaj put samo {list}, dva od\u00a0dvanaest.',
    '3/12': 'Ovaj put samo {list}, tri od\u00a0dvanaest.',
    '4/12': 'Ovaj put samo {list}, četiri od\u00a0dvanaest.',
    '5/12': 'Ovaj put samo {list}, pet od\u00a0dvanaest.',
    '6/12': 'Ovaj put samo {list}, šest od\u00a0dvanaest.',
    '7/12': 'Ovaj put samo {list}, sedam od\u00a0dvanaest.',
    '8/12': 'Ovaj put samo {list}, osam od\u00a0dvanaest.',
    '9/12': 'Ovaj put samo {list}, devet od\u00a0dvanaest.',
    '10/12': 'Ovaj put samo {list}, deset od\u00a0dvanaest.',
    '11/12': 'Ovaj put samo {list}, jedanaest od\u00a0dvanaest.',
  }),
  setLineMany: plural({
    one: 'Ovaj put samo {list}, {n} od {whole}\u00a0odgovora.',
    few: 'Ovaj put samo {list}, {n} od {whole}\u00a0odgovora.',
    other: 'Ovaj put samo {list}, {n} od {whole}\u00a0odgovora.',
  }),
  setLineMetres: select({
    '2/5': 'Ovaj put samo {list}, dvije od pet\u00a0mjera.',
    '3/5': 'Ovaj put samo {list}, tri od pet\u00a0mjera.',
    '4/5': 'Ovaj put samo {list}, četiri od pet\u00a0mjera.',
    '5/5': 'Ovaj put {list}, svih pet\u00a0mjera.',
  }),
  setLineMetresMany: plural({
    one: 'Ovaj put samo {list}, {n} od {whole}\u00a0mjera.',
    few: 'Ovaj put samo {list}, {n} od {whole}\u00a0mjera.',
    other: 'Ovaj put samo {list}, {n} od {whole}\u00a0mjera.',
  }),

  // ── After it ──
  ratingApart:
    'Imaju zaseban rejting, a onaj u vježbi „{drill}” ostaje\u00a0isti.',
} satisfies Translation<EarSubsetsMessages>)
