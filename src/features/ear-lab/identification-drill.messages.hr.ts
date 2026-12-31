// ============================================================
// The naming drills' shell, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `To je` is in the present, so that it stands before `kvinta`, `tritonus`
// and `kretanje prema gore` alike. `{drill}` in a rating's source can be a
// faculty (Home's is `Funkcija`), so no `vježba` stands before it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { IdentificationDrillMessages } from './identification-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-identification-drill.hr', {
  // ── The verdict, said over the stage ──
  right: 'Točno. {answer}.',
  wrong: 'To je {answer}. Slušaj opet.',
  answered: select({
    named: 'Tvoj odgovor: {pick}',
    tapped: 'Tvoj odgovor: {pick}',
    sang: 'Tvoj odgovor: {pick}',
  }),

  // ── The Begin pad, at rest ──
  rounds: plural({
    one: '{n}\u00a0pitanje',
    few: '{n}\u00a0pitanja',
    other: '{n}\u00a0pitanja',
  }),
  roundsAsking: plural({
    one: '{n}\u00a0pitanje · {asks}',
    few: '{n}\u00a0pitanja · {asks}',
    other: '{n}\u00a0pitanja · {asks}',
  }),

  // ── The plate after a run ──
  ratingSource: 'Rejting: {drill}',
  ratingSourceSet: 'Rejting: {drill}, ovaj izbor',
  missed: '{answer} (tvoj odgovor: {pick})',
} satisfies Translation<IdentificationDrillMessages>)
