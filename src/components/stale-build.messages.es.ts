// ============================================================
// A page of a version that is gone, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). The
// phone app says the last four, the website all of them.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { StaleBuildMessages } from './stale-build.messages'

export const MESSAGES = registerCatalog('i18n:stale-build.es', {
  // ── The website was updated ──
  ready: 'Hay una nueva versión de Mercury Pitch',
  updating: 'Actualizando a la última versión…',
  notStuck:
    'Esta página usa una versión que el servidor ya ha sustituido, y la actualización automática no ha funcionado. Vuelve a cargarla para tener la última versión.',

  // ── A part did not load ──
  reload: 'Cargar de nuevo',
  partMissing: 'Una parte de esta página no se ha cargado',
  loadingAgain: 'Cargando de nuevo…',
  reloadForRest: 'Vuelve a cargar la página para ver el resto.',
} satisfies Translation<StaleBuildMessages>)
