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
    phone:
      'Ohne Konto lässt sich dein Fortschritt nur auf diesem Handy öffnen.',
    iPad: 'Ohne Konto lässt sich dein Fortschritt nur auf diesem iPad öffnen.',
    tablet:
      'Ohne Konto lässt sich dein Fortschritt nur auf diesem Tablet öffnen.',
  }),
  email: 'E-Mail verwenden',
} satisfies Translation<KeepMessages>)
