// ============================================================
// The cookie banner and Cookie settings, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// legal text: it says what the English says, no more and no less. The day
// stands in parentheses, since `il` would be wrong before the 8th and the 11th
// (section 5).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConsentBannerMessages } from './consent-banner.messages'

export const MESSAGES = registerCatalog('i18n:consent-banner.it', {
  name: 'Consenso ai cookie',
  ask: 'Vorremmo usare i cookie di Google per misurare l’efficacia dei nostri annunci e vedere come viene usato il sito.',
  onDevice:
    'In entrambi i casi, l’intonazione viene rilevata sul tuo\u00a0dispositivo.',
  privacyNotice: 'Informativa sulla\u00a0privacy',
  decline: 'Rifiuta',
  accept: 'Accetta',

  // ── Cookie settings ──
  close: 'Chiudi le impostazioni dei cookie',
  unchosen: 'Non hai ancora fatto una scelta per questo sito.',
  accepted: 'Hai accettato i cookie ({date}).',
  declined: 'Hai rifiutato i cookie ({date}).',
  acceptedUndated: 'Hai accettato i cookie su questo sito.',
  declinedUndated: 'Hai rifiutato i cookie su questo sito.',
  off: 'I cookie di Google sono disattivati per questo sito.',
} satisfies Translation<ConsentBannerMessages>)
