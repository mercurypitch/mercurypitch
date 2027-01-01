// ============================================================
// The line for a computer under a phone's sheet, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DesktopHintMessages } from './desktop-hint.messages'

export const MESSAGES = registerCatalog('i18n:desktop-hint.de', {
  studio:
    'Das ganze Studio gibt es am Computer: mit Pianorolle, Stimmanalyse und Mixer für die\u00a0Spuren.',
  copyLink: 'Link kopieren',
  copied: 'Link kopiert. Öffne ihn am Computer',
} satisfies Translation<DesktopHintMessages>)
