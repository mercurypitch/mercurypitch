// ============================================================
// The Ear Lab with songs of one's own, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The same lines as in station-sheet.messages.fr.ts and path.messages.fr.ts,
// for a singer who can bring a song.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EarLabCloudMessages } from './ear-lab.cloud.messages'

export const MESSAGES = registerCatalog('i18n:ear-lab-cloud.fr', {
  // ── Merc's line on a station's sheet ──
  colorLine:
    '«\u00a0Accords\u00a0» en joue un à la fois\u00a0; «\u00a0Cadence\u00a0», quelques-\u2060uns à la suite. «\u00a0Mixage\u00a0» demande une de tes\u00a0chansons.',
  wildLine:
    'Tes propres chansons, analysées pour trouver les notes où ta voix se\u00a0pose.',

  // ── The Field Book with no song yet ──
  noSongs:
    'Aucune chanson pour l’instant. Importes-en une dans la salle Karaoke, et sa page apparaîtra\u00a0ici.',

  // ── The Ear Path ──
  firstWildNote: 'Un exercice sur une de tes propres chansons.',
} satisfies Translation<EarLabCloudMessages>)
