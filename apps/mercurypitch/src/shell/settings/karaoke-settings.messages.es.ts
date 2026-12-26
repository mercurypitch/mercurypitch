// ============================================================
// Settings, Karaoke, in Spanish (es-ES): the Karaoke room's settings
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeSettingsMessages } from './karaoke-settings.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-settings.es',
  {
    // ── Lyrics ──
    lyrics: 'Letra',
    lyricsSize: 'Tamaño de la letra',

    // ── Playback ──
    playback: 'Reproducción',
    playNext: 'Seguir con la siguiente canción',
    playNextLine: 'Cuando acaba una canción, empieza la siguiente de la lista',
    background: 'Seguir sonando en segundo plano',
    backgroundLine:
      'La canción sigue cuando cambias de app o bloqueas la pantalla',
    lyricsWindow: 'Letra en una ventana pequeña',
    lyricsWindowLineIos:
      'Con la canción en segundo plano, la letra se queda en una esquina de la pantalla cuando sales de la app',
    lyricsWindowLine:
      'Si sales de la app durante una canción, la letra se queda en una esquina de la pantalla',

    // ── Mercury Sing ──
    mercurySing: 'Mercury Sing',
    findReady: 'Encontrar canciones cantando',
    findReadyLine:
      'Con la sala Karaoke abierta y la música parada, la app analiza la voz de cada canción. Si lo desactivas, una canción estará lista cuando actives sus notas.',
  } satisfies Translation<KaraokeSettingsMessages>,
  { sameAsEnglish: ['mercurySing'] },
)
