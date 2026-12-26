// ============================================================
// The name of a singer's other device, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// name stands alone, before a colon or after one, so it has no article:
// `Liaison établie : Ordinateur`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncDeviceMessages } from './device-label.messages'

export const MESSAGES = registerCatalog('i18n:sync-device.fr', {
  device: select({
    tv: 'Télé',
    iphone: 'iPhone',
    ipad: 'iPad',
    'android-phone': 'Téléphone Android',
    'android-tablet': 'Tablette Android',
    computer: 'Ordinateur',
    unknown: 'Autre appareil',
  }),
} satisfies Translation<SyncDeviceMessages>)
