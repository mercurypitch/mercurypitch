// ============================================================
// The microphone's notices, in Croatian (hr-HR): what it hears, and what it
// misses
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The app is the subject wherever a note is counted, so that no order reads
// as one to the singer.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicFeedbackMessages } from './mic-feedback.messages'

export const MESSAGES = registerCatalog('i18n:mic-feedback.hr', {
  // ── While a melody plays ──
  micOff:
    'Mikrofon je isključen. Uključi ga da te aplikacija čuje i boduje tvoje pjevanje uz\u00a0melodiju.',
  noInput:
    'Mikrofon je uključen, ali do aplikacije Mercury Pitch ne stiže upotrebljiv signal. Provjeri odabrani ulaz i zatvori druge aplikacije ili kartice preglednika koje ga\u00a0koriste.',
  tooQuiet:
    'Signal je preslab za praćenje visine tona. Priđi bliže, provjeri ulaznu glasnoću i zatvori druge aplikacije ili kartice preglednika koje koriste ovaj\u00a0mikrofon.',
  nudge:
    'Mikrofon je isključen. Uključi ga da te aplikacija čuje i boduje tvoje pjevanje. Možeš ga uključiti i isključiti kad god želiš, gumbom s\u00a0mikrofonom.',
  enableMic: 'Uključi mikrofon',

  // ── Noise in the room sets off notes nobody sang ──
  microphone: 'Mikrofon',
  noisy:
    'Pozadinska buka stvara tonove koje nitko ne pjeva. Probaj postavku „Bučno” ili nađi tiše\u00a0mjesto.',
  noisyStill:
    'Pozadinska buka i dalje stvara tonove koje nitko ne pjeva. Na tišem mjestu rezultat će biti\u00a0točniji.',
  openMicSettings: 'Postavke mikrofona',

  // ── The check, from a Run button ──
  calibrateNeedsMic: 'Uključi mikrofon, pa podesi\u00a0osjetljivost.',
  calibrating: 'Mikrofon mjeri buku. Trenutak\u00a0tišine…',
  calibrated: select({
    quiet: 'Osjetljivost mikrofona: „Tiho” (pozadinska\u00a0buka).',
    home: 'Osjetljivost mikrofona: „Kod\u00a0kuće” (pozadinska\u00a0buka).',
    noisy: 'Osjetljivost mikrofona: „Bučno” (pozadinska\u00a0buka).',
  }),
} satisfies Translation<MicFeedbackMessages>)
