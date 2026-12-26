// ============================================================
// The name of a singer's other device, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// name stands alone, before a colon or after one, so it has no article and
// melts into no preposition: `Collegamento stabilito: Computer`. Two words
// are one name, and are never broken apart.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncDeviceMessages } from './device-label.messages'

export const MESSAGES = registerCatalog('i18n:sync-device.it', {
  device: select({
    tv: 'TV',
    iphone: 'iPhone',
    ipad: 'iPad',
    'android-phone': 'Telefono\u00a0Android',
    'android-tablet': 'Tablet\u00a0Android',
    computer: 'Computer',
    unknown: 'Altro\u00a0dispositivo',
  }),
} satisfies Translation<SyncDeviceMessages>)
