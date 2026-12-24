// ============================================================
// The Ear Lab's words about a lesson's set, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// What a set counts (intervals, degrees, chords) changes its gender from
// drill to drill, so the line in words names none of it: `vier von zwölf`. In
// digits it does, as a figure before the full stop would read as an ordinal.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarSubsetsMessages } from './subsets.messages'

export const MESSAGES = registerCatalog('i18n:ear-subsets.de', {
  listAnd: '{list} und {last}',
  listOr: '{list} oder {last}',

  setLine: select({
    '2/6': 'Diesmal nur {list}, zwei von sechs.',
    '3/6': 'Diesmal nur {list}, drei von sechs.',
    '4/6': 'Diesmal nur {list}, vier von sechs.',
    '5/6': 'Diesmal nur {list}, fünf von sechs.',
    '2/12': 'Diesmal nur {list}, zwei von zwölf.',
    '3/12': 'Diesmal nur {list}, drei von zwölf.',
    '4/12': 'Diesmal nur {list}, vier von zwölf.',
    '5/12': 'Diesmal nur {list}, fünf von zwölf.',
    '6/12': 'Diesmal nur {list}, sechs von zwölf.',
    '7/12': 'Diesmal nur {list}, sieben von zwölf.',
    '8/12': 'Diesmal nur {list}, acht von zwölf.',
    '9/12': 'Diesmal nur {list}, neun von zwölf.',
    '10/12': 'Diesmal nur {list}, zehn von zwölf.',
    '11/12': 'Diesmal nur {list}, elf von zwölf.',
  }),
  setLineMany: plural({
    one: 'Diesmal nur {list}, {n} von {whole} Antworten.',
    other: 'Diesmal nur {list}, {n} von {whole} Antworten.',
  }),
  setLineMetres: select({
    '2/5': 'Diesmal nur {list}, zwei der fünf Taktarten.',
    '3/5': 'Diesmal nur {list}, drei der fünf Taktarten.',
    '4/5': 'Diesmal nur {list}, vier der fünf Taktarten.',
    // `nur` and `alle` would contradict each other.
    '5/5': 'Diesmal {list}, alle fünf Taktarten.',
  }),
  setLineMetresMany: plural({
    one: 'Diesmal nur {list}, {n} der {whole} Taktarten.',
    other: 'Diesmal nur {list}, {n} der {whole} Taktarten.',
  }),

  ratingApart:
    'Dafür gibt es eine eigene Wertung: Deine Wertung für „{drill}“ bleibt, wie sie ist.',
} satisfies Translation<EarSubsetsMessages>)
