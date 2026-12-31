// ============================================================
// Break glass with your voice, the results, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md, section
// 4.8). The title speaks of the glass, `razbijeno`, and so of nobody's gender. A
// rep in a sentence is an ordinal, `u 3. krugu`: one form for every number. The
// longest time on the note is `Najduži ton`, and how far off it was on average
// `Odstupanje`, as under the glass.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassResultsMessages } from './glass-results.messages'

export const MESSAGES = registerCatalog('i18n:glass-results.hr', {
  outcome: select({
    broke: 'staklo je popustilo',
    held: 'ovaj put je staklo\u00a0izdržalo',
  }),
  firstTry: 'Razbijeno iz\u00a0prve',
  onRep: 'Razbijeno u\u00a0{rep}.\u00a0krugu',
  waiting: '{note} te i\u00a0dalje\u00a0čeka',

  // ── The numbers of the last rep ──
  target: 'Cilj',
  reps: 'Krugovi',
  precision: 'Odstupanje',
  bestLock: 'Najduži ton',
  integrity: 'Stanje stakla',

  tighter:
    'Odstupanje je za {percent} manje nego u\u00a01.\u00a0krugu. Vježba je učinila\u00a0svoje.',
  newGlass:
    'Pukotine su prave, ali novo vježbanje počinje s\u00a0novim\u00a0staklom.',

  // ── Buttons ──
  share: 'Podijeli karticu',
  copy: 'Kopiraj karticu',
  copyHint: 'Kopiraj sliku kartice u međuspremnik',
  story: select({
    on: 'Oblik za priču: uključen',
    off: 'Oblik za priču: isključen',
  }),
  storyHint: 'Izradi uspravnu karticu za priču (9:16) umjesto kvadratne',
  again: 'Još jednom',
  train: 'Vježbaj uz MercuryPitch',
} satisfies Translation<GlassResultsMessages>)
