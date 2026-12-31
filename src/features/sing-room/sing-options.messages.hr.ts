// ============================================================
// The Sing room's options, in Croatian (hr-HR): the one sheet of settings
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { SingOptionsMessages } from './sing-options.messages'

export const MESSAGES = registerCatalog('i18n:sing-options.hr', {
  sheet: 'Opcije vježbanja',

  // ── Key ──
  keySection: 'Tonalitet',
  key: 'Tonalitet',
  scale: 'Ljestvica',
  major: 'Dur',
  naturalMinor: 'Prirodni mol',
  harmonicMinor: 'Harmonijski mol',
  melodicMinor: 'Melodijski mol',
  octave: 'Oktava',
  octaveDown: 'Oktava dolje',
  octaveUp: 'Oktava gore',

  // ── Setup ──
  setup: 'Priprema',
  melody: 'Melodija',
  tempo: 'Tempo {bpm}\u00a0BPM',
  speed: 'Brzina',
  precount: 'Uvodno brojanje',

  // ── What you hear ──
  whatYouHear: 'Što čuješ',
  melodyVolume: 'Glasnoća melodije {volume}\u00a0%',
  metronomeRow: 'Metronom ({bpm}\u00a0BPM)',
  metronome: 'Metronom',

  // ── Mic ──
  mic: 'Mikrofon',
  micOnArrivalRow: 'Mikrofon: uključen čim se soba\u00a0otvori',
  micOnArrival: 'Mikrofon uključen čim se soba otvori',
  autoCalibrate: 'Podesi osjetljivost',
  run: 'Pokreni',

  // ── Session ──
  session: 'Vježbanje',
  sessionUnnamed: 'Vježbanje',
  skip: 'Preskoči',
  end: 'Završi',

  // ── Per-note results ──
  perNote: 'Rezultati po tonovima',
  showAccuracy: 'Prikaži točnost na liniji\u00a0melodije',

  // ── Exercises ──
  exercises: 'Vježbe',
  allExercises: 'Sve vježbe',

  // ── More ──
  more: 'Više',
  allSettings: 'Sve postavke',
  open: 'Otvori',
} satisfies Translation<SingOptionsMessages>)
