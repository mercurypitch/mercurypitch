// ============================================================
// Settings with Cloud, in Spanish (es-ES): the singer's own Karaoke songs
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `songCountSize` has half a row, and its form for millions leaves out the
// `de` the grammar asks for: no phone holds a million songs.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsCloudMessages } from './settings.cloud.messages'

export const MESSAGES = registerCatalog('i18n:settings-cloud.es', {
  karaokeLine: select({
    phone: 'Las canciones de este teléfono y la letra',
    iPad: 'Las canciones de este iPad y la letra',
    tablet: 'Las canciones de esta tableta y la letra',
  }),
  songsNone: 'Ninguna',
  songCount: plural({
    one: '{n} canción',
    many: '{n} de canciones',
    other: '{n} canciones',
  }),
  songCountSize: plural({
    one: '{n} canción · {size}',
    many: '{n} canciones · {size}',
    other: '{n} canciones · {size}',
  }),
} satisfies Translation<SettingsCloudMessages>)
