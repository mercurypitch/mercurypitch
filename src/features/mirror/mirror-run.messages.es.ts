// ============================================================
// Voice Mirror's tasks, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.9). The two halves of the siren are named by where the voice goes,
// `De grave a agudo`: on a phone `Desliza hacia arriba` asks for a swipe of
// the finger, and `Sube la voz` for a louder voice. The overview has four
// cards for the three tasks, so a screen reader counts `partes`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorRunMessages } from './mirror-run.messages'

export const MESSAGES = registerCatalog('i18n:mirror-run.es', {
  // ── The overview, before the first run ──
  overviewTitle: 'Tres pasos cortos, una\u00a0huella\u00a0vocal',
  overviewLede:
    'Mira lo que hay que hacer. En total cantas más o menos un minuto, y cada paso empieza cuando tú\u00a0digas.',
  holdCard: 'Mantén una nota',
  matchCard: 'Repite la nota',
  overviewSays: select({
    'glide-down':
      'Luego desliza la voz de vuelta, de tu nota más aguda a la más grave. La misma sirena, al\u00a0revés.',
    hold: 'Elige cualquier nota cómoda y mantenla estable. El anillo se va\u00a0cerrando.',
    match:
      'Escucha una nota y repítela con la voz. Vale cualquier\u00a0octava.',
  }),
  demo: 'Demo animada: {instruction}',
  showingStep: 'Se muestra la parte {n} de {all}',
  letsGo: 'Vamos allá',
  back: 'Atrás',

  // ── The microphone ──
  quietAdvice:
    'Cierra otras apps que puedan estar usando el micrófono, comprueba en los ajustes del navegador el permiso del micrófono y vuelve a probar.',

  // ── A task ──
  taskOf: 'Paso {n} de 3',
  task: select({
    'glide-up': 'De grave a agudo',
    'glide-down': 'De agudo a grave',
    hold: 'Mantén la nota',
    match: 'Repite la nota',
  }),
  says: select({
    'glide-up':
      'Desliza la voz como una sirena, desde tu nota cómoda más grave hasta la\u00a0más\u00a0aguda.',
    'glide-down':
      'Ahora desliza la voz de vuelta, de tu nota más aguda a la más grave. La misma sirena, al\u00a0revés.',
    hold: 'Elige cualquier nota cómoda y mantenla estable. El anillo se va cerrando mientras\u00a0la\u00a0mantienes.',
    match: 'Escucha la nota y repítela. Vale cualquier\u00a0octava.',
  }),
  noteOf: 'Nota {n} de {all}',
  noteAgain: 'Nota {n} de {all}. No se ha oído ninguna nota. ¡Una vez más!',
  imReady: 'Empezar',
  countIn: select({
    breath: 'Respira.',
    first: 'Aquí va la primera nota.',
    keep: 'Quédate con esa nota.',
  }),
  done: 'He terminado',
  weKeep: 'Lo que ya has cantado cuenta.',

  // ── Free Sing ──
  freeTitle: 'Canto libre',
  freeSays:
    'Lo que quieras, durante 40\u00a0segundos. La canción de la ducha también vale. Sin objetivos ni juicios: medimos lo que de verdad hace tu\u00a0voz.',

  // ── The voice twin, after the second task ──
  twin: '{singer}: {who}, el tipo de voz con el que más coincide tu rango. Una guía orientativa, no un veredicto.',
  twinNoType:
    '{singer}: una gran voz del tipo con el que más coincide tu rango. Una guía orientativa, no un veredicto.',
  who: select({
    bass: 'una gran voz de bajo',
    'bass-baritone': 'una gran voz de bajo-barítono',
    baritone: 'una gran voz de barítono',
    tenor: 'una gran voz de tenor',
    alto: 'una gran voz de contralto',
    'mezzo-soprano': 'una gran voz de mezzosoprano',
    soprano: 'una gran voz de soprano',
  }),
  addAccuracy: 'Medir mi precisión',
  fiveNotes:
    'Cinco notas cortas para repetir (más\u00a0o\u00a0menos\u00a0un\u00a0minuto).',
  copyLink: 'Copiar un enlace a mi voz gemela',
} satisfies Translation<MirrorRunMessages>)
