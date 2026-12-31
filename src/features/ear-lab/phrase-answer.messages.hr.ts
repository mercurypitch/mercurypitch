// ============================================================
// Giving a phrase back, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PhraseAnswerMessages } from './phrase-answer.messages'

export const MESSAGES = registerCatalog('i18n:ear-phrase-answer.hr', {
  // ── The answer is due ──
  sing: 'Otpjevaj ili odsviraj frazu svojim tempom pa\u00a0udahni.',
  tap: 'Ponovi frazu na ljestvici, ton po\u00a0ton.',
  ladder: plural({
    one: 'Ponovi {n}\u00a0ton',
    few: 'Ponovi {n}\u00a0tona',
    other: 'Ponovi {n}\u00a0tonova',
  }),

  // ── The big microphone, to a screen reader ──
  waiting: 'Otpjevaj ili odsviraj frazu',
  waitingNote: 'mikrofon se uključuje kad fraza utihne',
  close: 'Gotovo',
  closeNote: 'ili na trenutak zastani i\u00a0odgovor završava\u00a0sam',
  judged: 'Fraza je provjerena',
  judgedNote: 'niz perli pokazuje svaki ton',

  // ── What the microphone heard ──
  nothingHeard: 'mikrofon ništa nije čuo',
} satisfies Translation<PhraseAnswerMessages>)
