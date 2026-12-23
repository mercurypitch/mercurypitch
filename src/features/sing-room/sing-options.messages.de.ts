// ============================================================
// The Sing room's options, in German (de-DE): the one sheet of settings
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingOptionsMessages } from './sing-options.messages'

export const MESSAGES = registerCatalog('i18n:sing-options.de', {
  sheet: 'Optionen zum Üben',

  // ── Key ──
  keySection: 'Tonart',
  key: 'Tonart',
  scale: 'Tonleiter',
  major: 'Dur',
  naturalMinor: 'Natürliches Moll',
  harmonicMinor: 'Harmonisches Moll',
  melodicMinor: 'Melodisches Moll',
  octave: 'Oktave',
  octaveDown: 'Eine Oktave tiefer',
  octaveUp: 'Eine Oktave höher',

  // ── Setup ──
  setup: 'Vorbereitung',
  melody: 'Melodie',
  tempo: 'Tempo {bpm}\u00a0BPM',
  // Not `Tempo`, which is the row above it.
  speed: 'Geschwindigkeit',
  precount: 'Einzähler',

  // ── What you hear ──
  whatYouHear: 'Was du hörst',
  melodyVolume: 'Melodielautstärke {volume}\u00a0%',
  metronomeRow: 'Metronom ({bpm}\u00a0BPM)',
  metronome: 'Metronom',

  // ── Mic ──
  mic: 'Mikrofon',
  micOnArrivalRow: 'Mikrofon: an beim Öffnen des Raums',
  micOnArrival: 'Mikrofon an beim Öffnen des Raums',
  autoCalibrate: 'Empfindlichkeit kalibrieren',
  run: 'Starten',

  // ── Session ──
  session: 'Sitzung',
  sessionUnnamed: 'Sitzung',
  skip: 'Auslassen',
  end: 'Beenden',

  // ── Per-note results ──
  perNote: 'Ergebnis pro Ton',
  showAccuracy: 'Genauigkeit auf der Zielmelodie zeigen',

  // ── Exercises ──
  exercises: 'Übungen',
  allExercises: 'Alle Übungen',

  // ── More ──
  more: 'Mehr',
  allSettings: 'Alle Einstellungen',
  open: 'Öffnen',
} satisfies Translation<SingOptionsMessages>)
