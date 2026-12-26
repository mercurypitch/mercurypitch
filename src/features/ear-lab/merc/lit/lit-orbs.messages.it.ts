// ============================================================
// The lit orbs' words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// An orb of these is `una luce`, one for each chord.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitOrbsMessages } from './lit-orbs.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-orbs.it', {
  // ── The instrument's name, to a screen reader ──
  atRest: plural({
    one: '{n}\u00a0luce, ferma',
    many: '{n}\u00a0di luci, una per accordo, ferme',
    other: '{n}\u00a0luci, una per accordo, ferme',
  }),
  sounding: plural({
    one: '{n}\u00a0luce: senti l’accordo\u00a0{chord}',
    many: '{n}\u00a0di luci, una per accordo: senti l’accordo\u00a0{chord}',
    other: '{n}\u00a0luci, una per accordo: senti l’accordo\u00a0{chord}',
  }),
  told: plural({
    one: '{n}\u00a0luce, all’altezza della sua fondamentale: {progression}',
    many: '{n}\u00a0di luci, ognuna all’altezza della sua fondamentale: {progression}',
    other:
      '{n}\u00a0luci, ognuna all’altezza della sua fondamentale: {progression}',
  }),
} satisfies Translation<LitOrbsMessages>)
