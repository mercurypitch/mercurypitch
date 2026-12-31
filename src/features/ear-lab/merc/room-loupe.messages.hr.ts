// ============================================================
// The upright scale and its loupe, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomLoupeMessages } from './room-loupe.messages'

export const MESSAGES = registerCatalog('i18n:ear-room-loupe.hr', {
  higher: select({
    first: 'Prvi ton je viši',
    second: 'Drugi ton je viši',
  }),

  // ── The instrument's name, to a screen reader ──
  apart: 'Uspravna skala pod povećalom: dvije tanke crte, razlika {gap}',
  firstHigher: plural({
    one: 'Uspravna skala pod povećalom: dvije tanke crte, razlika {gap}, povećano {n}\u00a0put, prvi ton je viši',
    few: 'Uspravna skala pod povećalom: dvije tanke crte, razlika {gap}, povećano {n}\u00a0puta, prvi ton je viši',
    other:
      'Uspravna skala pod povećalom: dvije tanke crte, razlika {gap}, povećano {n}\u00a0puta, prvi ton je viši',
  }),
  secondHigher: plural({
    one: 'Uspravna skala pod povećalom: dvije tanke crte, razlika {gap}, povećano {n}\u00a0put, drugi ton je viši',
    few: 'Uspravna skala pod povećalom: dvije tanke crte, razlika {gap}, povećano {n}\u00a0puta, drugi ton je viši',
    other:
      'Uspravna skala pod povećalom: dvije tanke crte, razlika {gap}, povećano {n}\u00a0puta, drugi ton je viši',
  }),
} satisfies Translation<RoomLoupeMessages>)
