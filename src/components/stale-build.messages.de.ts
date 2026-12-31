// ============================================================
// A page of a version that is gone, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// phone app says the last four, the website all of them.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { StaleBuildMessages } from './stale-build.messages'

export const MESSAGES = registerCatalog('i18n:stale-build.de', {
  // ── The website was updated ──
  ready: 'Eine neue Version von Mercury Pitch ist da',
  updating: 'Die neueste Version wird geladen\u00a0…',
  notStuck:
    'Diese Seite läuft mit einer Version, die auf dem Server schon ersetzt ist, und die automatische Aktualisierung hat nicht geklappt. Lade die Seite neu, dann bekommst du die neueste Version.',

  // ── A part did not load ──
  reload: 'Neu laden',
  partMissing: 'Ein Teil dieser Seite wurde nicht geladen',
  loadingAgain: 'Wird neu geladen\u00a0…',
  reloadForRest: 'Lade die Seite neu, dann kommt auch der Rest.',
} satisfies Translation<StaleBuildMessages>)
