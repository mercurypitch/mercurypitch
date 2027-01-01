// ============================================================
// One song, in Spanish (es-ES)
// ============================================================
//
// The rooms' names stay English, as everywhere (docs/i18n/glossary-es.md,
// section 2). The song's singer is `la voz`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OneSongMessages } from './one-song.messages'

export const MESSAGES = registerCatalog('i18n:one-song.es', {
  label: 'Una canción, sala por sala',

  // ── The bar at the top ──
  soundOn: 'Activar el sonido',
  soundOff: 'Desactivar el sonido',
  rooms: 'Salas',
  tab: select({
    sing: 'Canto',
    karaoke: 'Karaoke',
    piano: 'Piano',
    guitar: 'Guitarra',
    drums: 'Batería',
    party: 'Fiesta',
    yours: 'Tu canción',
  }),

  // ── A room ──
  room: select({
    sing: 'Canto',
    karaoke: 'Karaoke Night',
    piano: 'Piano Night',
    guitar: 'Guitar Night',
    drums: 'Drum Night',
    party: 'Karaoke Party',
    yours: 'Tu canción',
  }),
  title: select({
    sing: 'Una sola palabra: oh.',
    karaoke: 'Quita la voz.',
    piano: 'Toca y suena.',
    guitar: 'Rasguéala.',
    drums: 'Dale a la batería.',
    party: 'Haz que te animen.',
    yours: 'Ahora, tu canción.',
  }),
  karaokeDone: 'El escenario es tuyo.',
  instruments: 'Qué tocas',
  toInstruments: 'Piano, guitarra o batería',
  afterCookies:
    'Responde a la pregunta sobre las cookies y empieza la canción.',

  // ── Sing ──
  turnOn: 'Activar el micrófono',
  opening: 'Esperando el micrófono',
  listening: 'Canta. Merc te escucha.',
  turnOff: 'Desactivar el micrófono',
  off: 'Desactivar',
  example: 'Oír un ejemplo',
  endExample: 'Parar el ejemplo',
  exampleNote: 'Una voz de ejemplo.',
  micRefused: 'El micrófono sigue apagado. Escucha el ejemplo.',
  micTaken: 'Otra pestaña usa el micrófono. Ciérrala primero.',
  micSilent: 'Tu micrófono no da sonido. ¿Está silenciado?',
  heard: 'Merc te oye',
  notes: plural({
    one: '{n}\u00a0nota afinada',
    many: '{n}\u00a0notas afinadas',
    other: '{n}\u00a0notas afinadas',
  }),
  ringSwitch: '¿No suena? Desactiva el modo silencio.',

  // ── Karaoke Night ──
  singer: 'Voz',
  singerVolume: 'Volumen de la voz',

  // ── Piano, guitar, drums ──
  surface: select({
    piano: 'Tocar la siguiente nota',
    guitar: 'Rasguear el acorde',
    drums: 'Golpear el bombo',
  }),
  timing: select({
    on: 'A tiempo',
    bitEarly: 'Un poco pronto',
    early: 'Pronto',
    bitLate: 'Un poco tarde',
    late: 'Tarde',
  }),

  // ── Karaoke Party ──
  song: 'Una palabra',
  scan: 'Así se unen los demás',
  guests: 'Invitados de ejemplo',
  cheer: '{name} anima',
  parts: 'Las partes de la canción',
  part: select({
    voice: 'Voz',
    band: 'Banda',
    drums: 'Batería',
    bass: 'Bajo',
    guitar: 'Guitarra',
    piano: 'Piano',
    rest: 'El resto',
  }),
  free: 'Gratis',
  ways: 'Cómo se separa tu canción',
  way: select({
    here: 'Este dispositivo',
    studio: 'Calidad de estudio',
    parts: 'Banda completa',
  }),
  wayDoes: select({
    here: 'Cada canción que añadas, en voz y banda.',
    studio: 'Voz y banda, separadas en nuestros servidores.',
    parts: 'Seis partes. Silencia la que tocas.',
  }),
  credits: plural({ one: '{n}\u00a0crédito', other: '{n}\u00a0créditos' }),
  packs: 'Los paquetes de créditos',
  songs: plural({
    one: 'Hasta {n} canción. Un solo pago.',
    other: 'Hasta {n} canciones. Un solo pago.',
  }),
  getCredits: '{credits} por {price}',
  addSong: 'Añadir una canción',
  ourSong: '¿Sin archivo? Canta nuestra canción de ejemplo',
} satisfies Translation<OneSongMessages>)
