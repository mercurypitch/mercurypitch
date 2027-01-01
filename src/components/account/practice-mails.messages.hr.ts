// ============================================================
// Practice mails, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `E-pošta` is the post as a whole, and one of it is `poruka`. `Ti` has no past
// tense here, since that would say whether the singer is a man or a woman.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { PracticeMailsMessages } from './practice-mails.messages'

export const MESSAGES = registerCatalog('i18n:practice-mails.hr', {
  title: 'E-\u2060pošta o\u00a0vježbanju',
  about:
    'Dvije poruke u\u00a0prvom tjednu, zatim najviše jedna tjedno: tvoje vježbanje ili izazov tjedna. U\u00a0svakoj je poveznica kojom ih isključuješ.',
  turnedOn: 'E-\u2060pošta o\u00a0vježbanju je uključena',
  turnedOff: 'E-\u2060pošta o\u00a0vježbanju je isključena',
  question: 'Tvoj tjedan vježbanja, ponedjeljkom e-\u2060poštom?',
  yes: 'Da, može',
  no: 'Ne, hvala',
  close: 'Zatvori',
} satisfies Translation<PracticeMailsMessages>)
