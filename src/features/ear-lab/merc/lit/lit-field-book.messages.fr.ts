// ============================================================
// The song's timeline, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `Analysée` is said of the song.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitFieldBookMessages } from './lit-field-book.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-field-book.fr', {
  // ── The heading ──
  reading: 'Analyse\u00a0: {step}',
  read: 'Analysée\u00a0: {key}',
  notRead: 'Pas encore analysée',
  withLength: '{heading} · {length}',

  // ── The rows ──
  row: select({
    home: 'Notes longues',
    echo: 'Phrases',
    bassline: 'Mouvements de fondamentale',
  }),
  noRootMotions: 'aucun dans cette chanson',

  // ── The drawing, to a screen reader ──
  nameReading:
    'La ligne de temps de la chanson\u00a0: analyse en cours, {pct}\u00a0%',
  nameNotRead: 'La ligne de temps de la chanson, pas encore analysée',
  nameRead:
    'La ligne de temps de la chanson\u00a0: {key}\u00a0; {landings}, {phrases} et {rootMotions}',

  // ── The same without the step, or without the key ──
  readingSong: 'Analyse de la chanson',
  readSong: 'Chanson analysée',
  nameReadSong:
    'La ligne de temps de la chanson, analysée\u00a0: {landings}, {phrases} et {rootMotions}',
} satisfies Translation<LitFieldBookMessages>)
