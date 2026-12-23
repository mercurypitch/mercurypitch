// ============================================================
// The names of the other device, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A name takes its article and no capital here, unlike the English: every line
// of ours has it inside a sentence ("Conexión con el iPhone").

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncDeviceMessages } from './device-label.messages'

export const MESSAGES = registerCatalog('i18n:sync-device.es', {
  device: select({
    tv: 'el televisor',
    iphone: 'el iPhone',
    ipad: 'el iPad',
    'android-phone': 'el teléfono Android',
    'android-tablet': 'la tableta Android',
    computer: 'el ordenador',
    unknown: 'otro dispositivo',
  }),
} satisfies Translation<SyncDeviceMessages>)
