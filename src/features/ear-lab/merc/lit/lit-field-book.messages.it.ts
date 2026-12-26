// ============================================================
// The song's timeline, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A song is `analizzata`; a landing is `una nota lunga`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitFieldBookMessages } from './lit-field-book.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-field-book.it', {
  // ── The heading ──
  reading: 'Analisi: {step}',
  read: 'Analizzata: {key}',
  notRead: 'Non ancora analizzata',
  withLength: '{heading} · {length}',

  // ── The rows ──
  row: select({
    home: 'Note lunghe',
    echo: 'Frasi',
    bassline: 'Movimenti della fondamentale',
  }),
  noRootMotions: 'nessuno trovato in questa canzone',

  // ── The drawing, to a screen reader ──
  nameReading: 'La linea del tempo della canzone: analisi in corso, {pct}%',
  nameNotRead: 'La linea del tempo della canzone, non ancora analizzata',
  nameRead:
    'La linea del tempo della canzone: {key}; {landings}, {phrases} e {rootMotions}',

  // ── The same without the step, or without the key ──
  readingSong: 'Analisi della canzone',
  readSong: 'Canzone analizzata',
  nameReadSong:
    'La linea del tempo della canzone, analizzata: {landings}, {phrases} e {rootMotions}',
} satisfies Translation<LitFieldBookMessages>)
