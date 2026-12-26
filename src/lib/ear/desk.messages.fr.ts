// ============================================================
// The mixing desk's bands, faults and drills, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A fault's name on a pad says what one hears: `Boueux` and `Agressif` are
// the sound, `Étroit` the mix. In a line each has its article: `C’était un son
// boueux.`

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarDeskMessages } from './desk.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk.fr', {
  // ── The six bands ──
  bandWord: select({
    b125: 'graves',
    b250: 'bas-médiums',
    b500: 'médiums',
    b1k: 'hauts-médiums',
    b2k: 'présence',
    b4k: 'aigus',
  }),

  // ── The six faults ──
  fault: select({
    mud: 'Boueux',
    box: 'Carton',
    harsh: 'Agressif',
    sibilance: 'Sifflantes',
    pumping: 'Pompage',
    narrow: 'Étroit',
  }),
  faultInLine: select({
    mud: 'un son boueux',
    box: 'un son de carton',
    harsh: 'un son agressif',
    sibilance: 'des sifflantes',
    pumping: 'du pompage',
    narrow: 'un mix étroit',
  }),
  faultTold: select({
    mud: 'Boueux\u00a0: une accumulation autour de 250\u00a0Hz',
    box: 'Carton\u00a0: une bosse autour de 500\u00a0Hz',
    harsh: 'Agressif\u00a0: un pic autour de 3\u00a0kHz',
    sibilance: 'Sifflantes\u00a0: aigus relevés à partir de 8\u00a0kHz',
    pumping: 'Pompage\u00a0: le compresseur respire en rythme',
    narrow: 'Étroit\u00a0: la stéréo ramenée vers le centre',
  }),
  // A comma, not the strip's colon: a line may put its own before it, `Ta
  // réponse : un son de carton, …`
  faultToldInLine: select({
    mud: 'un son boueux, une accumulation autour de 250\u00a0Hz',
    box: 'un son de carton, une bosse autour de 500\u00a0Hz',
    harsh: 'un son agressif, un pic autour de 3\u00a0kHz',
    sibilance: 'des sifflantes, les aigus relevés à partir de 8\u00a0kHz',
    pumping: 'du pompage, un compresseur qui respire en rythme',
    narrow: 'un mix étroit, la stéréo ramenée vers le centre',
  }),

  // ── The drills ──
  weight: 'Graves',
  critique: 'Écoute critique',

  // ── Weight's reading, its unit in full ──
  unitShelf: 'dB d’accentuation',
} satisfies Translation<EarDeskMessages>)
