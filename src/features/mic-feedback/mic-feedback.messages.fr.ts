// ============================================================
// The microphone's notices, in French (fr-FR): what it hears, what it misses
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). What
// the app marks is the notes and never the singer: it `compte tes notes
// justes`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicFeedbackMessages } from './mic-feedback.messages'

export const MESSAGES = registerCatalog('i18n:mic-feedback.fr', {
  // ── While a melody plays ──
  micOff:
    'Ton micro est désactivé. Active-le pour que l’app t’entende et compte tes notes justes pendant que tu suis la\u00a0mélodie.',
  noInput:
    'Ton micro est actif, mais Mercury Pitch ne reçoit aucun signal utilisable. Vérifie l’entrée choisie et ferme les autres onglets ou apps qui\u00a0l’utilisent.',
  tooQuiet:
    'Le signal est trop faible pour suivre la hauteur de tes notes. Approche-toi, vérifie le gain d’entrée et ferme les autres onglets ou apps qui utilisent ce\u00a0micro.',
  nudge:
    'Ton micro est désactivé. Active-le pour que l’app t’entende et compte tes notes justes pendant ta séance. Le bouton du micro l’active ou le désactive à tout\u00a0moment.',
  enableMic: 'Activer le micro',

  // ── Noise in the room sets off notes nobody sang ──
  microphone: 'Micro',
  noisy:
    'Le bruit ambiant déclenche des notes que personne ne chante. Essaie le réglage «\u00a0Bruyant\u00a0», ou un endroit plus\u00a0silencieux.',
  noisyStill:
    'Le bruit ambiant déclenche encore des notes que personne ne chante. Dans un endroit plus silencieux, le score sera plus\u00a0fidèle.',
  openMicSettings: 'Réglages du micro',

  // ── The check, from a Run button ──
  calibrateNeedsMic: 'Active ton micro pour calibrer la\u00a0sensibilité.',
  calibrating:
    'Calibration en cours. Ne fais pas de bruit pendant un\u00a0instant…',
  calibrated: select({
    quiet:
      'Sensibilité du micro\u00a0: «\u00a0Silencieux\u00a0» (bruit\u00a0ambiant).',
    home: 'Sensibilité du micro\u00a0: «\u00a0Chez toi\u00a0» (bruit\u00a0ambiant).',
    noisy:
      'Sensibilité du micro\u00a0: «\u00a0Bruyant\u00a0» (bruit\u00a0ambiant).',
  }),
} satisfies Translation<MicFeedbackMessages>)
