// ============================================================
// The Karaoke room: its sheets, and what it says by itself, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The room is `la sala Karaoke`, its stage `el escenario`, the gear `el engranaje`.
// A song goes with its sound at `Eliminar`, and `Quitar` takes away the row of
// one whose sound is already gone; what the app does on its own begins with
// `se`. AirPlay, `Centro de Control` and `Duplicar Pantalla` are as Apple
// writes them in Spain.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRoomMessages } from './karaoke-room.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room.es', {
  // ── The options: the sheet behind the gear ──
  options: 'Opciones de Karaoke',
  lyrics: 'Letra',
  // The heading over it says whose size: "Tamaño de la letra" would break in
  // three beside the buttons.
  textSize: 'Tamaño',
  showNotes: 'Mostrar las notas sobre la letra',
  hasNotes: 'Esta canción ya tiene sus notas',
  readsNotes: 'Al activarlo, se sacan de la voz original',
  playing: 'Reproducción',
  playNext: 'Seguir con la siguiente canción',
  keyHint:
    'Adapta la canción a tu voz. Toca el número para volver a su tonalidad original.',
  musicLevelHint: 'Mientras cantas, se ajusta con el botón de la música',
  resetMusic: 'Restablecer la música al 100\u00a0%',
  reset: 'Restablecer',
  besideGear: 'Junto al engranaje',
  besideGearHint: 'Una opción, a un toque',
  pinned: select({
    none: 'Nada',
    'lyrics-size': 'Tamaño de la letra',
    notes: 'Notas sobre la letra',
    'play-next': 'Seguir con la siguiente',
  }),
  textSizeShown: 'Tamaño de la letra: {size}',
  songsLeft: '{label}: {value}',
  manageSongs: 'Gestionar canciones',
  manageSongsHint: 'El estudio: tus grupos, listas y letras',
  allSettings: 'Todos los ajustes',
  openAllSettings: 'Abrir todos los ajustes',
  open: 'Abrir',

  // ── The songs: the sheet the song's title opens ──
  findBySinging: 'Buscar cantando',
  findBySingingHint: 'Canta un trozo y la canción suena desde ahí',
  examples: 'Ejemplos',
  examplesNote: select({
    phone: 'Vienen con la app: suenan aunque el teléfono esté sin conexión.',
    iPad: 'Vienen con la app: suenan aunque el iPad esté sin conexión.',
    tablet: 'Vienen con la app: suenan aunque la tableta esté sin conexión.',
  }),
  moreFor: 'Más opciones de {title}',
  removeFrom: select({
    phone: 'Eliminar de este teléfono',
    iPad: 'Eliminar de este iPad',
    tablet: 'Eliminar de esta tableta',
  }),
  untitledSong: 'Canción sin título',

  // ── The room's pictures: the sheet the room's name opens ──
  pickerSheet: 'Elige tu sala Karaoke',
  yourRoom: 'Tu sala',
  pickerCaption: select({
    phone:
      'La sala es la imagen que ves detrás de tus canciones. Tu elección se queda en este teléfono.',
    iPad: 'La sala es la imagen que ves detrás de tus canciones. Tu elección se queda en este iPad.',
    tablet:
      'La sala es la imagen que ves detrás de tus canciones. Tu elección se queda en esta tableta.',
  }),
  picked: 'Has elegido {room}.',

  // ── A song that cannot come on the stage ──
  gone: select({
    phone: '{title} ya no está en este teléfono.',
    iPad: '{title} ya no está en este iPad.',
    tablet: '{title} ya no está en esta tableta.',
  }),
  remove: 'Quitar',
  unreadable: select({
    phone:
      'No se ha podido leer {title} en este teléfono. Vuelve a intentarlo dentro de un momento.',
    iPad: 'No se ha podido leer {title} en este iPad. Vuelve a intentarlo dentro de un momento.',
    tablet:
      'No se ha podido leer {title} en esta tableta. Vuelve a intentarlo dentro de un momento.',
  }),

  // ── A song that stopped by itself ──
  stopped: 'El sonido se ha parado.',
  stoppedOnAirPlay: 'El sonido ha pasado a AirPlay y se ha parado.',
  stoppedOn: 'El sonido ha pasado a {receiver} por AirPlay y se ha parado.',
  hearItHere: select({
    phone:
      'Para oírlo aquí, elige este teléfono en AirPlay, en el Centro de Control.',
    iPad: 'Para oírlo aquí, elige este iPad en AirPlay, en el Centro de Control.',
    tablet:
      'Para oírlo aquí, elige esta tableta en AirPlay, en el Centro de Control.',
  }),
  playAgain: 'Reproducir otra vez',

  // ── A song that plays over AirPlay ──
  playingOnAirPlay: 'La canción suena por AirPlay.',
  playingOn: 'La canción suena en {receiver} por AirPlay.',
  lyricsStay: select({
    phone: 'La letra se queda en este teléfono.',
    iPad: 'La letra se queda en este iPad.',
    tablet: 'La letra se queda en esta tableta.',
  }),
  mirroring:
    'Duplicar Pantalla lleva el escenario al televisor: abre el Centro de Control, toca Duplicar Pantalla y elige tu televisor.',

  // ── The lock screen ──
  unknownArtist: 'Artista desconocido',
} satisfies Translation<KaraokeRoomMessages>)
