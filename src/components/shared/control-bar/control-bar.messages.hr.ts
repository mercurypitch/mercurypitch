// ============================================================
// The control bar, in Croatian (hr-HR): its loop buttons, its grip and steppers
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ControlBarMessages } from './control-bar.messages'

export const MESSAGES = registerCatalog('i18n:control-bar.hr', {
  // ── The loop buttons ──
  setLoopStart: 'Postavi početak petlje (A)',
  setLoopEnd: 'Postavi kraj petlje (B)',
  disableLoop: 'Isključi petlju',
  enableLoop: 'Uključi petlju',
  clearLoop: 'Ukloni točke A i\u00a0B',

  // ── The bar's grip, and its hide and show buttons ──
  moveBar: 'Pomakni traku s kontrolama',
  moveBarHow: 'Povuci za pomicanje · dodirni za vrh ili dno zaslona',
  hideControls: 'Sakrij kontrole',
  showControls: 'Prikaži kontrole',

  // ── A number's up and down buttons ──
  increase: 'Povećaj',
  decrease: 'Smanji',
} satisfies Translation<ControlBarMessages>)
