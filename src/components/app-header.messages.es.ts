// ============================================================
// The website's header, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// What is loaded is a song or a melody, `una canción` or `una melodía`, so
// `Cargada` agrees with either. `tono de voz` is how somebody speaks, so the
// line under the website's name says the pitch by its notes.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppHeaderMessages } from './app-header.messages'

export const MESSAGES = registerCatalog('i18n:app-header.es', {
  menu: 'Menú',
  toPractice: 'Ir a practicar',
  toPracticeName: 'MercuryPitch: ir a practicar',
  tagline: 'Práctica de canto, nota a nota',
  loaded: 'Cargada: {song} (toca para cambiar)',
  loadedWith: 'Cargada: {song} · {character} (toca para cambiar)',
  untitled: 'Sin título',

  // ── The pill at the far right ──
  whatsNew: 'MercuryPitch v{version} ({build}): novedades',
  changelog: 'Ver el historial de versiones',
  support: 'Apoyar a MercuryPitch',
} satisfies Translation<AppHeaderMessages>)
