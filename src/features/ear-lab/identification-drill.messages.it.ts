// ============================================================
// The naming drills' shell, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// An answer inside a sentence brings its own article, `una terza maggiore`,
// so `{pick}` stands behind a colon and nothing here agrees with it.
//
// A drill's name in quotation marks stands behind `in`: `della “Salto”` and
// `di “Accordi”` would each want a preposition of their own.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { IdentificationDrillMessages } from './identification-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-identification-drill.it', {
  // ── The verdict, said over the stage ──
  right: 'Sì. {answer}.',
  wrong: 'Era {answer}. Ascolta di nuovo.',
  answered: select({
    named: 'La tua risposta: {pick}',
    tapped: 'La tua risposta: {pick}',
    sang: 'La tua risposta: {pick}',
  }),

  // ── The Begin pad, at rest ──
  rounds: plural({
    one: '{n}\u00a0domanda',
    many: '{n}\u00a0di domande',
    other: '{n}\u00a0domande',
  }),
  // A million would need `di`, and the slot has no room for it.
  roundsAsking: plural({
    one: '{n}\u00a0domanda · {asks}',
    many: '{n}\u00a0domande · {asks}',
    other: '{n}\u00a0domande · {asks}',
  }),

  // ── The plate after a run ──
  ratingSource: 'Valutazione in “{drill}”',
  ratingSourceSet: 'Valutazione in “{drill}” su questa selezione',
  missed: '{answer} (la tua risposta: {pick})',
} satisfies Translation<IdentificationDrillMessages>)
