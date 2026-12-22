// ============================================================
// The song as sheet music, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The key is said as on the Sing room's chip (sing-room.messages.es.ts), and
// the staff is the `pentagrama`. A finger and a mouse both `tocar`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SheetMusicMessages } from './sheet-music.messages'

export const MESSAGES = registerCatalog('i18n:sheet-music.es', {
  // ── The heading ──
  kicker: 'Partitura en directo · {key}',
  keyName: select({
    major: '{key} mayor',
    minor: '{key} menor',
    'natural-minor': '{key} menor natural',
    'harmonic-minor': '{key} menor armónica',
    'melodic-minor': '{key} menor melódica',
    dorian: '{key} dórico',
    phrygian: '{key} frigio',
    lydian: '{key} lidio',
    mixolydian: '{key} mixolidio',
    locrian: '{key} locrio',
    pentatonic: '{key} pentatónica',
    'pentatonic-major': '{key} pentatónica mayor',
    'pentatonic-minor': '{key} pentatónica menor',
    blues: '{key} blues',
    chromatic: '{key} cromática',
  }),
  ownScale: '{key} {scale}',

  // ── What a click does, small, at the right of the heading ──
  following: 'Siguiendo la reproducción',
  clickToSeek: 'Toca el pentagrama para ir a ese punto',
  clickToAdd: 'Toca para añadir · clic derecho para quitar',
  clickToScrub: 'Toca un compás para ir a él · arrastra para recorrer',

  // ── The two ways a click works in Compose, side by side ──
  pointerMode: 'Modo del puntero en la partitura',
  edit: 'Editar',
  editTip: 'Editar: toca el pentagrama para añadir notas',
  scrub: 'Recorrer',
  scrubTip:
    'Recorrer: toca el pentagrama o arrastra para mover la reproducción',

  // ── In the place of the staff: a line, and a smaller one under it ──
  empty: 'Aún no hay melodía que escribir',
  emptyHow:
    'Carga una melodía o añade notas en Componer para crear la partitura.',
  preparing: 'Preparando la partitura',
  preparingFont:
    'Cargando la fuente de la notación antes de dibujar la partitura.',
  unavailable: 'Partitura no disponible',
  fontFailed:
    'No se ha podido cargar la fuente de la notación musical. Vuelve a abrir esta vista para intentarlo otra vez.',
  notDrawn: 'No se ha podido dibujar la partitura.',
} satisfies Translation<SheetMusicMessages>)
