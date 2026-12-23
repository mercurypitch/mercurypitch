// ============================================================
// Home's words, and what Gravity shares of them, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// In Spanish a degree is its number alone, so it takes the article of a
// number: `Era el 4.`

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeDrillMessages } from './home-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-home-drill.es', {
  // ── Home, on its "?" sheet ──
  measures: '{faculty} · grado',
  description:
    'Una cadencia corta le dice a tu oído dónde está casa. Después suena una nota. Di qué grado de la escala es. Este es el oído que sirve en la música de verdad: no «una sexta mayor», sino «esa nota es el 6, y quiere caer al 5».',

  // ── Before a run ──
  prompt:
    'Una cadencia fija la tonalidad y después suena una nota. Di su grado.',
  singNote:
    'Con el micrófono respondes solo de oído (no hay botones que acertar por suerte), y se mide lo afinada que queda cada nota. La octava no importa: canta o toca el grado donde te resulte cómodo.',
  micWaiting: 'Esperando el micrófono…',
  useTap: 'Responder en pantalla',

  // ── The answer is due, said over the stage ──
  question: '¿Qué grado era?',
  sing: 'Canta o toca el grado que has oído…',
  unclear: 'No lo he oído bien. Otra vez, más fuerte y más estable.',
  listening: 'Esperando tu nota',
  mic: select({
    key: 'La tonalidad',
    note: 'La nota',
    answer: 'Escuchando',
    verdict: 'Siguiente',
  }),

  // ── The verdict ──
  rightInTune: 'Sí. El {degree}, justo en la nota.',
  rightOff: select({
    sharp: 'Sí. El {degree}, {cents}\u00a0¢ por encima.',
    flat: 'Sí. El {degree}, {cents}\u00a0¢ por debajo.',
  }),
  wrong: 'Era el {degree}. Escucha cómo vuelve a casa.',
  skipped:
    'No se ha oído bien. Era el {degree}. Esta pregunta no cuenta, y tu índice no cambia.',

  // ── The room's header: `ronda con índice · cantando` ──
  answersBy: select({ mic: 'cantando', tap: 'en pantalla' }),

  // ── The plate after a run ──
  voiceRating: 'Índice de la voz',
  voiceRatingSet: 'Índice de la voz en este conjunto',
  markRight: 'Grado {degree}',
  markSkipped: 'Grado {degree} (sin contar)',
  markMissed: 'Grado {degree} (tu respuesta: {pick})',
  skippedCount: plural({
    one: '{n} sin contar (no se oyó bien)',
    many: '{n} sin contar (no se oyeron bien)',
    other: '{n} sin contar (no se oyeron bien)',
  }),
  voiceOff:
    'Cuando aciertas, tu voz suele quedarse a {cents}\u00a0¢ de la nota',
  earWithVoice: 'Tu oído y tu voz avanzan a la vez.',
  earLeads:
    'Tu oído (en pantalla, {ear}) va por delante de tu voz (cantando, {voice}). El oído ya está; ahora, a practicar con la voz.',
  voiceLeads:
    'Tu voz (cantando, {voice}) va por delante de tu oído (en pantalla, {ear}). Es poco común, y merece más rondas en pantalla.',
} satisfies Translation<HomeDrillMessages>)
