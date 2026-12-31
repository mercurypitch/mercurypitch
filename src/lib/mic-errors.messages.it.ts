// ============================================================
// Why the microphone did not start, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// `Usalo qui` is the button of src/components/mic-handoff.messages.ts, which
// has no Italian yet: it takes these words.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MicErrorsMessages } from './mic-errors.messages'

export const MESSAGES = registerCatalog('i18n:mic-errors.it', {
  denied:
    'L’accesso al microfono è stato negato. Consentilo nel tuo browser per\u00a0continuare.',
  busy: 'Un’altra app o un’altra scheda del browser sta usando il microfono.',
  otherTab:
    'Un’altra scheda di Mercury Pitch sta usando il tuo microfono. Scegli “Usalo qui” per spostarlo in questa.',
  none: 'Non è stato trovato nessun microfono.',
  unsupported: 'Questo browser non può usare un microfono.',
  switched: 'Il microfono è cambiato prima di accendersi.',
  unknown: 'Il microfono non è disponibile.',
} satisfies Translation<MicErrorsMessages>)
