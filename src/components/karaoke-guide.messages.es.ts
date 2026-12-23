// ============================================================
// The Karaoke studio's guide: what it does, step by step, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A step's heading and its lines are said to the singer, as `tú`. The recorded
// singer is `la voz original`, the song without it `la música`. What names a
// button, a heading or a list stands in « » and is that button's own word.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeGuideMessages } from './karaoke-guide.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-guide.es', {
  // ── The way through ──
  previousStep: 'Paso anterior',
  nextStep: 'Paso siguiente',
  goToStep: 'Ir al paso {n}',
  next: 'Siguiente',
  close: 'Cerrar',

  // ── The first step ──
  whatItDoes: 'Qué hace la sala Karaoke',
  playsExamples:
    'La sala reproduce {examples} como karaoke: la voz y la música de cada una van en pistas separadas, así que puedes silenciar la voz original, quedarte con la banda y dejar que la app puntúe tu tono comparándolo con la melodía real.',
  theExamples: 'las canciones de ejemplo',
  exampleSongs: 'Canciones de ejemplo, incluidas en la app',
  splitApart: 'Voz y música por separado',
  lyricsAndScore: 'Letra, tu tono en directo y puntuación',
  nothingStreamed: 'Nada se reproduce desde internet ni se descarga.',
  playOffline: 'Las canciones de ejemplo suenan sin conexión.',

  // ── The second step, without Cloud ──
  examplesStep: 'Las canciones de ejemplo',
  inTheRoom: 'En la sala Karaoke',
  tapTitle: 'Toca el título de la canción',
  tapTitleText:
    'Se abre la lista «Canciones». Las de ejemplo están en «Ejemplos».',
  pickExample: 'Elige una',
  pickExampleText: 'Ya se puede cantar, con su letra.',
  inTheStudio: 'O elígela en el estudio',
  inTheStudioText: 'La canción se abre en la sala Karaoke para que la cantes.',

  // ── The third step: singing ──
  singIt: 'Cántala',
  muteVocal: 'Silencia la voz original',
  muteVocalText:
    'Toca el micrófono de escenario, a la derecha, para silenciar la voz original y cantarla tú. Arrástralo para dejarla baja, como guía, mientras te la aprendes.',
  turnMicOn: 'Activa el micrófono',
  turnMicOnText:
    'Mientras cantas, tu tono se dibuja sobre la melodía de la voz original. Al terminar la toma, se puntúa nota por nota.',
  addLyrics: 'Añade la letra',
  addLyricsText:
    'La sala busca la letra sincronizada, si existe. Si una canción no la tiene, te propone buscarla en LRCLIB o añadir la tuya.',

  // ── The last step: finding a song by singing it ──
  findsSong:
    '{name} encuentra una canción cuando la cantas o la tarareas. En el estudio se llama {sing} y está en «Vista», en el engranaje. Mercury Sing aprende cada canción que tiene notas mientras está abierto en la sala Karaoke.',
  tapMic: 'Toca el micrófono',
  tapMicText: 'Canta o tararea unos segundos de la melodía.',
  pickMatch: 'Elige la tuya',
  pickMatchText: 'Van de más a menos parecidas a la melodía que has cantado.',
  backToRoom: 'De vuelta en la sala',
  backToRoomText: 'La sala Karaoke reproduce la canción, lista para cantar.',
  readySetting: 'Preparar las canciones es un ajuste.',
  readySettingText:
    'En Más → Ajustes → Karaoke → Mercury Sing decides si las canciones nuevas se preparan para encontrarlas.',
} satisfies Translation<KaraokeGuideMessages>)
