// ============================================================
// Giving a phrase back, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PhraseAnswerMessages } from './phrase-answer.messages'

export const MESSAGES = registerCatalog('i18n:ear-phrase-answer.it', {
  // ── The answer is due ──
  sing: 'Ripetila con la voce o con uno strumento, senza fretta, poi prendi fiato.',
  tap: 'Ripetila sulla scala, nota per nota.',
  ladder: plural({
    one: 'Ripeti {n}\u00a0nota',
    many: 'Ripeti {n}\u00a0di note',
    other: 'Ripeti {n}\u00a0note',
  }),

  // ── The big microphone, to a screen reader ──
  waiting: 'Ripetila con la voce o con uno strumento',
  waitingNote: 'il microfono si accende dopo la frase',
  close: 'Fine',
  closeNote:
    'oppure aspetta: dopo un momento di silenzio la risposta si chiude da\u00a0sola',
  judged: 'Frase controllata',
  judgedNote: 'la catena mostra ogni nota',

  // ── What the microphone heard ──
  nothingHeard: 'silenzio al microfono',
} satisfies Translation<PhraseAnswerMessages>)
