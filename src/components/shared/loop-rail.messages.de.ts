// ============================================================
// The loop rails, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LoopRailMessages } from './loop-rail.messages'

export const MESSAGES = registerCatalog('i18n:loop-rail.de', {
  // ── The loop's two markers ──
  loopStart: 'Markierung am Anfang des Loops',
  loopEnd: 'Markierung am Ende des Loops',
  markerValue: plural({ one: '{n} Zählzeit', other: '{n} Zählzeiten' }),
  dragStart: 'Ziehen, um den Anfang des Loops zu verschieben (A)',
  dragEnd: 'Ziehen, um das Ende des Loops zu verschieben (B)',

  // ── The timeline ──
  seek: 'Zu einer Stelle springen',
  position: 'Position auf der Zeitleiste',

  // ── The close-up of the loop ──
  lens: 'Nahansicht des Loops A B',
  lensLabel: 'A-B im Detail',
  focus: 'Nahansicht des Loops A B öffnen',
  focusTitle: 'A-B im Detail zeigen',
  unfocus: 'Nahansicht des Loops schließen',
  unfocusTitle: 'Ganzer Song',
} satisfies Translation<LoopRailMessages>)
