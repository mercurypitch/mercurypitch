// ============================================================
// The Karaoke studio's Sing view: listening, and what it found, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A match is a song `parecida` to what was sung. How sure the app is of one is
// said of `la coincidencia`: `Alta`, `Media`, `Baja`. The stem mixer is `el
// mezclador de pistas`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSingMessages } from './karaoke-sing.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-sing.es', {
  // ── Listening ──
  start: 'Empezar a cantar',
  tapToStart: 'Toca para empezar a cantar o tararear',
  singing: 'Cantando…',
  matching: 'Buscando tu melodía…',
  stopAndMatch: 'Parar y buscar',
  stopAndMatchLabel: 'Parar y buscar',

  // ── What it may do, and where it looks ──
  openBest: 'Abrir la más parecida',
  // It stands under the line above: from how sure it must be.
  threshold: 'A partir del {percent}',
  melodies: 'Melodías',
  stems: 'Canciones',

  // ── The songs that fit so far, while the singer sings ──
  liveMatches: plural({
    one: 'Parecidas por ahora ({n} nota)',
    many: 'Parecidas por ahora ({n} de notas)',
    other: 'Parecidas por ahora ({n} notas)',
  }),
  openSong: 'Abrir {song} en el mezclador de pistas',

  // ── Why it stopped: a card over the view ──
  trouble: select({
    microphone:
      'Hace falta el micrófono. Permítelo en los ajustes y vuelve a intentarlo.',
    melody: 'No se ha oído ninguna melodía. Prueba a cantar unas notas.',
    matching:
      'Algo ha fallado durante la búsqueda. Prueba a cantar una frase más corta.',
    match:
      'No se ha encontrado ninguna parecida. Prueba a cantar con más claridad o canta otra melodía.',
  }),
  tryAgain: 'Reintentar',

  // ── The songs it found ──
  results: 'Se parecen a lo que has cantado',
  noResults: 'No se ha encontrado ninguna. Vuelve a intentarlo.',
  certain: 'Segura',
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
  weak: 'Muy baja',
  library: 'Biblioteca',
  practice: 'Cargar y practicar',
} satisfies Translation<KaraokeSingMessages>)
