// Home note's demonstration in Croatian (hr-HR): its tooltips.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:home-note-demo.hr', {
  band: 'Bend odsvira nekoliko akorda u jednom tonalitetu i stane.',
  turn: 'Onda otpjevaj ton koji zvuči kao dom, na svjetlu svjetionika.',
  chord: 'To je bio ton zadnjeg akorda, a ne dom. Slušaj: ovo je dom.',
  home: 'Dom, kamo se akordi vraćaju: svjetlo se pali.',
} satisfies Translation<HomeNoteDemoMessages>)
