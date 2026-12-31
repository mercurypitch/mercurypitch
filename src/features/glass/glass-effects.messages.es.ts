// ============================================================
// Break glass with your voice, the effects, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.8). The panel is `Tu acústica`, how the room around the voice
// sounds, so that `Sala` is free for the slider. Sound that runs back into
// the microphone `se acopla`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassEffectsMessages } from './glass-effects.messages'

export const MESSAGES = registerCatalog('i18n:glass-effects.es', {
  panel: 'Efectos de voz',
  title: 'Tu acústica',
  presets: 'Acústicas preparadas',

  // ── To hear the voice while singing ──
  live: select({
    on: 'Oírme en directo: activado',
    off: 'Oírme en directo: desactivado',
  }),
  speakers: 'Con altavoces, el sonido se acoplaría. Usa solo\u00a0auriculares.',
  headphones: 'Llevo auriculares',
  cancel: 'Cancelar',
  fedBack:
    'El sonido empezaba a acoplarse, así que la escucha en directo se ha apagado sola. Con auriculares se arregla.',
} satisfies Translation<GlassEffectsMessages>)
