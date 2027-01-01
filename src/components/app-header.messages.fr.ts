// ============================================================
// The website's header, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What is loaded is a song or a melody, `la chanson` or `la mélodie`, so
// `Chargée` agrees with either.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppHeaderMessages } from './app-header.messages'

export const MESSAGES = registerCatalog(
  'i18n:app-header.fr',
  {
    menu: 'Menu',
    toPractice: 'Aller à l’entraînement',
    toPracticeName: 'MercuryPitch\u00a0: aller à l’entraînement',
    tagline: 'Entraînement au chant, note après note',
    loaded: 'Chargée\u00a0: {song} (appuie pour en changer)',
    loadedWith: 'Chargée\u00a0: {song} · {character} (appuie pour en changer)',
    untitled: 'Sans titre',

    // ── The pill at the far right ──
    whatsNew: 'MercuryPitch v{version} ({build})\u00a0: nouveautés',
    changelog: 'Afficher l’historique des versions',
    support: 'Soutenir MercuryPitch',
  } satisfies Translation<AppHeaderMessages>,
  { sameAsEnglish: ['menu'] },
)
