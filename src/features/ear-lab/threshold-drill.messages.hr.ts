// ============================================================
// The threshold drills' shell, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `{caption}` can be feminine or neuter (`Razlika`, `Odstupanje`), so a colon
// stands behind it, and never a verb that would agree with it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ThresholdDrillMessages } from './threshold-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-threshold-drill.hr', {
  // ── The calibration ──
  calibration: 'Kalibracija',
  ritualStatus:
    'Tri mjerenja teku usporedno, s izmiješanim pitanjima, i spajaju se u jedno očitanje. Samo ono ostavlja crtu na stupcu.',
  ritualSub: 'oko 50\u00a0pitanja · ostavlja crtu',
  ritualNote:
    'Bez pomoći i bez druge prilike. Samo se stepenice prilagođavaju tvojim odgovorima. Ako kalibraciju prekineš, ne ostavlja\u00a0crtu.',

  // ── The pads at rest: a practice run, or a calibration ──
  practice: 'Krug za vježbu',
  practiceSub: 'oko jedne minute',
  calibrationSub: 'oko 50\u00a0pitanja',

  // ── After a verdict: where the staircase goes next ──
  levelHolds: '{caption}: ostaje na\u00a0{level}',
  levelMoves: '{caption}: {from} → {to}',
  trackLevelHolds: 'Mjerenje\u00a0{track} · {caption}: ostaje na\u00a0{level}',
  trackLevelMoves: 'Mjerenje\u00a0{track} · {caption}: {from} → {to}',

  runLevel: '{caption} {level}',
  playing: plural({
    one: 'Sada: {step}\u00a0od\u00a0{n}',
    few: 'Sada: {step}\u00a0od\u00a0{n}',
    other: 'Sada: {step}\u00a0od\u00a0{n}',
  }),

  // ── A run stopped before it could read anything ──
  stoppedTracks:
    'Krug je prekinut prije kraja. Kalibracija vrijedi tek kad sva tri mjerenja dođu do kraja, pa na stupcu nema nove\u00a0crte.',
  stoppedStaircase:
    'Krug je prekinut prije nego što su stepenice promijenile smjer. Još nema očitanja ni nove\u00a0crte.',

  // ── The three tracks' pendulums, to a screen reader ──
  pendulums: 'Tri njihala, jedno za svako mjerenje: {tracks}',
  pendulumTrack: plural({
    one: '{track} {count}\u00a0od\u00a0{n}',
    few: '{track} {count}\u00a0od\u00a0{n}',
    other: '{track} {count}\u00a0od\u00a0{n}',
  }),
} satisfies Translation<ThresholdDrillMessages>)
