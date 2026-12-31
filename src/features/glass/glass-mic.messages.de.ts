// ============================================================
// Break glass, the lines about the microphone, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// rest of this screen is src/lib/mic-panel.messages.de.ts.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassMicMessages } from './glass-mic.messages'

export const MESSAGES = registerCatalog('i18n:glass-mic.de', {
  here: 'Wir analysieren deine Stimme direkt\u00a0hier in deinem Browser.',
  quietWays:
    'Schließ andere Apps, die das Mikrofon vielleicht benutzen, prüfe im Browser die Erlaubnis für das Mikrofon und teste dann noch mal.',
} satisfies Translation<GlassMicMessages>)
