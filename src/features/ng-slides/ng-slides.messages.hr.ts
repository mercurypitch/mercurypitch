// ============================================================
// Ng slides, in Croatian (hr-HR): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// One slide is a `sirena`. A jump nobody asked for is a `preskok`, as in
// Lip roll.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMessages } from './ng-slides.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides.hr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Kreni: na „ng” otpjevaj sirene preko mosta',

  // ── During a run ──
  chip: plural({
    one: 'Sirena {index}\u00a0od\u00a0{n}',
    few: 'Sirena {index}\u00a0od\u00a0{n}',
    other: 'Sirena {index}\u00a0od\u00a0{n}',
  }),

  // ── The result ──
  lit: 'mosta osvijetljeno',
  noJumps: 'Bez preskoka',
  jumps: plural({
    one: '{n}\u00a0preskok',
    few: '{n}\u00a0preskoka',
    other: '{n}\u00a0preskoka',
  }),
  jumpsNear: plural({
    one: '{n}\u00a0preskok oko\u00a0{note}',
    few: '{n}\u00a0preskoka oko\u00a0{note}',
    other: '{n}\u00a0preskoka oko\u00a0{note}',
  }),
  topsOf: plural({
    one: 'Vrhovi:\u00a0{tops}\u00a0od\u00a0{n}',
    few: 'Vrhovi:\u00a0{tops}\u00a0od\u00a0{n}',
    other: 'Vrhovi:\u00a0{tops}\u00a0od\u00a0{n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  litSaid: 'Osvijetljeno je {pct}\u00a0% mosta',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Spore sirene s puno prostora oko linije. Pri svakom udahu čuješ sljedeći\u00a0ton.',
  levelSinger:
    'Srednje brze sirene, s manje prostora oko linije. Pri svakom udahu i dalje čuješ sljedeći\u00a0ton.',
  levelProfessional:
    'Brze sirene s malo prostora oko linije, bez tonova pri udahu. Na svakom vrhu ton mora biti\u00a0čist.',
} satisfies Translation<NgSlidesMessages>)
