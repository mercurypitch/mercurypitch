// ============================================================
// Settings with Cloud, in Italian (it-IT): the songs a device holds
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SettingsCloudMessages } from './settings.cloud.messages'

export const MESSAGES = registerCatalog('i18n:settings-cloud.it', {
  karaokeLine: select({
    phone: 'Le canzoni su questo telefono e\u00a0i\u00a0testi',
    iPad: 'Le canzoni su questo iPad e\u00a0i\u00a0testi',
    tablet: 'Le canzoni su questo tablet e\u00a0i\u00a0testi',
  }),

  // ── On the Karaoke screen, the songs this device holds ──
  songsHere: select({
    phone: 'Canzoni su questo\u00a0telefono',
    iPad: 'Canzoni su questo\u00a0iPad',
    tablet: 'Canzoni su questo\u00a0tablet',
  }),
  songsNone: 'Nessuna',
  songCount: plural({
    one: '{n}\u00a0canzone',
    many: '{n}\u00a0di canzoni',
    other: '{n}\u00a0canzoni',
  }),
  songCountSize: plural({
    one: '{n}\u00a0canzone · {size}',
    many: '{n}\u00a0di canzoni · {size}',
    other: '{n}\u00a0canzoni · {size}',
  }),
  examplesStay: 'Le canzoni di esempio fanno parte dell’app e\u00a0restano.',
} satisfies Translation<SettingsCloudMessages>)
