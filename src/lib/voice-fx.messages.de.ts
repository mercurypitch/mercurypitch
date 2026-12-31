// ============================================================
// The effects on a singer's voice, their names, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.8). German has a word of its own for reverb, `Hall`, so the hall
// is a `Saal`. A `Nebel` is a fog, and the astronomer's nebula too: both are
// what this setting sounds like.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceFxMessages } from './voice-fx.messages'

export const MESSAGES = registerCatalog('i18n:voice-fx.de', {
  slider: select({ echo: 'Echo', reverb: 'Hall', hall: 'Saal' }),
  preset: select({
    Dry: 'Ohne Effekte',
    Starlight: 'Sternenlicht',
    Nebula: 'Nebel',
    Supernova: 'Supernova',
  }),
} satisfies Translation<VoiceFxMessages>)
