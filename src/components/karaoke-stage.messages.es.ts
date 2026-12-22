// ============================================================
// The Karaoke room's stage, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The recorded singer is `la voz original`, the rest `el acompañamiento`, and
// one file of either a `pista`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStageMessages } from './karaoke-stage.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-stage.es', {
  // ── The song on its way ──
  curtain: 'Subiendo el telón…',
  almostReady: 'Casi lista…',
  reaching: 'Conectando con la biblioteca de canciones',
  downloading: 'Descargando',
  downloaded: '{loaded} de {total}',
  decoding: 'Descodificando el audio',
  loadingSong: 'Cargando la canción',

  // ── A song that cannot play ──
  tryAgain: 'Reintentar',
  chooseSong: 'Elegir otra canción',
  stemsLost:
    'No se han podido cargar las pistas. Puede que el audio se haya perdido al recargar la página.',
  loadFailed: 'No se han podido cargar las pistas',
  loadFailedWhy: 'Error al cargar las pistas: {reason}',
  tooBig: select({
    phone:
      'Esta canción es demasiado grande para reproducirla entera en este teléfono.',
    iPad: 'Esta canción es demasiado grande para reproducirla entera en este iPad.',
    tablet:
      'Esta canción es demasiado grande para reproducirla entera en esta tableta.',
  }),
  updateSystem:
    'Con {system} 26 o posterior se va cargando mientras suena: actualiza {system} en Ajustes, General, Actualización de software. O elige otra canción.',
  updateWebView:
    'Con una versión más reciente de Android System WebView se va cargando mientras suena: actualízala en Google Play. O elige otra canción.',
  chooseOther: 'Elige otra canción.',

  // ── The song's line, at the top ──
  untitled: 'Tu canción',
  openSongs: '{title}. Abrir las canciones',

  // ── The lyrics ──
  findingLyrics: 'Buscando la letra…',
  noLyrics: 'Aún no hay letra sincronizada',
  noLyricsHint: 'Búscala en LRCLIB o añade la tuya.',
  orAdd: 'o añade la tuya',
  linesTimed: 'Letra sincronizada con la voz',

  // ── The ribbon ──
  ribbon: 'Tu tono en directo: el verde indica que estás en la nota',
  findingNotes: 'Analizando la voz para encontrar las notas: {percent}',
  tooLong: select({
    phone:
      'La canción es demasiado larga para encontrar sus notas en este teléfono. La música y la letra funcionan igual.',
    iPad: 'La canción es demasiado larga para encontrar sus notas en este iPad. La música y la letra funcionan igual.',
    tablet:
      'La canción es demasiado larga para encontrar sus notas en esta tableta. La música y la letra funcionan igual.',
  }),

  // ── The controls ──
  vocals:
    'Activar o desactivar la voz original como guía (arrastra para ajustar su volumen)',
  vocalsBack: 'Volver a oír la voz original',
  vocalsOut: 'Silenciar la voz original para cantarla tú',
  mic: 'Activar o desactivar el micrófono',
  micOn: 'Micrófono activado: la cinta sigue tu tono. Toca para desactivarlo.',
  micOff: 'Canta con el micrófono y mira cómo tu tono recorre las notas',
  musicLevel: 'Volumen de la música',
  musicPercent: plural({
    one: '{n} por ciento',
    many: '{n} por ciento',
    other: '{n} por ciento',
  }),
  musicTip: select({
    phone:
      'Volumen de la música: arrastra para volver a subir el acompañamiento si tu teléfono lo ha bajado',
    iPad: 'Volumen de la música: arrastra para volver a subir el acompañamiento si tu iPad lo ha bajado',
    tablet:
      'Volumen de la música: arrastra para volver a subir el acompañamiento si tu tableta lo ha bajado',
  }),
  toStart: 'Volver al principio de la canción',
  toStartTip:
    'Volver al principio (toca otra vez para ir a la canción anterior)',
  play: 'Reproducir',
  pause: 'Pausar',
  nextSong: 'Siguiente canción',

  // ── Notices ──
  micQuietens: select({
    phone:
      'La cancelación de ruido de tu teléfono baja el acompañamiento mientras el micrófono está activado. El botón de la música, junto al micrófono, lo vuelve a subir.',
    iPad: 'La cancelación de ruido de tu iPad baja el acompañamiento mientras el micrófono está activado. El botón de la música, junto al micrófono, lo vuelve a subir.',
    tablet:
      'La cancelación de ruido de tu tableta baja el acompañamiento mientras el micrófono está activado. El botón de la música, junto al micrófono, lo vuelve a subir.',
  }),
  micUnavailable: 'Micrófono no disponible',
  micLost: 'Se ha perdido la conexión con el micrófono.',
  musicStopped: 'La música ha dejado de sonar. Toca «Reproducir» para seguir.',
  keyUnavailable:
    'Ahora mismo no se puede cambiar la tonalidad, así que la canción suena en su tonalidad original.',
} satisfies Translation<KaraokeStageMessages>)
