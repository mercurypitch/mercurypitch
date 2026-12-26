// ============================================================
// Giving a phrase back, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// An answer the microphone did not hear is `un silence`: it follows `ta
// réponse :` on a round's mark and `tu as entendu` on the plate, where `rien`
// would need another sentence.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PhraseAnswerMessages } from './phrase-answer.messages'

export const MESSAGES = registerCatalog('i18n:ear-phrase-answer.fr', {
  // ── The answer is due ──
  sing: 'Chante ou joue la phrase à ton rythme, puis\u00a0respire.',
  tap: 'Reproduis la phrase sur la gamme, note\u00a0après\u00a0note.',
  ladder: plural({
    one: 'Reproduis {n} note',
    many: 'Reproduis {n} de notes',
    other: 'Reproduis les {n} notes',
  }),

  // ── The big microphone, to a screen reader ──
  waiting: 'Chante ou joue la phrase',
  waitingNote: 'le micro s’ouvre quand elle est\u00a0finie',
  close: 'Terminé',
  closeNote: 'ou attends\u00a0: un moment de silence termine ta\u00a0réponse',
  judged: 'Phrase vérifiée',
  judgedNote: 'la chaîne montre chaque\u00a0note',

  // ── What the microphone heard ──
  nothingHeard: 'un silence au micro',
} satisfies Translation<PhraseAnswerMessages>)
