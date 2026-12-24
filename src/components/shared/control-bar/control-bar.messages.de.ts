// ============================================================
// The control bar, in German (de-DE): its loop buttons, its grip, steppers
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ControlBarMessages } from './control-bar.messages'

export const MESSAGES = registerCatalog('i18n:control-bar.de', {
  // ── The loop buttons ──
  setLoopStart: 'Anfang des Loops setzen (A)',
  setLoopEnd: 'Ende des Loops setzen (B)',
  disableLoop: 'Loop ausschalten',
  enableLoop: 'Loop einschalten',
  clearLoop: 'Anfang und Ende des Loops löschen',

  // ── The bar's grip, and its hide and show buttons ──
  moveBar: 'Bedienleiste verschieben',
  moveBarHow:
    'Zum Verschieben ziehen · tippen, um zwischen oben und unten zu wechseln',
  hideControls: 'Bedienung ausblenden',
  showControls: 'Bedienung einblenden',

  // ── A number's up and down buttons ──
  increase: 'Erhöhen',
  decrease: 'Verringern',
} satisfies Translation<ControlBarMessages>)
