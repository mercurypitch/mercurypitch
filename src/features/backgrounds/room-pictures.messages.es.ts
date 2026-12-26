// ============================================================
// The rooms' pictures, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomPicturesMessages } from './room-pictures.messages'

export const MESSAGES = registerCatalog('i18n:room-pictures.es', {
  choose: select({
    karaoke: 'Elige tu escenario de karaoke',
    ear: 'Elige tu sala del Ear Lab',
    sing: 'Elige tu sala de canto',
    piano: 'Elige tu sala de piano',
    guitar: 'Elige tu sala de guitarra',
  }),
  available: 'Fondos disponibles',

  // ── On a card ──
  selected: 'Elegido',
  line: select({
    'karaoke-theatre': 'Escenario incluido',
    'karaoke-tokyo-cyber': 'Neones bajo la lluvia, a tres pisos de altura',
    'karaoke-broadway-theater':
      'Un proscenio dorado y el patio de butacas vacío',
    'ear-regulator-room': 'Taller de relojes de noche, una lámpara encendida',
    'ear-glasshouse-bench':
      'El mismo taller, de mañana, en un invernadero victoriano',
    'sing-retro-analog-studio':
      'Sala de control en nogal, la mesa de mezclas iluminada',
    'sing-rehearsal-attic':
      'Un piano y una lámpara de latón bajo vigas de roble',
    'sing-choir-room':
      'Gradas vacías a última hora, una lámpara junto al atril',
    'piano-afterglow': 'Un piano de cola a la hora azul',
    'piano-morning-conservatory':
      'Luz cálida de mañana para practicar sin prisa',
    'piano-nocturne-studio':
      'Un estudio azul noche para practicar al anochecer',
    'piano-brick-practice-loft':
      'Un loft diáfano para ensayar, de ladrillo visto',
    'piano-quiet-music-library':
      'Una sala entre libros, con luz tenue a última hora',
    'piano-ambient-led-studio': 'Un estudio oscuro que va cambiando de color',
    'velvet-rehearsal': 'Lámparas ámbar, cortinas echadas',
    'valve-corner': 'Válvulas encendidas, bafles apilados',
    'blue-hour-roof': 'Anochecer en la ciudad, al aire libre',
    'daylight-loft': 'Ventanales luminosos, suelo desnudo',
    'guitar-midnight-canyon': 'Roca del desierto, un ampli y el cielo nocturno',
  }),
  included: 'Incluido',

  // ── After a press on a card ──
  preparingStage: 'Preparando tu escenario…',
  preparingRoom: 'Preparando tu sala…',
  notSelected: 'No se ha podido elegir ese fondo. Vuelve a intentarlo.',
} satisfies Translation<RoomPicturesMessages>)
