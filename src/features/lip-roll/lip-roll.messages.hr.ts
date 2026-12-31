// ============================================================
// Lip roll, in Croatian (hr-HR): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A jump nobody asked for is a `preskok`: `skok` is the leap one is asked
// to sing.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMessages } from './lip-roll.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll.hr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Kreni: neka ti usne vibriraju preko valova',

  // ── During a run ──
  chip: plural({
    one: 'Val {index}\u00a0od\u00a0{n}',
    few: 'Val {index}\u00a0od\u00a0{n}',
    other: 'Val {index}\u00a0od\u00a0{n}',
  }),

  // ── The result ──
  lit: 'valova osvijetljeno',
  noBreaks: 'Bez prekida',
  breaks: plural({
    one: '{n}\u00a0prekid',
    few: '{n}\u00a0prekida',
    other: '{n}\u00a0prekida',
  }),
  breaksNear: plural({
    one: '{n}\u00a0prekid oko\u00a0{note}',
    few: '{n}\u00a0prekida oko\u00a0{note}',
    other: '{n}\u00a0prekida oko\u00a0{note}',
  }),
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
  litSaid: 'Osvijetljeno je {pct}\u00a0% valova',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Spori valovi s puno prostora oko točkica. Pri svakom udahu čuješ sljedeći\u00a0ton.',
  levelSinger:
    'Srednje brzi valovi, s manje prostora oko točkica. Pri svakom udahu i dalje čuješ sljedeći\u00a0ton.',
  levelProfessional:
    'Brzi valovi s malo prostora oko točkica, bez tonova pri udahu. Vrh svakog vala treba dosegnuti čistim\u00a0tonom.',
} satisfies Translation<LipRollMessages>)
