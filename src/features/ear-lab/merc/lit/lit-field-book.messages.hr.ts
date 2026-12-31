// ============================================================
// A song's page in the Field Book, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Analizirana` agrees with `pjesma`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitFieldBookMessages } from './lit-field-book.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-field-book.hr', {
  // ── The heading ──
  reading: 'Analiza: {step}',
  read: 'Analiza gotova: {key}',
  notRead: 'Još nije analizirana',
  withLength: '{heading} · {length}',

  // ── The rows ──
  row: select({
    home: 'Izdržani tonovi',
    echo: 'Fraze',
    bassline: 'Pomaci temeljnog tona',
  }),
  // For `pomaci`, the row's name.
  noRootMotions: 'u ovoj pjesmi nisu nađeni',

  // ── The drawing, to a screen reader ──
  nameReading: 'Vremenska crta pjesme: analiza u tijeku, {pct}\u00a0%',
  nameNotRead: 'Vremenska crta pjesme koja još nije analizirana',
  nameRead:
    'Vremenska crta pjesme: {key}; {landings}, {phrases} i {rootMotions}',

  // ── The same without the step, or without the key ──
  readingSong: 'Analiza pjesme',
  readSong: 'Analizirana pjesma',
  nameReadSong:
    'Vremenska crta analizirane pjesme: {landings}, {phrases} i {rootMotions}',
} satisfies Translation<LitFieldBookMessages>)
