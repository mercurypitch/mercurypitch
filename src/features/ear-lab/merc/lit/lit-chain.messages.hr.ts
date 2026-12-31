// ============================================================
// The chain of beads over its ladder, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitChainMessages } from './lit-chain.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-chain.hr', {
  // ── The instrument's name, to a screen reader ──
  hidden: plural({
    one: 'Niz od {n}\u00a0perle, visine su još skrivene',
    few: 'Niz od {n}\u00a0perle, visine su još skrivene',
    other: 'Niz od {n}\u00a0perli, visine su još skrivene',
  }),
  sounding: plural({
    one: 'Niz od {n}\u00a0perle: čuješ {note}.\u00a0ton',
    few: 'Niz od {n}\u00a0perle: čuješ {note}.\u00a0ton',
    other: 'Niz od {n}\u00a0perli: čuješ {note}.\u00a0ton',
  }),
  allMatched: plural({
    one: 'Niz od {n}\u00a0perle na ljestvici, bez promašaja',
    few: 'Niz od {n}\u00a0perle na ljestvici, bez promašaja',
    other: 'Niz od {n}\u00a0perli na ljestvici, bez promašaja',
  }),
  someOff: plural({
    one: 'Niz od {n}\u00a0perle na ljestvici, promašeno: {missed}',
    few: 'Niz od {n}\u00a0perle na ljestvici, promašeno: {missed}',
    other: 'Niz od {n}\u00a0perli na ljestvici, promašeno: {missed}',
  }),

  // ── Drawn on the ladder ──
  heldUnder: 'Akord I traje ispod linije basa',
  firstSlip: 'zapelo na {note}.\u00a0tonu',
} satisfies Translation<LitChainMessages>)
