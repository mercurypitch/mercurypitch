// ============================================================
// The song's timeline, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitFieldBookMessages } from './lit-field-book.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-field-book.de', {
  // ── The heading ──
  reading: 'Analyse: {step}',
  read: 'Analysiert: {key}',
  notRead: 'Noch nicht analysiert',
  withLength: '{heading} · {length}',

  // ── The rows ──
  row: select({
    home: 'Lange Töne',
    echo: 'Phrasen',
    bassline: 'Grundtonschritte',
  }),
  noRootMotions: 'keine in diesem Song gefunden',

  // ── The drawing, to a screen reader ──
  nameReading: 'Die Zeitleiste des Songs: wird analysiert, {pct}\u00a0%',
  nameNotRead: 'Die Zeitleiste des Songs, noch nicht analysiert',
  nameRead:
    'Die Zeitleiste des Songs: {key}; {landings}, {phrases} und {rootMotions}',

  // ── The same without the step, or without the key ──
  readingSong: 'Analyse: der Song',
  readSong: 'Analysiert: der Song',
  nameReadSong:
    'Die Zeitleiste des Songs: analysiert; {landings}, {phrases} und {rootMotions}',
} satisfies Translation<LitFieldBookMessages>)
