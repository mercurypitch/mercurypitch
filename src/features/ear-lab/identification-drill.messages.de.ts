// ============================================================
// The naming drills' shell, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// What the singer gave stands after a colon in every line, however it was
// given: `eine Quinte` would be `einen Tritonus` after a verb.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { IdentificationDrillMessages } from './identification-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-identification-drill.de', {
  // ── The verdict, said over the stage ──
  right: 'Ja. {answer}.',
  wrong: 'Das war {answer}. Hör noch mal zu.',
  answered: select({
    named: 'Deine Antwort: {pick}',
    tapped: 'Deine Antwort: {pick}',
    sang: 'Deine Antwort: {pick}',
  }),

  // ── The Begin pad, at rest ──
  rounds: plural({ one: '{n} Frage', other: '{n} Fragen' }),
  roundsAsking: plural({
    one: '{n} Frage · {asks}',
    other: '{n} Fragen · {asks}',
  }),

  // ── The plate after a run ──
  ratingSource: 'Wertung für „{drill}“',
  ratingSourceSet: 'Wertung für „{drill}“ in dieser Auswahl',
  missed: '{answer} (deine Antwort: {pick})',
} satisfies Translation<IdentificationDrillMessages>)
