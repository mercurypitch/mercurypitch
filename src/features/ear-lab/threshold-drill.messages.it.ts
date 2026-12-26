// ============================================================
// The threshold drills' shell, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The level that moves is named by its caption, a noun of any gender, so a
// colon stands where English writes a verb after it. A calibration leaves
// `un segno` on `la colonnina`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ThresholdDrillMessages } from './threshold-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-threshold-drill.it', {
  // ── The calibration ──
  calibration: 'Calibrazione',
  ritualStatus:
    'Tre misurazioni separate vanno avanti insieme, mescolate domanda per domanda e poi riunite. Solo questo risultato lascia un segno sulla colonnina.',
  ritualSub: 'circa 50\u00a0domande · lascia un\u00a0segno',
  ritualNote:
    'Nessun aiuto, nessuna seconda occasione, nessun adattamento oltre a quello della scalinata. Se interrompi la calibrazione, non lascia alcun\u00a0segno.',

  // ── The pads at rest: a practice run, or a calibration ──
  practice: 'Allenamento',
  practiceSub: 'circa un minuto',
  calibrationSub: 'circa 50\u00a0domande',

  // ── After a verdict: where the staircase goes next ──
  levelHolds: '{caption}: resta a\u00a0{level}',
  levelMoves: '{caption}: {from} → {to}',
  trackLevelHolds: 'Traccia\u00a0{track} · {caption}: resta a\u00a0{level}',
  trackLevelMoves: 'Traccia\u00a0{track} · {caption}: {from} → {to}',

  runLevel: '{caption} {level}',
  playing: plural({
    one: 'In questo momento, {step}\u00a0di\u00a0{n}',
    many: 'In questo momento, {step}\u00a0di\u00a0{n}',
    other: 'In questo momento, {step}\u00a0di\u00a0{n}',
  }),

  // ── A run stopped before it could read anything ──
  stoppedTracks:
    'La calibrazione si è fermata prima della fine delle tracce. Conta solo se tutte e tre arrivano in fondo, quindi non ha lasciato alcun\u00a0segno.',
  stoppedStaircase:
    'La sessione si è fermata prima che la scalinata cambiasse direzione. Ancora nessun risultato, e nessun\u00a0segno.',

  // ── The three tracks' pendulums, to a screen reader ──
  pendulums: 'Tre pendoli, uno per traccia: {tracks}',
  pendulumTrack: plural({
    one: '{track} {count}\u00a0su\u00a0{n}',
    many: '{track} {count}\u00a0su\u00a0{n}',
    other: '{track} {count}\u00a0su\u00a0{n}',
  }),
} satisfies Translation<ThresholdDrillMessages>)
