// ============================================================
// The Ear Lab's headline, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A month by itself arrives in the nominative, so it stands in brackets
// behind the number, never behind `u`. `index` has no full stop: a figure
// before one is read aloud as an ordinal.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarHeadlineMessages } from './ear-headline.messages'

export const MESSAGES = registerCatalog('i18n:ear-headline.hr', {
  // ── A sealed Index ──
  index: 'Mercury Index: {index}',
  indexWas: 'Prošli put: {index} ({month}).',
  sealed: 'Zapečaćen {date}.',

  // ── The cents, before a seal ──
  cents: plural({
    one: '{n}\u00a0cent.',
    few: '{n}\u00a0centa.',
    other: '{n}\u00a0centi.',
  }),
  centsWere: plural({
    one: 'Prvi put: {n}\u00a0cent ({month}).',
    few: 'Prvi put: {n}\u00a0centa ({month}).',
    other: 'Prvi put: {n}\u00a0centi ({month}).',
  }),
  unmarked: 'Kalibracija ostavlja crtu na\u00a0stupcu.',

  // ── Before either ──
  nothing: 'Još ništa nije izmjereno.',
  // The English promises two minutes, and the button beside it says about
  // one, so the line names the run and no time.
  nothingNext: 'Jedan krug vježbe „Za dlaku” daje ti prvo\u00a0očitanje.',
} satisfies Translation<EarHeadlineMessages>)
