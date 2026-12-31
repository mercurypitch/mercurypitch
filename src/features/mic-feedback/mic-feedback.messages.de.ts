// ============================================================
// The microphone's notices, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicFeedbackMessages } from './mic-feedback.messages'

export const MESSAGES = registerCatalog('i18n:mic-feedback.de', {
  // ── While a melody plays ──
  micOff:
    'Dein Mikrofon ist aus. Schalte es ein, damit die App dich beim Mitsingen hört und deine Töne wertet.',
  noInput:
    'Dein Mikrofon ist an, aber bei Mercury Pitch kommt kein brauchbares Signal an. Prüfe den gewählten Eingang und schließ andere Tabs oder Apps, die ihn benutzen.',
  tooQuiet:
    'Das Signal ist zu schwach, um deiner Tonhöhe zu folgen. Geh näher heran, prüfe die Eingangsverstärkung und schließ andere Tabs oder Apps, die dieses Mikrofon benutzen.',
  nudge:
    'Dein Mikrofon ist aus. Schalte es ein, damit die App dich beim Üben hört und deine Töne wertet. Mit dem Mikrofonknopf kannst du es jederzeit ein- und ausschalten.',
  enableMic: 'Mikrofon einschalten',

  // ── Noise in the room sets off notes nobody sang ──
  microphone: 'Mikrofon',
  noisy:
    'Umgebungsgeräusche lösen Töne aus, die niemand singt. Probier die Einstellung „Laut“ oder such dir einen leiseren Ort.',
  noisyStill:
    'Umgebungsgeräusche lösen noch immer Töne aus, die niemand singt. An einem leiseren Ort wird die Wertung genauer.',
  openMicSettings: 'Mikrofon einstellen',

  // ── The check, from a Run button ──
  calibrateNeedsMic:
    'Schalte dein Mikrofon ein, um die Empfindlichkeit zu kalibrieren.',
  calibrating: 'Kalibrierung läuft. Sei einen Moment still\u00a0…',
  calibrated: select({
    quiet: 'Empfindlichkeit des Mikrofons: „Leise“ (Umgebungsgeräusche).',
    home: 'Empfindlichkeit des Mikrofons: „Zu Hause“ (Umgebungsgeräusche).',
    noisy: 'Empfindlichkeit des Mikrofons: „Laut“ (Umgebungsgeräusche).',
  }),
} satisfies Translation<MicFeedbackMessages>)
