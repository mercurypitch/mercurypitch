// ============================================================
// The Keep sheet, in German (de-DE): an account to keep the progress
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KeepMessages } from './keep.messages'

export const MESSAGES = registerCatalog('i18n:keep.de', {
  notNow: 'Nicht jetzt',
  titleVoiceprint: 'Stimmabdruck behalten',
  titleProgress: 'Fortschritt speichern',
  voiceprintLabel: 'Dein Stimmabdruck',
  twin: 'Dein Stimmumfang ist wie der von {twin}.',
  everywhere: 'Dein Fortschritt auf all deinen Geräten und im Web',
  findRange: 'Finde zuerst deinen Stimmumfang. Etwa 20 Sekunden.',
  fact: select({
    phone: 'Ohne Konto siehst du deinen Fortschritt nur auf diesem Handy.',
    iPad: 'Ohne Konto siehst du deinen Fortschritt nur auf diesem iPad.',
    tablet: 'Ohne Konto siehst du deinen Fortschritt nur auf diesem Tablet.',
  }),
  email: 'E-\u2060Mail verwenden',
} satisfies Translation<KeepMessages>)
