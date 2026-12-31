// ============================================================
// The other device's name in song sync, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// name stands as it is here, without an ending: every line that takes one
// has it beside a colon, or at the start of a sentence in the present.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncDeviceMessages } from './device-label.messages'

export const MESSAGES = registerCatalog('i18n:sync-device.hr', {
  device: select({
    tv: 'TV',
    iphone: 'iPhone',
    ipad: 'iPad',
    'android-phone': 'Android\u00a0telefon',
    'android-tablet': 'Android\u00a0tablet',
    computer: 'Računalo',
    unknown: 'Drugi\u00a0uređaj',
  }),
} satisfies Translation<SyncDeviceMessages>)
