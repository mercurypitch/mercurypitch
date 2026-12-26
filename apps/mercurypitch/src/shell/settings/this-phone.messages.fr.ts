// ============================================================
// This phone, in French (fr-FR): the facts a singer copies for support
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ThisPhoneMessages } from './this-phone.messages'

export const MESSAGES = registerCatalog(
  'i18n:this-phone.fr',
  {
    // ── The rows ──
    model: 'Modèle',
    system: 'Système',
    app: 'App',
    graphics: 'Qualité graphique',
    audio: 'Audio',
    audioSession: 'Session audio',
    microphone: 'Micro',

    // ── The values the app writes ──
    notAvailable: 'Indisponible',
    // The three agree with `la qualité`.
    graphicsHigh: 'Haute',
    graphicsBalanced: 'Équilibrée',
    graphicsLow: 'Basse',
    audioFirstSound: 'Au premier son',
    sessionAuto: 'Automatique',
    sessionPlayback: 'Lecture',
    sessionPlayAndRecord: 'Lecture et micro',
    sessionAmbient: 'Ambiance',
    sessionTransient: 'Temporaire',
    sessionTransientSolo: 'Temporaire, seule',
    microphoneOff: 'Désactivé',
    microphoneAllowed: 'Autorisé',
    microphoneNotAsked: 'Pas encore demandé',

    // ── Copy details ──
    copyDetails: 'Copier les détails',
    copied: 'Copié',
    pasteLine:
      'Colle-les dans le message que tu nous écris quand quelque chose ne marche pas.',
  } satisfies Translation<ThisPhoneMessages>,
  { sameAsEnglish: ['app', 'audio'] },
)
