// ============================================================
// Licenses and credits, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LicensesMessages } from './licenses.messages'

export const MESSAGES = registerCatalog('i18n:licenses.fr', {
  // ── The groups' titles ──
  libraries: 'Bibliothèques',
  phoneFrameworks: 'Composants du système',
  fonts: 'Polices',
  models: 'Modèles',
  songs: 'Chansons',
  otherSoftware: 'Autres logiciels',
  failed: 'La liste n’a pas pu être chargée. Ferme cette page, puis rouvre-la.',
  sourceWithCommit: 'Code source\u00a0: {address}, commit {commit}',
  source: 'Code source\u00a0: {address}',

  // ── An entry, opened ──
  // `par`, as Creative Commons credits a work in French: before a name it
  // never has to be shortened, as `de` would.
  creditBy: '{name} par {by}, {license}.',
  credit: '{name}, {license}.',
  songPage: 'Page de la chanson',
  licensePage: 'Page de la licence',
  sourceCode: 'Code source',
} satisfies Translation<LicensesMessages>)
