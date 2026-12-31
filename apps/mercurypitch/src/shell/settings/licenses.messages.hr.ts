// ============================================================
// Licenses and credits, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Who made a song stands between commas: behind "od" the name would have
// to change.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LicensesMessages } from './licenses.messages'

export const MESSAGES = registerCatalog('i18n:licenses.hr', {
  // ── The groups' titles ──
  libraries: 'Programske biblioteke',
  phoneFrameworks: 'Komponente sustava',
  fonts: 'Fontovi',
  models: 'Modeli',
  songs: 'Pjesme',
  otherSoftware: 'Ostali softver',
  failed: 'Popis se nije učitao. Zatvori ovu stranicu i otvori je\u00a0ponovo.',
  sourceWithCommit: 'Izvorni kod: {address}, commit {commit}',
  source: 'Izvorni kod: {address}',

  // ── An entry, opened ──
  creditBy: '{name}, {by}, {license}.',
  credit: '{name}, {license}.',
  songPage: 'Stranica pjesme',
  licensePage: 'Stranica licence',
  sourceCode: 'Izvorni kod',
} satisfies Translation<LicensesMessages>)
