// ============================================================
// Why the microphone did not start, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). `Hier
// benutzen` is the button of src/components/mic-handoff.messages.ts, which has
// no German yet: it takes these words.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MicErrorsMessages } from './mic-errors.messages'

export const MESSAGES = registerCatalog('i18n:mic-errors.de', {
  denied:
    'Der Zugriff auf das Mikrofon wurde abgelehnt. Erlaube ihn in deinem Browser, um\u00a0weiterzumachen.',
  busy: 'Eine andere App oder ein anderer Tab im Browser benutzt das Mikrofon.',
  otherTab:
    'Ein anderer Tab mit Mercury Pitch benutzt dein Mikrofon. Wähle „Hier benutzen“, um es hierherzuholen.',
  none: 'Es wurde kein Mikrofon gefunden.',
  unsupported: 'Dieser Browser kann kein Mikrofon benutzen.',
  switched: 'Ein anderes Mikrofon wurde gewählt, bevor dieses an war.',
  unknown: 'Das Mikrofon ist nicht verfügbar.',
} satisfies Translation<MicErrorsMessages>)
