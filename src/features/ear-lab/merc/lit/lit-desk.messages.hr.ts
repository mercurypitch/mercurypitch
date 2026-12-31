// ============================================================
// The mixing desk's strips, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitDeskMessages } from './lit-desk.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-desk.hr',
  {
    // The sign on a Croatian desk as well.
    equalizer: 'EQ',

    // ── The instrument's name, to a screen reader ──
    atRest: plural({
      one: 'Mikseta, {n}\u00a0kanal, nepomična',
      few: 'Mikseta, {n}\u00a0kanala, nepomična',
      other: 'Mikseta, {n}\u00a0kanala, nepomična',
    }),
    playing: plural({
      one: 'Mikseta, {n}\u00a0kanal: čuješ miks',
      few: 'Mikseta, {n}\u00a0kanala: čuješ miks',
      other: 'Mikseta, {n}\u00a0kanala: čuješ miks',
    }),
    renderPlaying: select({
      first: 'Mikseta, 2\u00a0kanala: čuješ prvi miks',
      second: 'Mikseta, 2\u00a0kanala: čuješ drugi miks',
    }),
    told: plural({
      one: 'Mikseta, {n}\u00a0kanal: {answer}',
      few: 'Mikseta, {n}\u00a0kanala: {answer}',
      other: 'Mikseta, {n}\u00a0kanala: {answer}',
    }),
    toldWithLift: plural({
      one: 'Mikseta, {n}\u00a0kanal: {answer}, {lift}',
      few: 'Mikseta, {n}\u00a0kanala: {answer}, {lift}',
      other: 'Mikseta, {n}\u00a0kanala: {answer}, {lift}',
    }),
  } satisfies Translation<LitDeskMessages>,
  { sameAsEnglish: ['equalizer'] },
)
