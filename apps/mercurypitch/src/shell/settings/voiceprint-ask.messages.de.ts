// ============================================================
// The voiceprint ask, in German (de-DE): voiceprints made before a sign-in
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Keep is `speichern` here: `im Konto behalten` would say that they are in
// the account already.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintAskMessages } from './voiceprint-ask.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint-ask.de', {
  title: select({
    one: 'Diesen Stimmabdruck in deinem Konto speichern?',
    more: 'Diese Stimmabdrücke in deinem Konto speichern?',
  }),
  bodyOne: select({
    phone:
      'Ein Stimmabdruck, der vor dem Anmelden auf diesem Handy entstanden ist, gehört noch nicht zu diesem Konto.',
    iPad: 'Ein Stimmabdruck, der vor dem Anmelden auf diesem iPad entstanden ist, gehört noch nicht zu diesem Konto.',
    tablet:
      'Ein Stimmabdruck, der vor dem Anmelden auf diesem Tablet entstanden ist, gehört noch nicht zu diesem Konto.',
  }),
  bodyPhone: plural({
    one: '{n} Stimmabdruck, der vor dem Anmelden auf diesem Handy entstanden ist, gehört noch nicht zu diesem Konto.',
    other:
      '{n} Stimmabdrücke, die vor dem Anmelden auf diesem Handy entstanden sind, gehören noch nicht zu diesem Konto.',
  }),
  bodyIpad: plural({
    one: '{n} Stimmabdruck, der vor dem Anmelden auf diesem iPad entstanden ist, gehört noch nicht zu diesem Konto.',
    other:
      '{n} Stimmabdrücke, die vor dem Anmelden auf diesem iPad entstanden sind, gehören noch nicht zu diesem Konto.',
  }),
  bodyTablet: plural({
    one: '{n} Stimmabdruck, der vor dem Anmelden auf diesem Tablet entstanden ist, gehört noch nicht zu diesem Konto.',
    other:
      '{n} Stimmabdrücke, die vor dem Anmelden auf diesem Tablet entstanden sind, gehören noch nicht zu diesem Konto.',
  }),
  keep: 'In diesem Konto speichern',
  keptOne: 'Stimmabdruck in deinem Konto gespeichert.',
  kept: plural({
    one: '{n} Stimmabdruck in deinem Konto gespeichert.',
    other: '{n} Stimmabdrücke in deinem Konto gespeichert.',
  }),
} satisfies Translation<VoiceprintAskMessages>)
