// ============================================================
// The website's header, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// What is loaded is a song or a melody. `Geladen` before a colon goes with
// either, and so does `zum Wechseln`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppHeaderMessages } from './app-header.messages'

export const MESSAGES = registerCatalog('i18n:app-header.de', {
  menu: 'Menü',
  toPractice: 'Zum Üben',
  toPracticeName: 'MercuryPitch: zum Üben',
  tagline: 'Singen üben, Ton für Ton',
  loaded: 'Geladen: {song} (zum Wechseln tippen)',
  loadedWith: 'Geladen: {song} · {character} (zum Wechseln tippen)',
  untitled: 'Ohne Titel',

  // ── The pill at the far right ──
  whatsNew: 'MercuryPitch v{version} ({build}): Neuigkeiten',
  changelog: 'Versionsverlauf anzeigen',
  support: 'MercuryPitch unterstützen',
} satisfies Translation<AppHeaderMessages>)
