// ============================================================
// The microphone's notices, in Italian (it-IT): what it hears, what it misses
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md),
// the three noise settings' names among them: “Silenzioso”, “A casa” and
// “Rumoroso”. What the app marks is the notes and never the singer: it
// `conta le note intonate`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicFeedbackMessages } from './mic-feedback.messages'

export const MESSAGES = registerCatalog('i18n:mic-feedback.it', {
  // ── While a melody plays ──
  micOff:
    'Il microfono è spento. Accendilo, così l’app ti sente e conta le note intonate mentre segui la\u00a0melodia.',
  noInput:
    'Il microfono è acceso, ma a Mercury Pitch non arriva nessun segnale utile. Controlla l’ingresso scelto e chiudi le altre app o schede del browser che lo\u00a0usano.',
  tooQuiet:
    'Il segnale è troppo debole per seguire la tua intonazione. Avvicinati, controlla il volume d’ingresso e chiudi le altre app o schede del browser che usano questo\u00a0microfono.',
  nudge:
    'Il microfono è spento. Accendilo, così l’app ti sente e conta le note intonate. Puoi accenderlo e spegnerlo quando vuoi con il pulsante del\u00a0microfono.',
  enableMic: 'Accendi il microfono',

  // ── Noise in the room sets off notes nobody sang ──
  microphone: 'Microfono',
  noisy:
    'Il rumore di fondo fa comparire note che nessuno canta. Prova l’impostazione “Rumoroso”, o spostati in un posto più\u00a0silenzioso.',
  noisyStill:
    'Il rumore di fondo fa ancora comparire note che nessuno canta. In un posto più silenzioso il punteggio sarà più\u00a0fedele.',
  openMicSettings: 'Apri le impostazioni',

  // ── The check, from a Run button ──
  calibrateNeedsMic: 'Accendi il microfono per calibrare la\u00a0sensibilità.',
  calibrating: 'Calibrazione: resta in silenzio per un\u00a0momento…',
  calibrated: select({
    quiet:
      'Sensibilità del microfono: “Silenzioso” (rumore\u00a0di\u00a0fondo).',
    home: 'Sensibilità del microfono: “A\u00a0casa” (rumore\u00a0di\u00a0fondo).',
    noisy: 'Sensibilità del microfono: “Rumoroso” (rumore\u00a0di\u00a0fondo).',
  }),
} satisfies Translation<MicFeedbackMessages>)
