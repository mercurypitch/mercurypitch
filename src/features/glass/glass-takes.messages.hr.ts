// ============================================================
// Break glass with your voice, the takes, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md, section
// 4.8). A take has its sound here, so it is a `snimka`, and its small card says
// the rep it recorded, `Krug 3`: the two have one number. The space between them
// is a plain one: a pair that cannot part pushes `Razbijeno` onto the card's
// cross. A recording that goes for good is `izbrisana`, and what was measured in
// it, `tvoji rezultati`, stays. The place that keeps the others is always
// „Poslušaj svoj glas”.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassTakesMessages } from './glass-takes.messages'

export const MESSAGES = registerCatalog('i18n:glass-takes.hr', {
  takes: 'Tvoje snimke',

  // ── On a card ──
  take: 'Krug {n}',
  shattered: 'Razbijeno',
  seconds: '{n}\u00a0s',
  play: select({
    play: 'Poslušaj snimku {n}',
    pause: 'Zaustavi snimku {n}',
  }),
  keep: select({
    idle: 'Spremi',
    saving: 'Spremanje…',
    saved: 'Spremljeno',
    error: 'Spremi ponovo',
  }),
  keepName: select({
    keep: 'Spremi snimku {n} u „Poslušaj svoj glas”',
    kept: 'Spremljeno: snimka {n}, u „Poslušaj svoj glas”',
    retry: 'Spremi ponovo snimku {n} u „Poslušaj svoj glas”',
  }),
  remove: 'Izbriši snimku {n}',
  removeHint: 'Izbriši ovu snimku (tvoji rezultati ostaju)',
  slowSave:
    'Spremanje još traje: prvo spremanje nakon ažuriranja iznova raz\u00advrstava snimke na ovom uređaju. To može potrajati minutu, a ništa se ne gubi.',

  // ── Notices, after Keep ──
  kept: 'Snimka je spremljena u „Poslušaj svoj glas”, na ovom\u00a0uređaju.',
  noRoom:
    'Na ovom uređaju preglednik nema dovoljno prostora za snimku. Izvezi neke snimke ili oslobodi prostor pa pokušaj\u00a0ponovo.',
  notKept:
    'Snimka nije spremljena. I\u00a0dalje je tu, ali samo dok ne napustiš ovu stranicu: prije toga pokušaj\u00a0ponovo.',
} satisfies Translation<GlassTakesMessages>)
