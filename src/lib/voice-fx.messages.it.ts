// ============================================================
// The effects on a singer's voice, their names, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.8). `Reverb` is what musicians say, and `Riverbero` runs past its
// slider. `Chiaro di stelle` is made like `chiaro di luna`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceFxMessages } from './voice-fx.messages'

export const MESSAGES = registerCatalog('i18n:voice-fx.it', {
  slider: select({ echo: 'Eco', reverb: 'Reverb', hall: 'Sala' }),
  preset: select({
    Dry: 'Senza effetti',
    Starlight: 'Chiaro di stelle',
    Nebula: 'Nebulosa',
    Supernova: 'Supernova',
  }),
} satisfies Translation<VoiceFxMessages>)
