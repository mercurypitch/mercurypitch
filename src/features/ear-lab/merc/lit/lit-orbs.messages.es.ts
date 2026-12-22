// ============================================================
// The orbs of a progression, to a screen reader, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// An orb is `luz`, as every lamp the app lights.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitOrbsMessages } from './lit-orbs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-orbs.es', {
  // ── The instrument's name, to a screen reader ──
  atRest: plural({
    one: '{n} luz, en reposo',
    many: '{n} de luces, una por acorde, en reposo',
    other: '{n} luces, una por acorde, en reposo',
  }),
  sounding: plural({
    one: '{n} luz: suena el acorde {chord}',
    many: '{n} de luces, una por acorde: suena el acorde {chord}',
    other: '{n} luces, una por acorde: suena el acorde {chord}',
  }),
  told: plural({
    one: '{n} luz, a la altura de su fundamental: {progression}',
    many: '{n} de luces, cada una a la altura de su fundamental: {progression}',
    other: '{n} luces, cada una a la altura de su fundamental: {progression}',
  }),
} satisfies Translation<LitOrbsMessages>)
