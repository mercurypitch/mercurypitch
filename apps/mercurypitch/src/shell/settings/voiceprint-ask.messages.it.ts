// ============================================================
// Voiceprints made before signing in, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintAskMessages } from './voiceprint-ask.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint-ask.it', {
  title: select({
    one: 'Conservare questa impronta vocale nel tuo\u00a0account?',
    more: 'Conservare queste impronte vocali nel tuo\u00a0account?',
  }),
  bodyOne: select({
    phone:
      'Un’impronta vocale creata su questo telefono prima dell’accesso non è ancora in questo\u00a0account.',
    iPad: 'Un’impronta vocale creata su questo iPad prima dell’accesso non è ancora in questo\u00a0account.',
    tablet:
      'Un’impronta vocale creata su questo tablet prima dell’accesso non è ancora in questo\u00a0account.',
  }),
  bodyPhone: plural({
    one: '{n}\u00a0impronta vocale creata su questo telefono prima dell’accesso non è ancora in questo\u00a0account.',
    many: '{n}\u00a0di impronte vocali create su questo telefono prima dell’accesso non sono ancora in questo\u00a0account.',
    other:
      '{n}\u00a0impronte vocali create su questo telefono prima dell’accesso non sono ancora in questo\u00a0account.',
  }),
  bodyIpad: plural({
    one: '{n}\u00a0impronta vocale creata su questo iPad prima dell’accesso non è ancora in questo\u00a0account.',
    many: '{n}\u00a0di impronte vocali create su questo iPad prima dell’accesso non sono ancora in questo\u00a0account.',
    other:
      '{n}\u00a0impronte vocali create su questo iPad prima dell’accesso non sono ancora in questo\u00a0account.',
  }),
  bodyTablet: plural({
    one: '{n}\u00a0impronta vocale creata su questo tablet prima dell’accesso non è ancora in questo\u00a0account.',
    many: '{n}\u00a0di impronte vocali create su questo tablet prima dell’accesso non sono ancora in questo\u00a0account.',
    other:
      '{n}\u00a0impronte vocali create su questo tablet prima dell’accesso non sono ancora in questo\u00a0account.',
  }),
  keep: 'Conserva in questo\u00a0account',
  keptOne: 'Impronta vocale conservata nel tuo\u00a0account.',
  kept: plural({
    one: '{n}\u00a0impronta vocale conservata nel tuo\u00a0account.',
    many: '{n}\u00a0di impronte vocali conservate nel tuo\u00a0account.',
    other: '{n}\u00a0impronte vocali conservate nel tuo\u00a0account.',
  }),
} satisfies Translation<VoiceprintAskMessages>)
