// ============================================================
// Settings with Cloud, in German (de-DE): the singer's own Karaoke songs
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsCloudMessages } from './settings.cloud.messages'

export const MESSAGES = registerCatalog('i18n:settings-cloud.de', {
  karaokeLine: select({
    phone: 'Songs auf diesem Handy, Songtext',
    iPad: 'Songs auf diesem iPad, Songtext',
    tablet: 'Songs auf diesem Tablet, Songtext',
  }),

  // ── On the Karaoke screen, the songs this device holds ──
  songsHere: select({
    phone: 'Songs auf diesem Handy',
    iPad: 'Songs auf diesem iPad',
    tablet: 'Songs auf diesem Tablet',
  }),
  songsNone: 'Keine',
  songCount: plural({ one: '{n} Song', other: '{n} Songs' }),
  songCountSize: plural({
    one: '{n} Song · {size}',
    other: '{n} Songs · {size}',
  }),
  examplesStay: 'Die Beispielsongs gehören zur App und bleiben.',
} satisfies Translation<SettingsCloudMessages>)
