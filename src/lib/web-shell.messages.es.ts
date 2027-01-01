// ============================================================
// The notices of the website's own page, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A new version is said as in stale-build.messages.es.ts, whose button
// `Cargar de nuevo` is a letter too long for this notice. A dropped file is
// said as in the Piano room (piano-room.messages.es.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WebShellMessages } from './web-shell.messages'

export const MESSAGES = registerCatalog('i18n:web-shell.es', {
  // ── While it opens ──
  opening: 'Preparando tu primera nota…',

  // ── Notices in the corner of the page ──
  updateTitle: 'Actualización',
  updateReady: 'Hay una nueva versión de\u00a0MercuryPitch.',
  updateReload: 'Recargar',
  pageHidden:
    'El ajuste «Modo de la app» oculta esa página (Ajustes\u00a0→\u00a0General).',
  exerciseNotFound: 'No se ha encontrado el ejercicio',
  presetLoaded: 'Se ha cargado la melodía compartida del\u00a0enlace',
  dropNotMidi:
    'Suelta aquí un archivo .mid o .midi para cargarlo como\u00a0melodía.',

  // ── The Sing page ──
  guide: 'Guía de canto',
  dropMidi: 'Suelta el archivo MIDI para cargarlo como melodía',

  // ── Inside another sentence ──
  thisExercise: 'este ejercicio',
} satisfies Translation<WebShellMessages>)
