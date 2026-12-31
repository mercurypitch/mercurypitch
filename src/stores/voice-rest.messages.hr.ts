// ============================================================
// The voice rest, in Croatian (hr-HR): a clock that says when to stop singing
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `{rest}` takes `min`, which has one form for every number: the form of the
// message is by `{n}`, the minutes sung.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { VoiceRestMessages } from './voice-rest.messages'

export const MESSAGES = registerCatalog('i18n:voice-rest.hr', {
  // ── The two notices ──
  due: plural({
    one: '{n}\u00a0minuta pjevanja. Odmori glas: {rest}\u00a0min. Brojač kreće kad prestaneš\u00a0pjevati.',
    few: '{n}\u00a0minute pjevanja. Odmori glas: {rest}\u00a0min. Brojač kreće kad prestaneš\u00a0pjevati.',
    other:
      '{n}\u00a0minuta pjevanja. Odmori glas: {rest}\u00a0min. Brojač kreće kad prestaneš\u00a0pjevati.',
  }),
  over: plural({
    one: 'Odmor je gotov: tvoj glas se odmarao {n}\u00a0minutu. Nastavi kad god\u00a0želiš.',
    few: 'Odmor je gotov: tvoj glas se odmarao {n}\u00a0minute. Nastavi kad god\u00a0želiš.',
    other:
      'Odmor je gotov: tvoj glas se odmarao {n}\u00a0minuta. Nastavi kad god\u00a0želiš.',
  }),

  // ── The pill ──
  // The pill keeps showing between two songs, so both say what the clock
  // counts and neither says what the singer is doing.
  singing: 'Pjevanje, još {time} do\u00a0odmora',
  resting: 'Odmor za glas, još\u00a0{time}',
  rest: 'Odmori glas',
  resume: 'Nastavi',
  startTip: plural({
    one: 'Odmah pokreni odmor od {n}\u00a0minute',
    few: 'Odmah pokreni odmor od {n}\u00a0minute',
    other: 'Odmah pokreni odmor od {n}\u00a0minuta',
  }),
  endTip: 'Završi odmor i pjevaj\u00a0dalje',
  startName: plural({
    one: 'Odmori glas: odmah pokreni odmor od {n}\u00a0minute. {state}.',
    few: 'Odmori glas: odmah pokreni odmor od {n}\u00a0minute. {state}.',
    other: 'Odmori glas: odmah pokreni odmor od {n}\u00a0minuta. {state}.',
  }),
  endName: 'Nastavi: završi odmor i pjevaj dalje. {state}.',
} satisfies Translation<VoiceRestMessages>)
