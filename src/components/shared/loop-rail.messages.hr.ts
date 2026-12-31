// ============================================================
// The loop rails, in Croatian (hr-HR): a song's timeline and its A-B loop
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LoopRailMessages } from './loop-rail.messages'

export const MESSAGES = registerCatalog('i18n:loop-rail.hr', {
  // ── The loop's two markers ──
  loopStart: 'Oznaka početka petlje',
  loopEnd: 'Oznaka kraja petlje',
  // `{n}` is a decimal, `6,50`: its last digits choose the form.
  markerValue: plural({
    one: '{n}\u00a0doba',
    few: '{n}\u00a0dobe',
    other: '{n}\u00a0doba',
  }),
  dragStart: 'Povuci za pomicanje početka petlje (A)',
  dragEnd: 'Povuci za pomicanje kraja petlje (B)',

  // ── The timeline ──
  seek: 'Prijeđi na mjesto u skladbi',
  position: 'Mjesto u skladbi',

  // ── The close-up of the loop ──
  lens: 'Krupni plan petlje A B',
  lensLabel: 'Krupni plan A-\u2060B',
  focus: 'Otvori krupni plan petlje A B',
  focusTitle: 'Krupni plan A-\u2060B',
  unfocus: 'Zatvori krupni plan petlje',
  unfocusTitle: 'Cijela skladba',
} satisfies Translation<LoopRailMessages>)
