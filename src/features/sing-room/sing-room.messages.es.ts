// ============================================================
// The Sing room, in Spanish (es-ES): the room, its chips and its sheets
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The microphone is `desactivado`, as in Merc's rooms, but on its chip and in
// the chip's name: `Micrófono apagado` is what the chip holds.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SingRoomMessages } from './sing-room.messages'

export const MESSAGES = registerCatalog('i18n:sing-room.es', {
  // ── The room at rest ──
  restTitle: 'Tararea. La\u00a0línea\u00a0eres\u00a0tú.',
  restBody: 'El micrófono solo se activa si tocas el botón.',
  singNote: 'Cantar una nota',
  continueMelody: 'Continuar',

  // ── Before the microphone is asked for ──
  primingTitle: 'Tu voz, dibujada como\u00a0una\u00a0línea',
  primingBody:
    'Mercury Pitch escucha mientras cantas y dibuja tu tono en la pantalla. Solo tú puedes oírte.',
  primingContinue: 'Continuar',
  primingArt:
    'Ilustración: una línea gris de puntos despierta y se convierte en una línea de tono en color que sube hacia la derecha',

  // ── The microphone refused ──
  deniedTitle:
    'El micrófono está desactivado, así que esta línea es una demo, no\u00a0la\u00a0tuya.',
  deniedBody:
    'Activa el micrófono en Ajustes y la línea será la tuya. Todas las salas se abren también sin él.',
  openSettings: 'Abrir Ajustes',
  exploreRooms: 'Explorar las salas',
  demoChip: 'Esto es lo que verías',

  // ── The line, for a screen reader ──
  traceSilent:
    'Línea de tono en silencio, a la espera de tu primera nota. El micrófono está desactivado.',
  traceDemo:
    'Línea de tono de una demo, preparada de antemano. El micrófono está desactivado.',

  // ── The coach mark, once, under the pitch pill ──
  coachTitle: 'Tu nota',
  coachBody: 'Cuánto te desvías, en cents. Toca para ver tus tomas.',

  // ── The chips ──
  noVoice: 'No se detecta voz',
  pitchWords: select({
    in: 'en la nota',
    flat: '{cents} por debajo',
    sharp: '{cents} por encima',
  }),
  heard: '{note}, {words}',
  pill: '{note}, {cents}. {heard}. Toca para ver tus tomas',
  keyName: select({
    major: '{key} mayor',
    'natural-minor': '{key} menor natural',
    'harmonic-minor': '{key} menor armónica',
    'melodic-minor': '{key} menor melódica',
    dorian: '{key} dórico',
    phrygian: '{key} frigio',
    lydian: '{key} lidio',
    mixolydian: '{key} mixolidio',
    locrian: '{key} locrio',
    'pentatonic-major': '{key} pentatónica mayor',
    'pentatonic-minor': '{key} pentatónica menor',
    blues: '{key} blues',
    chromatic: '{key} cromática',
  }),
  ownScale: '{key} {scale}',
  keyChip: 'Tonalidad: {key}. Toca para cambiarla',
  listening: 'Escuchando',
  paused: 'En pausa',
  micOff: 'Micrófono apagado',
  micListening: 'Escuchando. Toca para silenciar el micrófono',
  micOffListen: 'Micrófono apagado. Toca para volver a activarlo',
  micOffStart: 'Micrófono apagado. Toca para cantar una nota',
  songChip: 'Melodía: {song}. Toca para ver qué hacer con ella',

  // ── The melody's sheet, from its chip ──
  songSheet: 'La melodía cargada',
  theMelody: 'La melodía',
  pickSong: 'Elegir canción',
  playAgain: 'Reproducir otra vez',
  changeSong: 'Cambiar de canción',
  removeSong: 'Quitar',

  // ── The room's sheet, from the room's name at the top ──
  pickerSheet: 'Elige tu sala de canto',
  pickerTitle: 'Tu sala',
  pickerCaption:
    'La sala es la fotografía que ves detrás de tu línea. Tu elección se queda en este dispositivo.',
  picked: 'Has elegido {room}.',
  glassTip: 'Cuánto se ve de la sala detrás de la línea',
  glass: 'Visibilidad de la sala',
  glassStop: select({
    focused: 'Tenue',
    soft: 'Suave',
    clear: 'Clara',
    open: 'Abierta',
  }),
  glassValue: '{stop} · {percent}\u00a0% de visibilidad de la sala',
  glassNote:
    'Aclara los velos que cubren la fotografía. La línea que cantas sigue igual de brillante.',
} satisfies Translation<SingRoomMessages>)
