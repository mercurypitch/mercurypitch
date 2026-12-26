// ============================================================
// This phone, in Italian (it-IT): the facts a singer copies for support
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThisPhoneMessages } from './this-phone.messages'

export const MESSAGES = registerCatalog(
  'i18n:this-phone.it',
  {
    // ── The rows ──
    model: 'Modello',
    system: 'Sistema',
    app: 'App',
    graphics: 'Qualità grafica',
    audio: 'Audio',
    audioSession: 'Sessione audio',
    microphone: 'Microfono',

    // ── The values the app writes ──
    notAvailable: 'Non disponibile',
    // The three agree with `la qualità`.
    graphicsHigh: 'Alta',
    graphicsBalanced: 'Bilanciata',
    graphicsLow: 'Bassa',
    audioFirstSound: 'Al primo suono',
    sessionAuto: 'Automatica',
    sessionPlayback: 'Riproduzione',
    sessionPlayAndRecord: 'Audio e microfono',
    sessionAmbient: 'Ambiente',
    sessionTransient: 'Temporanea',
    sessionTransientSolo: 'Temporanea, esclusiva',
    microphoneOff: 'Disattivato',
    microphoneAllowed: 'Consentito',
    microphoneNotAsked: 'Non ancora richiesto',

    // ── Copy details ──
    copyDetails: 'Copia i dettagli',
    copied: 'Copiato',
    pasteLine:
      'Incollali nel messaggio che ci scrivi quando qualcosa non\u00a0funziona.',
  } satisfies Translation<ThisPhoneMessages>,
  { sameAsEnglish: ['app', 'audio'] },
)
