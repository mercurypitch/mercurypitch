// ============================================================
// The desk's strips of glass, to a screen reader, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A mixer is told by its channels, `un mixer a 6 canali`; a render is `il mix`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { LitDeskMessages } from './lit-desk.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-desk.it',
  {
    equalizer: 'EQ',

    // ── The instrument's name, to a screen reader ──
    atRest: plural({
      one: 'Un mixer a {n}\u00a0canale, fermo',
      many: 'Un mixer a {n}\u00a0di canali, fermo',
      other: 'Un mixer a {n}\u00a0canali, fermo',
    }),
    playing: plural({
      one: 'Un mixer a {n}\u00a0canale: senti il mix',
      many: 'Un mixer a {n}\u00a0di canali: senti il mix',
      other: 'Un mixer a {n}\u00a0canali: senti il mix',
    }),
    renderPlaying: select({
      first: 'Un mixer a 2\u00a0canali: senti il primo mix',
      second: 'Un mixer a 2\u00a0canali: senti il secondo mix',
    }),
    told: plural({
      one: 'Un mixer a {n}\u00a0canale: {answer}',
      many: 'Un mixer a {n}\u00a0di canali: {answer}',
      other: 'Un mixer a {n}\u00a0canali: {answer}',
    }),
    toldWithLift: plural({
      one: 'Un mixer a {n}\u00a0canale: {answer}, {lift}',
      many: 'Un mixer a {n}\u00a0di canali: {answer}, {lift}',
      other: 'Un mixer a {n}\u00a0canali: {answer}, {lift}',
    }),
  } satisfies Translation<LitDeskMessages>,
  { sameAsEnglish: ['equalizer'] },
)
