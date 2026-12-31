// ============================================================
// Keeping voiceprints on an account, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintAskMessages } from './voiceprint-ask.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint-ask.hr', {
  title: select({
    one: 'Spremiti ovaj otisak glasa na\u00a0račun?',
    more: 'Spremiti ove otiske glasa na\u00a0račun?',
  }),
  bodyOne: select({
    phone:
      'Otisak glasa nastao na ovom telefonu prije prijave još nije na ovom\u00a0računu.',
    iPad: 'Otisak glasa nastao na ovom iPadu prije prijave još nije na ovom\u00a0računu.',
    tablet:
      'Otisak glasa nastao na ovom tabletu prije prijave još nije na ovom\u00a0računu.',
  }),
  bodyPhone: plural({
    one: '{n}\u00a0otisak glasa nastao na ovom telefonu prije prijave još nije na ovom\u00a0računu.',
    few: '{n}\u00a0otiska glasa nastala na ovom telefonu prije prijave još nisu na ovom\u00a0računu.',
    other:
      '{n}\u00a0otisaka glasa nastalih na ovom telefonu prije prijave još nije na ovom\u00a0računu.',
  }),
  bodyIpad: plural({
    one: '{n}\u00a0otisak glasa nastao na ovom iPadu prije prijave još nije na ovom\u00a0računu.',
    few: '{n}\u00a0otiska glasa nastala na ovom iPadu prije prijave još nisu na ovom\u00a0računu.',
    other:
      '{n}\u00a0otisaka glasa nastalih na ovom iPadu prije prijave još nije na ovom\u00a0računu.',
  }),
  bodyTablet: plural({
    one: '{n}\u00a0otisak glasa nastao na ovom tabletu prije prijave još nije na ovom\u00a0računu.',
    few: '{n}\u00a0otiska glasa nastala na ovom tabletu prije prijave još nisu na ovom\u00a0računu.',
    other:
      '{n}\u00a0otisaka glasa nastalih na ovom tabletu prije prijave još nije na ovom\u00a0računu.',
  }),
  keep: 'Spremi na ovaj račun',
  keptOne: 'Otisak glasa je spremljen na tvoj\u00a0račun.',
  kept: plural({
    one: '{n}\u00a0otisak glasa je spremljen na tvoj\u00a0račun.',
    few: '{n}\u00a0otiska glasa su spremljena na tvoj\u00a0račun.',
    other: '{n}\u00a0otisaka glasa je spremljeno na tvoj\u00a0račun.',
  }),
} satisfies Translation<VoiceprintAskMessages>)
