// ============================================================
// The threshold drills' shell, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A measurement of the calibration is a `piste` here: `mesure` is the bar.
// Every line about a level gives it after a colon, as the code writes it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { ThresholdDrillMessages } from './threshold-drill.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-threshold-drill.fr',
  {
    // ── The calibration ──
    calibration: 'Calibration',
    ritualStatus:
      'Trois pistes séparées avancent ensemble, mélangées question par question, puis réunies en un résultat. Lui seul pose une marque sur la\u00a0colonne.',
    ritualSub: 'environ 50\u00a0questions · une\u00a0marque',
    ritualNote:
      'Ni aide, ni seconde chance, ni autre adaptation que celle de l’escalier. Si tu arrêtes la calibration, elle ne pose aucune\u00a0marque.',

    // ── The pads at rest: a practice run, or a calibration ──
    practice: 'Entraînement',
    practiceSub: 'environ une minute',
    calibrationSub: 'environ 50\u00a0questions',

    // ── After a verdict: where the staircase goes next ──
    levelHolds: '{caption}\u00a0: toujours {level}',
    levelMoves: '{caption}\u00a0: {from} → {to}',
    trackLevelHolds: 'Piste {track} · {caption}\u00a0: toujours {level}',
    trackLevelMoves: 'Piste {track} · {caption}\u00a0: {from} → {to}',

    runLevel: '{caption} {level}',
    playing: plural({
      one: 'En ce moment, {step}\u00a0sur\u00a0{n}',
      many: 'En ce moment, {step}\u00a0sur\u00a0{n}',
      other: 'En ce moment, {step}\u00a0sur\u00a0{n}',
    }),

    // ── A run stopped before it could read anything ──
    stoppedTracks:
      'La calibration s’est arrêtée avant la fin des pistes. Elle ne compte que si les trois vont jusqu’au bout, donc aucune marque n’a été\u00a0posée.',
    stoppedStaircase:
      'La séance s’est arrêtée avant que l’escalier change de sens. Pas encore de résultat, et aucune\u00a0marque.',

    // ── The three tracks' pendulums, to a screen reader ──
    pendulums: 'Trois pendules, un par piste\u00a0: {tracks}',
    pendulumTrack: plural({
      one: '{track} {count}\u00a0sur\u00a0{n}',
      many: '{track} {count}\u00a0sur\u00a0{n}',
      other: '{track} {count}\u00a0sur\u00a0{n}',
    }),
  } satisfies Translation<ThresholdDrillMessages>,
  { sameAsEnglish: ['calibration'] },
)
