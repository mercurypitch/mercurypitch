// ============================================================
// The constellation's curtain, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ConstellationCurtainMessages } from './constellation-curtain.messages'

export const MESSAGES = registerCatalog('i18n:constellation-curtain.de', {
  // With `Dein` before it the heading takes a third line.
  opening: 'Sternbild der Stimmen wird geöffnet',
  restoring: 'Dein gespeicherter Verlauf aus Voice Mirror lädt\u00a0…',
  cancel: 'Öffnen des Sternbilds der Stimmen abbrechen',
  failed: 'Das Sternbild konnte nicht geöffnet werden',
  tryAgain: 'Schließ diese Ansicht und versuch es noch mal.',
  close: 'Sternbild der Stimmen schließen',
} satisfies Translation<ConstellationCurtainMessages>)
