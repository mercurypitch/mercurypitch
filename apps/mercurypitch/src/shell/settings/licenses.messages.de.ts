// ============================================================
// Licenses and credits, in German (de-DE): the words around the licenses
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). The
// licenses' names and texts stay in English.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LicensesMessages } from './licenses.messages'

export const MESSAGES = registerCatalog(
  'i18n:licenses.de',
  {
    // ── The groups' titles ──
    libraries: 'Bibliotheken',
    phoneFrameworks: 'Systemkomponenten',
    fonts: 'Schriften',
    models: 'Modelle',
    songs: 'Songs',
    otherSoftware: 'Weitere Software',
    failed:
      'Die Liste konnte nicht geladen werden. Schließ diese Seite und öffne sie noch mal.',
    sourceWithCommit: 'Quellcode: {address}, Commit {commit}',
    source: 'Quellcode: {address}',

    // ── An entry, opened ──
    creditBy: '{name} von {by}, {license}.',
    credit: '{name}, {license}.',
    songPage: 'Seite des Songs',
    licensePage: 'Seite der Lizenz',
    sourceCode: 'Quellcode',
  } satisfies Translation<LicensesMessages>,
  { sameAsEnglish: ['songs'] },
)
