// ============================================================
// A page of a version that is gone, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// phone app says the last four, the website all of them.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { StaleBuildMessages } from './stale-build.messages'

export const MESSAGES = registerCatalog('i18n:stale-build.fr', {
  // ── The website was updated ──
  ready: 'Une nouvelle version de Mercury\u00a0Pitch est disponible',
  updating: 'Mise à jour vers la dernière\u00a0version…',
  notStuck:
    'Cette page utilise une version que le serveur a déjà remplacée, et la mise à jour automatique n’a pas marché. Recharge-la pour avoir la dernière\u00a0version.',

  // ── A part did not load ──
  reload: 'Recharger',
  partMissing: 'Une partie de cette page ne s’est pas\u00a0chargée',
  loadingAgain: 'Nouveau chargement…',
  reloadForRest: 'Recharge la page pour avoir le\u00a0reste.',
} satisfies Translation<StaleBuildMessages>)
