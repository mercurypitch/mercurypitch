// ============================================================
// The website's header, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A title or a singer's name is a nominative, so it stands after a colon. What
// one sings is `ton`, never `nota`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppHeaderMessages } from './app-header.messages'

export const MESSAGES = registerCatalog('i18n:app-header.hr', {
  menu: 'Izbornik',
  toPractice: 'Idi na vježbanje',
  toPracticeName: 'MercuryPitch: idi na vježbanje',
  tagline: 'Vježbaj pjevanje, ton po ton',
  loaded: 'Učitano: {song} (dodirni za promjenu)',
  loadedWith: 'Učitano: {song} · {character} (dodirni za promjenu)',
  untitled: 'Bez naslova',

  // ── The pill at the far right ──
  whatsNew: 'MercuryPitch v{version} ({build}): što je novo',
  changelog: 'Prikaži povijest verzija',
  support: 'Podrži MercuryPitch',
} satisfies Translation<AppHeaderMessages>)
