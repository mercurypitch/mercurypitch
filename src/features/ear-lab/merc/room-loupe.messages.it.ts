// ============================================================
// The loupe's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The scale is `graduata`: `una scala verticale` alone is a ladder.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomLoupeMessages } from './room-loupe.messages'

export const MESSAGES = registerCatalog('i18n:ear-room-loupe.it', {
  higher: select({
    first: 'Il primo, più acuto',
    second: 'Il secondo, più acuto',
  }),

  // ── The instrument's name, to a screen reader ──
  apart:
    'Una scala graduata verticale sotto una lente: due linee sottili a {gap} di distanza',
  firstHigher: plural({
    one: 'Una scala graduata verticale sotto una lente: due linee sottili a {gap} di distanza, ingrandite {n}\u00a0volta; il primo suono è più acuto',
    many: 'Una scala graduata verticale sotto una lente: due linee sottili a {gap} di distanza, ingrandite {n}\u00a0di volte; il primo suono è più acuto',
    other:
      'Una scala graduata verticale sotto una lente: due linee sottili a {gap} di distanza, ingrandite {n}\u00a0volte; il primo suono è più acuto',
  }),
  secondHigher: plural({
    one: 'Una scala graduata verticale sotto una lente: due linee sottili a {gap} di distanza, ingrandite {n}\u00a0volta; il secondo suono è più acuto',
    many: 'Una scala graduata verticale sotto una lente: due linee sottili a {gap} di distanza, ingrandite {n}\u00a0di volte; il secondo suono è più acuto',
    other:
      'Una scala graduata verticale sotto una lente: due linee sottili a {gap} di distanza, ingrandite {n}\u00a0volte; il secondo suono è più acuto',
  }),
} satisfies Translation<RoomLoupeMessages>)
