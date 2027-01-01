// ============================================================
// The line for a computer under a phone's sheet, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Kopiraj poveznicu` is three characters too long for the button, so it
// copies `adresu`, and the notice behind it says the same noun.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DesktopHintMessages } from './desktop-hint.messages'

export const MESSAGES = registerCatalog('i18n:desktop-hint.hr', {
  studio:
    'Cijeli studio je na računalu: piano\u00a0roll, analiza glasa i miksanje\u00a0traka.',
  copyLink: 'Kopiraj adresu',
  copied: 'Adresa je kopirana. Otvori je na\u00a0računalu',
} satisfies Translation<DesktopHintMessages>)
