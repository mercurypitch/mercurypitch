// ============================================================
// What a device is called, in German (de-DE): a name for the other one
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// Every name stands in the dative, with its article: each line that takes
// `{device}` says `mit` or `auf` before it ("Verbunden mit dem iPhone").

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncDeviceMessages } from './device-label.messages'

export const MESSAGES = registerCatalog('i18n:sync-device.de', {
  device: select({
    tv: 'dem Fernseher',
    iphone: 'dem iPhone',
    ipad: 'dem iPad',
    'android-phone': 'dem Android-Handy',
    'android-tablet': 'dem Android-Tablet',
    computer: 'dem Computer',
    unknown: 'einem anderen Gerät',
  }),
} satisfies Translation<SyncDeviceMessages>)
