// ============================================================
// A page of a version that is gone, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// phone app says the last four, the website all of them.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { StaleBuildMessages } from './stale-build.messages'

export const MESSAGES = registerCatalog('i18n:stale-build.it', {
  // ── The website was updated ──
  ready: 'È pronta una nuova versione di Mercury\u00a0Pitch',
  updating: 'Aggiornamento all’ultima\u00a0versione…',
  notStuck:
    'Questa pagina usa una versione che il server ha già sostituito, e l’aggiornamento automatico non è riuscito. Ricaricala per avere l’ultima\u00a0versione.',

  // ── A part did not load ──
  reload: 'Ricarica',
  partMissing: 'Una parte di questa pagina non si è\u00a0caricata',
  loadingAgain: 'Nuovo caricamento…',
  reloadForRest: 'Ricarica la pagina per avere il\u00a0resto.',
} satisfies Translation<StaleBuildMessages>)
