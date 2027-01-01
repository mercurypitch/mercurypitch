// ============================================================
// The website's header, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What is loaded is a song or a melody, `la canzone` or `la melodia`, so
// `Caricata` agrees with either.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppHeaderMessages } from './app-header.messages'

export const MESSAGES = registerCatalog(
  'i18n:app-header.it',
  {
    menu: 'Menu',
    toPractice: 'Vai all’allenamento',
    toPracticeName: 'MercuryPitch: vai all’allenamento',
    tagline: 'Allena la voce, nota per nota',
    loaded: 'Caricata: {song} (tocca per cambiarla)',
    loadedWith: 'Caricata: {song} · {character} (tocca per cambiarla)',
    untitled: 'Senza titolo',

    // ── The pill at the far right ──
    whatsNew: 'MercuryPitch v{version} ({build}): novità',
    changelog: 'Mostra la cronologia delle versioni',
    support: 'Sostieni MercuryPitch',
  } satisfies Translation<AppHeaderMessages>,
  { sameAsEnglish: ['menu'] },
)
