// ============================================================
// Licenses and credits, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LicensesMessages } from './licenses.messages'

export const MESSAGES = registerCatalog('i18n:licenses.it', {
  // ── The groups' titles ──
  libraries: 'Librerie',
  phoneFrameworks: 'Componenti di sistema',
  fonts: 'Font',
  models: 'Modelli',
  songs: 'Canzoni',
  otherSoftware: 'Altro software',
  failed: 'L’elenco non si è caricato. Chiudi questa pagina e riaprila.',
  sourceWithCommit: 'Codice sorgente: {address}, commit {commit}',
  source: 'Codice sorgente: {address}',

  // ── An entry, opened ──
  creditBy: '{name} di {by}, {license}.',
  credit: '{name}, {license}.',
  songPage: 'Pagina della canzone',
  licensePage: 'Pagina della licenza',
  sourceCode: 'Codice sorgente',
} satisfies Translation<LicensesMessages>)
