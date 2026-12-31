// ============================================================
// The effects on a singer's voice, their names, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). `Jeka`
// comes back, `odjek` rings on: so does Apple's Croatian tell the two effects
// apart. A nebula in the sky is a `maglica`, and a little shine is a `sjaj`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceFxMessages } from './voice-fx.messages'

export const MESSAGES = registerCatalog('i18n:voice-fx.hr', {
  slider: select({
    echo: 'Jeka',
    reverb: 'Odjek',
    hall: 'Dvorana',
  }),

  preset: select({
    Dry: 'Bez efekata',
    Starlight: 'Zvjezdani sjaj',
    Nebula: 'Maglica',
    Supernova: 'Supernova',
  }),
} satisfies Translation<VoiceFxMessages>)
