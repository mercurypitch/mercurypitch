// ============================================================
// Break glass with your voice, the card, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md, section
// 4.8). `RAZBIJENO` and `IZDRŽALO` are said of the glass, whose name stands over
// them. Under the title goes the note, behind its noun: "RAZBIJENO U 3. KRUGU" /
// "na tonu E4". In the message it is the voice that broke the glass, so the singer
// who sends it has no gender.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassCardMessages } from './glass-card.messages'

export const MESSAGES = registerCatalog('i18n:glass-card.hr', {
  // ── Painted on it ──
  name: 'STAKLO',
  firstTry: 'RAZBIJENO IZ PRVE',
  onRep: 'RAZBIJENO U {rep}. KRUGU',
  held: 'OVAJ PUT JE IZDRŽALO',
  at: 'na tonu {note}',
  reps: plural({
    one: '{n}\u00a0krug',
    few: '{n}\u00a0kruga',
    other: '{n}\u00a0krugova',
  }),
  lock: 'ton {seconds}\u00a0s',
  resonance: 'titranje {percent}',

  // ── The message it is sent with ──
  shareText: select({
    broke: 'Moj glas je razbio staklo: {link}',
    held: 'Staklo još stoji… zasad. {link}',
  }),
} satisfies Translation<GlassCardMessages>)
