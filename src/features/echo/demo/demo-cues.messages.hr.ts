// Echo's demonstration in Croatian (hr-HR): its tooltips.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:echo-demo.hr', {
  call: 'Prvo ja pjevam frazu. Svaki prsten je jedan ton.',
  early: 'Prerano. Pričekaj moj zadnji ton.',
  flat: 'Prenisko, pa zvijezda ostaje tamna. Otpjevaj taj ton malo više.',
  lands: 'Na tonu: pali se njegova zvijezda.',
  joins: 'Svaki ton je čist. Fraza odlazi među zvijezde.',
  score: 'Broji se svaki čist ton.',
} satisfies Translation<EchoDemoMessages>)
