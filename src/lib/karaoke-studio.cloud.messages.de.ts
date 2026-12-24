// ============================================================
// A song the app can finish again, in German (de-DE): Cloud's, on its card
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeStudioCloudMessages } from './karaoke-studio.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-studio-cloud.de', {
  interrupted: 'Unterbrochen. Noch mal starten.',

  looking: 'Das Original wird gesucht',
  lookingText: 'Es bleibt gespeichert, bis der Song fertig ist.',
  kept: 'Das Original ist noch da',
  // The button says "Neu verarbeiten" (karaoke-song-card.messages.de.ts).
  keptText: 'Verarbeite den Song neu, um die Karaoke-Spuren fertigzustellen.',
  gone: 'Das Original ist weg',
  goneText: 'Lösche diese Karte oder importiere den Song noch mal.',
} satisfies Translation<KaraokeStudioCloudMessages>)
