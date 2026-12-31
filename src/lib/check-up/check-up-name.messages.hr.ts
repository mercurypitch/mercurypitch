// ============================================================
// The weekly Check-up by name, in Croatian (hr-HR)
// ============================================================
//
// The page says `Glas je izmjeren` of a voiceprint, so once a week the voice
// has its `mjerenje`. `Pregled` and `kontrola` are a doctor's (docs/i18n/
// glossary-hr.md, section 4.9).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { CheckUpNameMessages } from './check-up-name.messages'

export const MESSAGES = registerCatalog('i18n:check-up-name.hr', {
  weekly: 'Tjedno mjerenje glasa',
} satisfies Translation<CheckUpNameMessages>)
