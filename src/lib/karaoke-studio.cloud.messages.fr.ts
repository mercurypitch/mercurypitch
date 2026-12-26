// ============================================================
// A song the app can finish again, in French (fr-FR): Cloud's, on a song's
// card
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Three nouns meet on this card: the original (m), which is the file the
// singer brought, the song (f), and the card (f). So the lines name each
// instead of a pronoun, but where only one can be meant.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeStudioCloudMessages } from './karaoke-studio.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-studio-cloud.fr', {
  interrupted: 'Interrompue. Réessaie.',

  looking: 'Recherche de l’original…',
  lookingText: 'Il est gardé jusqu’à ce que la chanson soit\u00a0prête.',
  kept: 'L’original est gardé',
  keptText:
    'Traite à nouveau la chanson pour terminer les pistes de\u00a0karaoké.',
  gone: 'L’original n’est plus là',
  goneText: 'Supprime cette carte ou importe à nouveau la\u00a0chanson.',
} satisfies Translation<KaraokeStudioCloudMessages>)
