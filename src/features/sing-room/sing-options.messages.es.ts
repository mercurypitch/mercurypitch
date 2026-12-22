// ============================================================
// The Sing room's options, in Spanish (es-ES): the one sheet of settings
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingOptionsMessages } from './sing-options.messages'

export const MESSAGES = registerCatalog('i18n:sing-options.es', {
  sheet: 'Opciones de práctica',

  // ── Key ──
  keySection: 'Tonalidad',
  key: 'Tonalidad',
  scale: 'Escala',
  major: 'Mayor',
  naturalMinor: 'Menor (natural)',
  harmonicMinor: 'Menor armónica',
  melodicMinor: 'Menor melódica',
  octave: 'Octava',
  octaveDown: 'Bajar una octava',
  octaveUp: 'Subir una octava',

  // ── Setup ──
  setup: 'Preparación',
  melody: 'Melodía',
  tempo: 'Tempo {bpm}\u00a0BPM',
  speed: 'Velocidad',
  precount: 'Cuenta de entrada',

  // ── What you hear ──
  whatYouHear: 'Lo que oyes',
  melodyVolume: 'Melodía al {volume}\u00a0%',
  metronomeRow: 'Metrónomo ({bpm}\u00a0BPM)',
  metronome: 'Metrónomo',

  // ── Mic ──
  mic: 'Micrófono',
  micOnArrivalRow: 'Micrófono: activado al abrir la sala',
  micOnArrival: 'Micrófono activado al abrir la sala',
  autoCalibrate: 'Autocalibrar la sensibilidad',
  run: 'Empezar',

  // ── Session ──
  session: 'Sesión',
  sessionUnnamed: 'Sesión',
  skip: 'Omitir',
  end: 'Terminar',

  // ── Per-note results ──
  perNote: 'Resultados por nota',
  showAccuracy: 'Mostrar la precisión sobre la melodía',

  // ── Exercises ──
  exercises: 'Ejercicios',
  allExercises: 'Todos los ejercicios',

  // ── More ──
  more: 'Más',
  allSettings: 'Todos los ajustes',
  open: 'Abrir',
} satisfies Translation<SingOptionsMessages>)
