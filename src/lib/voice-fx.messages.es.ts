// ============================================================
// The effects on a singer's voice, their names, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.8). `Sala` is what sound engineers call the hall. A voice with
// nothing on it is `Sin efectos`: `seco` is for the studio alone.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceFxMessages } from './voice-fx.messages'

export const MESSAGES = registerCatalog('i18n:voice-fx.es', {
  slider: select({ echo: 'Eco', reverb: 'Reverb', hall: 'Sala' }),
  preset: select({
    Dry: 'Sin efectos',
    Starlight: 'Luz estelar',
    Nebula: 'Nebulosa',
    Supernova: 'Supernova',
  }),
} satisfies Translation<VoiceFxMessages>)
