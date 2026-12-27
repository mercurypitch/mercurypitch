// ============================================================
// The control bar, in Italian (it-IT): its loop buttons, its grip and steppers
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ControlBarMessages } from './control-bar.messages'

export const MESSAGES = registerCatalog('i18n:control-bar.it', {
  // ── The loop buttons ──
  setLoopStart: 'Imposta l’inizio del loop (A)',
  setLoopEnd: 'Imposta la fine del loop (B)',
  disableLoop: 'Disattiva il loop',
  enableLoop: 'Attiva il loop',
  clearLoop: 'Cancella i punti A e B',

  // ── The bar's grip, and its hide and show buttons ──
  moveBar: 'Sposta la barra di controllo',
  moveBarHow: 'Trascina per spostarla · tocca per metterla in alto o in basso',
  hideControls: 'Nascondi i controlli',
  showControls: 'Mostra i controlli',

  // ── A number's up and down buttons ──
  increase: 'Aumenta',
  decrease: 'Diminuisci',
} satisfies Translation<ControlBarMessages>)
