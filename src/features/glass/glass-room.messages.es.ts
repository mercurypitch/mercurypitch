// ============================================================
// Break glass with your voice, the room, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.8). A rep is a `ronda`, one go at the exercise, and a take, the
// recording of it, a `toma`. The lock, the time a voice stays on the note, is
// said as what it is: `en la nota`. In the first readout `debajo`, `justo` and
// `encima` are the coach's `por debajo` and `por encima` in six letters.
//
// The room the voice sounds in is `la acústica`: a `sala` is a room of the
// app, and one of the three sliders.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassRoomMessages } from './glass-room.messages'

export const MESSAGES = registerCatalog('i18n:glass-room.es', {
  // ── In a corner of every screen but the first ──
  privacyName: 'Privacidad: cómo se trata tu audio',
  privacy:
    'Privacidad desde el diseño: tu audio se queda siempre en este dispositivo. El análisis se hace en tu navegador. Las tomas que no guardes desaparecen cuando te vas; una toma solo entra en el historial local de Escúchate si eliges «Guardar». Tus resultados se quedan en el dispositivo.',

  // ── At the foot of the page ──
  poweredBy: 'Hecho con TypeGPU',
  opening: select({
    mirror: 'Abriendo Voice Mirror…',
    karaoke: 'Abriendo Karaoke Night…',
  }),

  // ── Finding the singer's note ──
  ceilingTitle: 'Busca tu nota más\u00a0aguda',
  ceilingHow:
    'Desliza la voz de grave a agudo, como la sirena. El cristal se ajusta a tu medida.',
  glideAgain:
    'No se ha oído lo suficiente. Una vez más: desliza la voz durante más tiempo y un poco más fuerte.',
  lowToHigh: 'grave → agudo',
  ready: 'Empezar',
  level: 'Nivel de entrada del micrófono',
  unheardTitle: 'No se ha oído lo\u00a0suficiente',
  unheardWays:
    'Suele bastar con un sitio más silencioso o con cantar un poco más fuerte.',
  startOver: 'Empezar de cero',

  // ── The glass has its note ──
  ringsAt: 'este cristal resuena en',
  mapped: 'Por lo que se ha oído, {ringsAt}',
  pour: 'Alcanza la nota, mantenla y échale voz. Cada «casi» debilita el cristal.',

  // ── A rep ──
  rep: 'Ronda {n}',
  reach: 'Llega al {note} y mantén la voz estable.',
  rest: 'Cuida la voz. Mejor estable que fuerte.',
  endSession: 'Terminar la sesión',

  coach: select({
    start: 'Cántale al cristal',
    breathe: 'Respira. El cristal te escucha.',
    steady: 'Ahí. Mantenla estable.',
    locked: 'En la nota. Sigue echándole voz.',
    up: 'Sube hasta la línea dorada.',
    down: 'Baja hasta la línea dorada.',
    flat: '{cents} por debajo. Sube un poco.',
    sharp: '{cents} por encima. Baja un poco.',
  }),

  offset: 'Desviación',
  resonance: 'Resonancia',
  integrity: 'Integridad',
  repName: 'Ronda',
  onNote: 'justo',
  farOff: select({ low: 'debajo', high: 'encima' }),

  // ── After a rep ──
  // The line stands right under the title: `ella` is the voice.
  heardTitle: 'Esa voz es la tuya',
  heardHow: 'Hacerte a ella ES el ejercicio. Ajusta el sonido.',
  gapTitle: 'Ahora ya sabes dónde\u00a0vive\u00a0la\u00a0nota',
  gapHow: 'Escucha tus tomas y ajusta el sonido.',
  singAgain: 'Volver a cantar',
} satisfies Translation<GlassRoomMessages>)
