// ============================================================
// Adding a song's lyrics, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The words of a song are its `letra`, always in the singular.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { AddLyricsMessages } from './add-lyrics.messages'

export const MESSAGES = registerCatalog(
  'i18n:add-lyrics.es',
  {
    // ── The search ──
    searchHint: 'Artista - Título',
    searchName: 'Buscar la letra por artista y título',
    search: 'Buscar',
    searchTip: 'Buscar en LRCLIB',
    matches: plural({
      one: '{n} resultado',
      many: '{n} de resultados',
      other: '{n} resultados',
    }),
    closest: 'La más parecida',
    timed: 'LRC',

    // ── Your own words ──
    chooseFile: 'Elige un archivo .lrc o .txt',
    chooseFileHint: '.lrc: letra sincronizada · .txt: solo la letra',
    readingFile: 'Leyendo el archivo…',
    paste: 'Pegar la letra',
    openLrclib: 'Abrir LRCLIB',

    // ── The box to paste into ──
    pasteTitle: 'Pega la letra',
    readClipboard: 'Leer el portapapeles',
    readClipboardTip: 'Pegar lo que hay en el portapapeles',
    pasteHint: 'Pega o escribe aquí la letra…',
    cancel: 'Cancelar',
    useLyrics: 'Usar esta letra',

    // ── What went wrong, in red under them ──
    badType: 'Ese tipo de archivo no sirve. Elige un .txt o un .lrc.',
    emptyFile: 'Ese archivo no tiene letra. Elige otro.',
    unreadableFile: 'No se ha podido leer ese archivo. Prueba con otro.',
    emptyBox: 'Antes, pega o escribe la letra.',
    noClipboard:
      'No se ha podido leer el portapapeles. Mantén el dedo sobre el cuadro para pegar.',
  } satisfies Translation<AddLyricsMessages>,
  { sameAsEnglish: ['timed'] },
)
