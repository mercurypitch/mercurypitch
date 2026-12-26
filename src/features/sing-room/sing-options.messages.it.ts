// ============================================================
// The Sing room's options, in Italian (it-IT): the one sheet of settings
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingOptionsMessages } from './sing-options.messages'

export const MESSAGES = registerCatalog('i18n:sing-options.it', {
  sheet: 'Opzioni di allenamento',

  // ── Key ──
  keySection: 'Tonalità',
  key: 'Tonalità',
  scale: 'Scala',
  // They agree with `la scala`, the row's label.
  major: 'Maggiore',
  naturalMinor: 'Minore naturale',
  harmonicMinor: 'Minore armonica',
  melodicMinor: 'Minore melodica',
  octave: 'Ottava',
  octaveDown: 'Un’ottava più giù',
  octaveUp: 'Un’ottava più su',

  // ── Setup ──
  setup: 'Preparazione',
  melody: 'Melodia',
  tempo: 'Tempo {bpm}\u00a0BPM',
  speed: 'Velocità',
  precount: 'Conteggio',

  // ── What you hear ──
  whatYouHear: 'Che cosa senti',
  melodyVolume: 'Volume melodia {volume}%',
  metronomeRow: 'Metronomo ({bpm}\u00a0BPM)',
  metronome: 'Metronomo',

  // ── Mic ──
  mic: 'Microfono',
  micOnArrivalRow: 'Microfono: acceso quando apri la\u00a0stanza',
  micOnArrival: 'Microfono acceso quando apri la stanza',
  autoCalibrate: 'Calibra la sensibilità',
  run: 'Avvia',

  // ── Session ──
  session: 'Sessione',
  sessionUnnamed: 'Sessione',
  skip: 'Salta',
  end: 'Termina',

  // ── Per-note results ──
  perNote: 'Risultati nota per nota',
  // The notes to follow are the melody's: `la linea` is the singer's here.
  showAccuracy: 'Mostra la precisione sulla\u00a0melodia',

  // ── Exercises ──
  exercises: 'Esercizi',
  allExercises: 'Tutti gli esercizi',

  // ── More ──
  more: 'Altro',
  allSettings: 'Tutte le impostazioni',
  open: 'Apri',
} satisfies Translation<SingOptionsMessages>)
