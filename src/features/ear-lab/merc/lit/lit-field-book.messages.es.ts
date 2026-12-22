// ============================================================
// The song's timeline, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitFieldBookMessages } from './lit-field-book.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-field-book.es', {
  // ── The heading ──
  reading: 'Analizando: {step}',
  read: 'Analizada: {key}',
  notRead: 'Aún sin analizar',
  withLength: '{heading} · {length}',

  // ── The rows ──
  row: select({
    home: 'Notas largas',
    echo: 'Frases',
    bassline: 'Cambios de fundamental',
  }),
  noRootMotions: 'ninguno en esta canción',

  // ── The drawing, to a screen reader ──
  nameReading: 'La línea de tiempo de la canción: analizando, {pct}\u00a0%',
  nameNotRead: 'La línea de tiempo de la canción, aún sin analizar',
  nameRead:
    'La línea de tiempo de la canción: {key}; {landings}, {phrases} y {rootMotions}',

  // ── The same without the step, or without the key ──
  readingSong: 'Analizando: la canción',
  readSong: 'Analizada: la canción',
  nameReadSong:
    'La línea de tiempo de la canción: analizada; {landings}, {phrases} y {rootMotions}',
} satisfies Translation<LitFieldBookMessages>)
