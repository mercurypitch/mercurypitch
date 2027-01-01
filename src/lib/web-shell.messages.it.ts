// ============================================================
// The notices of the website's own page, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A new version is said as in stale-build.messages.it.ts, and a dropped file
// as in the Piano room (piano-room.messages.it.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WebShellMessages } from './web-shell.messages'

export const MESSAGES = registerCatalog('i18n:web-shell.it', {
  // ── While it opens ──
  opening: 'Preparazione della tua prima nota…',

  // ── Notices in the corner of the page ──
  updateTitle: 'Aggiornamento',
  updateReady: 'È pronta una nuova versione di\u00a0MercuryPitch.',
  updateReload: 'Ricarica',
  pageHidden:
    'L’impostazione “Modalità dell’app” nasconde la pagina richiesta (Impostazioni\u00a0→\u00a0Generali).',
  exerciseNotFound: 'Esercizio non trovato',
  presetLoaded: 'Melodia condivisa caricata dal link',
  dropNotMidi:
    'Trascina qui un file .mid o .midi per caricarlo come\u00a0melodia.',

  // ── The Sing page ──
  guide: 'Guida al canto',
  dropMidi: 'Trascina qui il file MIDI per caricarlo come melodia',

  // ── Inside another sentence ──
  thisExercise: 'questo esercizio',
} satisfies Translation<WebShellMessages>)
