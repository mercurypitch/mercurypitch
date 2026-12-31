// ============================================================
// The sheet that offers an account, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Whatever one keeps is `spremi`, and the famous singer's name stands as
// the subject, so it takes no ending.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KeepMessages } from './keep.messages'

export const MESSAGES = registerCatalog('i18n:keep.hr', {
  notNow: 'Ne sada',
  titleVoiceprint: 'Spremi otisak glasa',
  titleProgress: 'Spremi svoj napredak',
  voiceprintLabel: 'Tvoj otisak glasa',
  twin: 'Raspon poput tvog ima {twin}.',
  everywhere: 'Tvoj napredak na svim uređajima i\u00a0na\u00a0webu',
  findRange: 'Prvo pronađi svoj raspon. Traje oko 20\u00a0sekundi.',
  // What the singer can open, not where it is kept: a guest's progress is
  // kept online as well.
  fact: select({
    phone: 'Bez računa vidiš svoj napredak samo na ovom\u00a0telefonu.',
    iPad: 'Bez računa vidiš svoj napredak samo na ovom\u00a0iPadu.',
    tablet: 'Bez računa vidiš svoj napredak samo na ovom\u00a0tabletu.',
  }),
  email: 'Nastavi e-\u2060poštom',
} satisfies Translation<KeepMessages>)
