// ============================================================
// The mixing desk's bands, faults and drills, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The faults are the words a mixing engineer uses: `barro` for mud, `caja` for
// a boxy sound, `bombeo` for a compressor heard at work. In a sentence each
// stands without an article: `«Barro» te ha sonado a caja`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarDeskMessages } from './desk.messages'

export const MESSAGES = registerCatalog('i18n:ear-desk.es', {
  // ── The six bands ──
  bandWord: select({
    b125: 'graves',
    b250: 'medios bajos',
    b500: 'medios',
    b1k: 'medios altos',
    b2k: 'presencia',
    b4k: 'aire',
  }),

  // ── The six faults ──
  fault: select({
    mud: 'Barro',
    box: 'Caja',
    harsh: 'Aspereza',
    sibilance: 'Sibilancia',
    pumping: 'Bombeo',
    narrow: 'Estrechez',
  }),
  faultInLine: select({
    mud: 'barro',
    box: 'caja',
    harsh: 'aspereza',
    sibilance: 'sibilancia',
    pumping: 'bombeo',
    narrow: 'estrechez',
  }),
  faultTold: select({
    mud: 'Barro: una acumulación en torno a 250\u00a0Hz',
    box: 'Caja: un realce en torno a 500\u00a0Hz',
    harsh: 'Aspereza: un pico en torno a 3\u00a0kHz',
    sibilance: 'Sibilancia: un exceso de aire desde 8\u00a0kHz',
    pumping: 'Bombeo: un compresor que respira con el pulso',
    narrow: 'Estrechez: el estéreo plegado al centro',
  }),
  faultToldInLine: select({
    mud: 'barro: una acumulación en torno a 250\u00a0Hz',
    box: 'caja: un realce en torno a 500\u00a0Hz',
    harsh: 'aspereza: un pico en torno a 3\u00a0kHz',
    sibilance: 'sibilancia: un exceso de aire desde 8\u00a0kHz',
    pumping: 'bombeo: un compresor que respira con el pulso',
    narrow: 'estrechez: el estéreo plegado al centro',
  }),

  // ── The drills ──
  weight: 'Peso',
  critique: 'Crítica',

  // ── Weight's reading, its unit in full ──
  unitShelf: 'dB de realce',
} satisfies Translation<EarDeskMessages>)
