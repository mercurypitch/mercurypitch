// ============================================================
// Which degree leans harder, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// degree is a syllable, which never changes, so it may stand after `prema`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarTendencyMessages } from './tendency.messages'

export const MESSAGES = registerCatalog('i18n:ear-tendency.hr', {
  leaning: '{degree} teži prema {home}',
  atRest: '{degree} je stabilan',

  // ── The pair, drawn by no screen today ──
  pair: '{a} i\u00a0{b}',
  pairShort: '{a} ili\u00a0{b}',
} satisfies Translation<EarTendencyMessages>)
