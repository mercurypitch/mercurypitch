// ============================================================
// Why the microphone did not start, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Koristi ga ovdje` is the button of src/components/mic-handoff.messages.ts,
// which has no Croatian yet: it takes these words.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MicErrorsMessages } from './mic-errors.messages'

export const MESSAGES = registerCatalog('i18n:mic-errors.hr', {
  denied:
    'Pristup mikrofonu nije dopušten. Dopusti ga u\u00a0pregledniku za\u00a0nastavak.',
  busy: 'Mikrofon koristi druga aplikacija ili kartica\u00a0preglednika.',
  otherTab:
    'Tvoj mikrofon koristi druga kartica sa stranicom Mercury\u00a0Pitch. Odaberi „Koristi ga ovdje” da ga premjestiš\u00a0ovamo.',
  none: 'Mikrofon nije pronađen.',
  unsupported: 'Ovaj preglednik ne može koristiti\u00a0mikrofon.',
  switched: 'Odabran je drugi mikrofon prije nego što se ovaj\u00a0uključio.',
  unknown: 'Mikrofon nije dostupan.',
} satisfies Translation<MicErrorsMessages>)
