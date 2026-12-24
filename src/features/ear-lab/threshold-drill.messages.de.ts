// ============================================================
// The threshold drills' shell, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A level comes from the code as it stands alone (`5 Töne`), so no preposition
// goes before it: `bei` would ask for `Tönen`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ThresholdDrillMessages } from './threshold-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-threshold-drill.de', {
  // ── The calibration ──
  calibration: 'Kalibrierung',
  ritualStatus:
    'Drei getrennte Messungen laufen gleichzeitig, Frage für Frage gemischt und zusammengerechnet. Nur dieser Messwert setzt eine Marke ins Glas.',
  ritualSub: 'etwa 50 Fragen · Marke im Glas',
  ritualNote:
    'Keine Hinweise, kein zweiter Versuch und keine Anpassung außer durch die Treppe selbst. Wenn du stoppst, kommt keine Marke ins Glas.',

  // ── The pads at rest: a practice run, or a calibration ──
  practice: 'Übungsrunde',
  practiceSub: 'etwa eine Minute',
  calibrationSub: 'etwa 50 Fragen',

  // ── After a verdict: where the staircase goes next ──
  levelHolds: '{caption} unverändert: {level}',
  levelMoves: '{caption} {from} → {to}',
  trackLevelHolds: 'Spur {track} · {caption} unverändert: {level}',
  trackLevelMoves: 'Spur {track} · {caption} {from} → {to}',

  runLevel: '{caption} {level}',
  playing: plural({
    one: 'Gerade klingt {step} von {n}',
    other: 'Gerade klingt {step} von {n}',
  }),

  // ── A run stopped before it could read anything ──
  stoppedTracks:
    'Gestoppt, bevor die Spuren fertig waren. Eine Kalibrierung zählt nur, wenn alle drei bis zum Ende laufen, also kam keine Marke ins Glas.',
  stoppedStaircase:
    'Gestoppt, bevor die Treppe umkehrte. Noch kein Messwert und keine Marke.',

  // ── The three tracks' pendulums, to a screen reader ──
  pendulums: 'Die Pendel der drei Spuren: {tracks}',
  pendulumTrack: plural({
    one: '{track} {count} von {n}',
    other: '{track} {count} von {n}',
  }),
} satisfies Translation<ThresholdDrillMessages>)
