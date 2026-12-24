// ============================================================
// The orbs of a progression, to a screen reader, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// An orb is a `Licht`, as every lamp the app lights.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitOrbsMessages } from './lit-orbs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-orbs.de', {
  // ── The instrument's name, to a screen reader ──
  atRest: plural({
    one: '{n} Licht, unbewegt',
    other: '{n} Lichter, eines pro Akkord, unbewegt',
  }),
  sounding: plural({
    one: '{n} Licht: Akkord {chord} klingt',
    other: '{n} Lichter, eines pro Akkord: Akkord {chord} klingt',
  }),
  told: plural({
    one: '{n} Licht auf der Höhe seines Grundtons: {progression}',
    other: '{n} Lichter, jedes auf der Höhe seines Grundtons: {progression}',
  }),
} satisfies Translation<LitOrbsMessages>)
