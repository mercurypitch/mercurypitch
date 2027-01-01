// ============================================================
// Changing a song's lyrics on the Karaoke stage, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { ChangeLyricsMessages } from './change-lyrics.messages'

export const MESSAGES = registerCatalog('i18n:change-lyrics.es', {
  changeLyrics: 'Cambiar la letra',
  findLyrics: 'Buscar la letra',
  earlier: 'Letra anterior',
  bringBack: 'Recuperar',
  searching: 'Buscando…',
  nothingFound:
    'No hay resultados. Prueba solo con el título o elige un archivo.',
  unreachable: 'LRCLIB no responde. Comprueba la conexión o elige un archivo.',
  inUse: 'En uso',
  timed: 'Con tiempos',
  untimed: 'Sin tiempos',
  sameLength: 'misma duración',
  longer: '{time} más larga',
  shorter: '{time} más corta',
  seconds: '{n}\u00a0s',
  old: 'La anterior',
  keep: 'Usar esta',
  notKept:
    'No se ha podido guardar esta letra en este dispositivo. Inténtalo de nuevo.',
} satisfies Translation<ChangeLyricsMessages>)
