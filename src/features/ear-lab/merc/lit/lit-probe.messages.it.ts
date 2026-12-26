// ============================================================
// The glass orb's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A degree is its number alone: `il grado 3`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LitProbeMessages } from './lit-probe.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-probe.it', {
  atRest: 'Una sfera di vetro sopra la scala',
  cadence:
    'Una sfera di vetro: accordo\u00a0{chord}\u00a0di\u00a04 della cadenza',
  ringing: 'Una sfera di vetro: senti la nota',
  told: 'Una sfera di vetro sopra la scala: grado\u00a0{degree}',
  home: 'casa',
} satisfies Translation<LitProbeMessages>)
