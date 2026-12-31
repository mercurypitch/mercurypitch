// ============================================================
// What Settings says of imported songs, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Tekst` alone could be any text, so the line says whose it is.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsCloudMessages } from './settings.cloud.messages'

export const MESSAGES = registerCatalog('i18n:settings-cloud.hr', {
  karaokeLine: select({
    phone: 'Pjesme na ovom telefonu i\u00a0njihov\u00a0tekst',
    iPad: 'Pjesme na ovom iPadu i\u00a0njihov\u00a0tekst',
    tablet: 'Pjesme na ovom tabletu i\u00a0njihov\u00a0tekst',
  }),

  // ── On the Karaoke screen, the songs this device holds ──
  songsHere: select({
    phone: 'Pjesme na ovom telefonu',
    iPad: 'Pjesme na ovom iPadu',
    tablet: 'Pjesme na ovom tabletu',
  }),
  // Of `pjesma`, as the count is.
  songsNone: 'Nijedna',
  songCount: plural({
    one: '{n}\u00a0pjesma',
    few: '{n}\u00a0pjesme',
    other: '{n}\u00a0pjesama',
  }),
  songCountSize: plural({
    one: '{n}\u00a0pjesma · {size}',
    few: '{n}\u00a0pjesme · {size}',
    other: '{n}\u00a0pjesama · {size}',
  }),
  examplesStay: 'Ogledne pjesme su dio aplikacije i\u00a0ostaju.',
} satisfies Translation<SettingsCloudMessages>)
