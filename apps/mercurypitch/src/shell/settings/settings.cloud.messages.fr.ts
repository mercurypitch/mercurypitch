// ============================================================
// Settings with Cloud, in French (fr-FR): the songs a device holds
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `songCountSize` has half a row: its form for millions, which no phone
// reaches, has a comma where the dot would be one character too many.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsCloudMessages } from './settings.cloud.messages'

export const MESSAGES = registerCatalog('i18n:settings-cloud.fr', {
  karaokeLine: select({
    phone: 'Chansons sur ce téléphone, paroles',
    iPad: 'Chansons sur cet iPad, paroles',
    tablet: 'Chansons sur cette tablette, paroles',
  }),

  // ── On the Karaoke screen, the songs this device holds ──
  songsHere: select({
    phone: 'Chansons sur ce téléphone',
    iPad: 'Chansons sur cet iPad',
    tablet: 'Chansons sur cette tablette',
  }),
  songsNone: 'Aucune',
  songCount: plural({
    one: '{n} chanson',
    many: '{n} de chansons',
    other: '{n} chansons',
  }),
  songCountSize: plural({
    one: '{n} chanson · {size}',
    many: '{n} de chansons, {size}',
    other: '{n} chansons · {size}',
  }),
  examplesStay: 'Les chansons d’exemple font partie de l’app et\u00a0restent.',
} satisfies Translation<SettingsCloudMessages>)
