// ============================================================
// The mixing desk's names, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A fault is `un difetto`, by the word an Italian engineer has for it. `Pompaggio`
// is wider than its pad.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarDeskMessages } from './desk.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk.it', {
  // ── The six bands ──
  bandWord: select({
    b125: 'bassi',
    b250: 'medio-\u2060bassi',
    b500: 'medi',
    b1k: 'medio-\u2060alti',
    b2k: 'presenza',
    b4k: 'alti',
  }),

  // ── The six faults ──
  fault: select({
    mud: 'Impastato',
    box: 'Scatolato',
    harsh: 'Aspro',
    sibilance: 'Sibilante',
    pumping: 'Pumping',
    narrow: 'Stretto',
  }),
  faultInLine: select({
    mud: 'un suono impastato',
    box: 'un suono scatolato',
    harsh: 'un suono aspro',
    sibilance: 'un suono sibilante',
    pumping: 'il pumping del compressore',
    narrow: 'un mix stretto',
  }),
  faultTold: select({
    mud: 'Impastato: un accumulo intorno a 250\u00a0Hz',
    box: 'Scatolato: una gobba intorno a 500\u00a0Hz',
    harsh: 'Aspro: un picco intorno a 3\u00a0kHz',
    sibilance: 'Sibilante: alti in evidenza da 8\u00a0kHz in\u00a0su',
    pumping: 'Pumping: il compressore respira a\u00a0tempo',
    narrow: 'Stretto: l’immagine stereo chiusa al\u00a0centro',
  }),
  // A comma, not the strip's colon: a line may put its own before it, `La tua
  // risposta: un suono scatolato, …`
  faultToldInLine: select({
    mud: 'un suono impastato, un accumulo intorno a 250\u00a0Hz',
    box: 'un suono scatolato, una gobba intorno a 500\u00a0Hz',
    harsh: 'un suono aspro, un picco intorno a 3\u00a0kHz',
    sibilance:
      'un suono sibilante, gli alti in evidenza da 8\u00a0kHz in\u00a0su',
    pumping: 'il pumping del compressore, che respira a\u00a0tempo',
    narrow: 'un mix stretto, con l’immagine stereo chiusa al\u00a0centro',
  }),

  // ── The drills ──
  weight: 'Bassi',
  critique: 'Ascolto critico',

  // ── Weight's reading, its unit in full ──
  unitShelf: 'dB di enfasi',
} satisfies Translation<EarDeskMessages>)
