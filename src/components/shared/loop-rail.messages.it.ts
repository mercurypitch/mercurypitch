// ============================================================
// The loop rails, in Italian (it-IT): a song's timeline and its A-B loop
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LoopRailMessages } from './loop-rail.messages'

export const MESSAGES = registerCatalog('i18n:loop-rail.it', {
  // ── The loop's two markers ──
  loopStart: 'Indicatore dell’inizio del loop',
  loopEnd: 'Indicatore della fine del loop',
  markerValue: plural({
    one: '{n}\u00a0battito',
    many: '{n}\u00a0di battiti',
    other: '{n}\u00a0battiti',
  }),
  dragStart: 'Trascina per spostare l’inizio del loop (A)',
  dragEnd: 'Trascina per spostare la fine del loop (B)',

  // ── The timeline ──
  seek: 'Vai a un punto del brano',
  position: 'Posizione nel brano',

  // ── The close-up of the loop ──
  lens: 'Primo piano del loop A B',
  lensLabel: 'Primo piano A-\u2060B',
  focus: 'Apri il primo piano del loop A B',
  focusTitle: 'Primo piano di A-\u2060B',
  unfocus: 'Chiudi il primo piano del loop',
  // The button shows the whole song again: no sheet music.
  unfocusTitle: 'Brano intero',
} satisfies Translation<LoopRailMessages>)
