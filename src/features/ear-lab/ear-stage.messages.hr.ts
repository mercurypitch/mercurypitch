// ============================================================
// The Ear Lab stage's own words, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStageMessages } from './ear-stage.messages'

export const MESSAGES = registerCatalog('i18n:ear-stage.hr', {
  begin: 'Kreni',

  autoAdvance: 'Automatski dalje',
  autoAdvanceOn:
    'Automatski dalje, uključeno: nakon rješenja stiže sljedeće\u00a0pitanje',
  autoAdvanceOff:
    'Automatski dalje, isključeno: svako rješenje čeka na\u00a0„Dalje”',

  phraseSoFar: 'Tvoj odgovor dosad',
  micSoFar: 'Što je mikrofon dosad čuo',
  phraseCount: plural({
    one: '{count}\u00a0od\u00a0{n}',
    few: '{count}\u00a0od\u00a0{n}',
    other: '{count}\u00a0od\u00a0{n}',
  }),
  takeOneBack: 'Poništi zadnji ton',
  topRung: '1′ je opet dom, oktavu više: vrh\u00a0ljestvice.',

  answerTap: 'Na tipke',
  answerSing: 'Na mikrofon',
  // `Odgovori na tipke` would read "answer the keys".
  useTap: 'Radije na tipke',
} satisfies Translation<EarStageMessages>)
