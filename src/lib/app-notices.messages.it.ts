// ============================================================
// The notices at the top of the app, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// take is a `registrazione` in `takeSaving`: it is its sound that is being
// written.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AppNoticesMessages } from './app-notices.messages'

export const MESSAGES = registerCatalog('i18n:app-notices.it', {
  // ── The sound and the mic ──
  audioBlocked:
    'L’audio è bloccato. Tocca un punto qualsiasi per\u00a0attivarlo',
  audioInterrupted:
    'L’audio si è interrotto. Tocca un punto qualsiasi per\u00a0riprendere',
  soundStuck: 'L’audio non torna. Chiudi Mercury Pitch e riapri\u00a0l’app.',
  micLost:
    'Il microfono non risponde più. Forse è stato scollegato o lo usa un’altra\u00a0app.',

  // ── What could not be saved ──
  runNotSaved:
    'La tua sessione ha un punteggio, ma non è stata conservata nel tuo account. Controlla la connessione e fai un’altra\u00a0sessione.',
  bestNotSaved:
    'Il tuo nuovo record non è stato salvato su questo dispositivo. Forse lo spazio è\u00a0pieno.',
  melodiesFull:
    'Lo spazio è pieno: le ultime modifiche alle melodie non sono state salvate. Libera spazio per\u00a0conservarle.',
  melodiesNotSaved:
    'Le modifiche alle melodie non sono state salvate su questo\u00a0dispositivo.',
  songNotSaved:
    'Non c’è più spazio per conservare questa canzone. Puoi suonarla ora, ma non ci sarà più quando riaprirai Mercury\u00a0Pitch.',
  takeSaving:
    'Aspetta un momento: la registrazione si sta ancora salvando su questo\u00a0dispositivo.',

  // ── A song is in ──
  songLoaded: plural({
    one: 'Canzone caricata: “{name}” ({n}\u00a0nota)',
    many: 'Canzone caricata: “{name}” ({n}\u00a0di\u00a0note)',
    other: 'Canzone caricata: “{name}” ({n}\u00a0note)',
  }),
} satisfies Translation<AppNoticesMessages>)
