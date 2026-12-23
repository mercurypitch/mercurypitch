// ============================================================
// A song of the singer's own: Cloud's lines in the Karaoke room, its studio and the guide, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// To separate is `separar`, to import `importar`, and the server is `nuestro
// servidor`. A song that costs one of the month's is said with `usar`, as the
// offer says it. Read only behind Cloud's switch, as the English is.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeRoomCloudMessages } from './karaoke-room.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room-cloud.es', {
  // ── The room ──
  separating: plural({
    one: 'Separando {n}',
    many: 'Separando {n}',
    other: 'Separando {n}',
  }),
  importsAppear: 'Aquí aparecen las canciones que importas.',

  // ── A song that is no longer on the device ──
  onServer:
    'Nuestro servidor aún la tiene, y volver a descargarla no usa ninguna canción.',
  downloadAgain: 'Descargarla',
  importAgain:
    'Quítala y vuelve a importarla desde Archivos. Separarla otra vez usa una canción.',

  // ── The studio's Sing view ──
  importInstead: 'O importar una canción',

  // ── The guide's first step: what the Karaoke tab does ──
  turnsSong:
    'La sala convierte {song} en un karaoke: la voz y la música van en pistas separadas, así que puedes silenciar la voz original, quedarte con la banda y dejar que la app puntúe tu tono comparándolo con la melodía real.',
  songFile: 'un archivo de audio tuyo',
  bringYourOwn: 'Trae tus MP3, M4A, WAV o FLAC',
  nothingStreamed:
    'La app no reproduce música de internet ni la descarga por ti.',
  youSupply: 'Tú pones el audio y nuestro servidor lo separa.',

  // ── Its second step: how a song is added ──
  addSong: 'Añade una canción',
  importSong: 'Importar una canción',
  tapImport: 'Toca «Importar una canción»',
  tapImportText:
    'Está encima de las canciones, aquí y en la lista «Canciones» de la sala Karaoke.',
  pickFromFiles: 'Elige canciones de Archivos',
  pickFromFilesText:
    'MP3, M4A, WAV o FLAC, de hasta 12 minutos cada una. Antes de empezar ves cuántas canciones del mes usan, y no se envía nada hasta que tocas «Separar».',
  tapSeparate: 'Toca «Separar»',
  tapSeparateText:
    'Nuestro servidor separa la voz y la música de cada una. Su fila en «Tus canciones», en la sala Karaoke, muestra cuánto lleva.',

  // ── Its last step: finding a song by singing it ──
  findsYourSong:
    '{name} encuentra una de tus canciones cuando la cantas o la tarareas. En el estudio se llama {sing} y está en «Vista», en el engranaje. Mercury Sing conoce cada canción que separas en el estudio, salvo que lo desactives en Ajustes, y también aprende cada canción que tiene notas mientras está abierto en la sala Karaoke.',
} satisfies Translation<KaraokeRoomCloudMessages>)
