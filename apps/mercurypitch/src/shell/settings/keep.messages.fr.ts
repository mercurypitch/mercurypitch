// ============================================================
// Keep, in French (fr-FR): the sheet that offers an account
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KeepMessages } from './keep.messages'

export const MESSAGES = registerCatalog('i18n:keep.fr', {
  notNow: 'Pas maintenant',
  titleVoiceprint: 'Garder mon empreinte\u00a0vocale',
  titleProgress: 'Garder mes progrès',
  voiceprintLabel: 'Ton empreinte vocale',
  twin: 'Ta voix jumelle\u00a0: {twin}',
  everywhere: 'Tes progrès sur tous tes appareils et sur le web',
  findRange: 'Trouver d’abord ma tessiture. Environ 20 secondes.',
  // What the singer can open, not where it is kept: a guest's progress is
  // kept online as well.
  fact: select({
    phone: 'Sans compte, tu ne vois tes progrès que sur ce téléphone.',
    iPad: 'Sans compte, tu ne vois tes progrès que sur cet iPad.',
    tablet: 'Sans compte, tu ne vois tes progrès que sur cette tablette.',
  }),
  email: 'Continuer par e-\u2060mail',
} satisfies Translation<KeepMessages>)
