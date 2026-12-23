// ============================================================
// The Room noise screen, in Spanish (es-ES): how much noise to ignore
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). A
// noisy room is `un sitio ruidoso`: `sala` is a room of the app.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomNoiseMessages } from './room-noise.messages'

export const MESSAGES = registerCatalog('i18n:room-noise.es', {
  caption: 'Cuánto ruido de alrededor ignorar.',
  group: 'Ruido ambiente',
  quietLine: 'Un sitio silencioso: pasan hasta las notas más suaves',
  homeLine: 'La mayoría de los sitios',
  noisyLine: 'Un sitio ruidoso: se ignora más ruido, y con él más de tu voz',
  setByHand: 'Ajustado a mano',
} satisfies Translation<RoomNoiseMessages>)
