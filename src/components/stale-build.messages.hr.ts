// ============================================================
// A page of a version that is gone, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// phone app says the last four, the website all of them.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { StaleBuildMessages } from './stale-build.messages'

export const MESSAGES = registerCatalog('i18n:stale-build.hr', {
  // ── The website was updated ──
  ready: 'Dostupna je nova verzija aplikacije Mercury\u00a0Pitch',
  updating: 'Ažuriranje na najnoviju\u00a0verziju…',
  notStuck:
    'Ova stranica radi na verziji koju je poslužitelj već zamijenio, a automatsko ažuriranje nije uspjelo. Učitaj stranicu ponovo da dobiješ najnoviju\u00a0verziju.',

  // ── A part did not load ──
  reload: 'Učitaj ponovo',
  partMissing: 'Dio ove stranice nije se\u00a0učitao',
  loadingAgain: 'Ponovno učitavanje…',
  reloadForRest: 'Učitaj stranicu ponovo da dobiješ i\u00a0ostatak.',
} satisfies Translation<StaleBuildMessages>)
