// ============================================================
// Drill Generator — Build targeted micro-drills from weaknesses
// ============================================================
//
// Takes a WeaknessReport and generates actionable micro-drills:
//  - Range drill: Focus on problematic pitch ranges
//  - Interval drill: Practice missed intervals
//  - Precision drill: Repeat weakest exercise at easier difficulty
//  - Stamina drill: Long-note on weak pitches
//
// A drill's words are messages, filled in as it is made. WeaknessPanel makes
// the drills in a memo, so they follow the page's language.

import type { ExerciseConfig, ExerciseType } from '@/features/exercises/types'
import { EXERCISE_INTERVAL_TRAINER, EXERCISE_LONG_NOTE, EXERCISE_SCALE_RUNNER, } from '@/features/exercises/types'
import { centSign, formatHundredths, formatPlain } from '@/lib/i18n/format'
import { drillName } from '@/stores/drill-name'
import { getDifficulty } from './difficulty-store'
import { PRACTICE_SUGGESTIONS } from './practice-suggestions.messages'
import type { WeakExercise, WeakInterval, WeakPitch } from './weakness-analyzer'

// ── Types ──────────────────────────────────────────────────────

export interface MicroDrill {
  id: string
  title: string
  description: string
  exerciseType: ExerciseType
  config: ExerciseConfig
  reason: string
  icon: 'target' | 'arrow' | 'scale' | 'lock'
}

// ── Generators ─────────────────────────────────────────────────

export function generatePrecisionDrill(
  exercise: WeakExercise,
): MicroDrill | null {
  const difficulty = getDifficulty(exercise.type)
  const reducedDifficulty = Math.max(1, difficulty - 2)

  return {
    id: `precision-${exercise.type}`,
    title: PRACTICE_SUGGESTIONS.focus({ exercise: drillName(exercise.type) }),
    description: PRACTICE_SUGGESTIONS.focusAbout,
    exerciseType: exercise.type,
    config: {
      type: exercise.type,
      difficulty: reducedDifficulty,
    },
    reason: PRACTICE_SUGGESTIONS.focusWhy({
      percent: formatHundredths(exercise.recentAvg),
    }),
    icon: 'target',
  }
}

export function generateRangeDrill(
  weakPitches: WeakPitch[],
): MicroDrill | null {
  if (weakPitches.length === 0) return null

  const top = weakPitches.slice(0, 3)
  const targetNotes = top.map((p) => p.noteName)
  const byPitch = [...top].sort((a, b) => a.midi - b.midi)
  const worst = {
    cents: inCents(Math.round(top[0].avgDeviation)),
    note: top[0].noteName,
  }

  return {
    id: 'range-weak-pitches',
    title: PRACTICE_SUGGESTIONS.notesTitle,
    description: PRACTICE_SUGGESTIONS.notesAbout(targetNotes.length, {
      notes: targetNotes.join(', '),
    }),
    exerciseType: EXERCISE_SCALE_RUNNER,
    config: {
      type: EXERCISE_SCALE_RUNNER,
      targetNote: targetNotes[0],
      difficulty: Math.max(1, getDifficulty(EXERCISE_SCALE_RUNNER) - 1),
    },
    reason:
      targetNotes.length > 1
        ? PRACTICE_SUGGESTIONS.notesWhyRange({
            ...worst,
            from: byPitch[0].noteName,
            to: byPitch[byPitch.length - 1].noteName,
          })
        : PRACTICE_SUGGESTIONS.notesWhy(worst),
    icon: 'scale',
  }
}

export function generateIntervalDrill(
  weakIntervals: WeakInterval[],
): MicroDrill | null {
  if (weakIntervals.length === 0) return null

  const worst = weakIntervals[0]

  return {
    id: `interval-${worst.category}`,
    title: PRACTICE_SUGGESTIONS.intervalsTitle(worst.category),
    description: PRACTICE_SUGGESTIONS.intervalsAbout(worst.category),
    exerciseType: EXERCISE_INTERVAL_TRAINER,
    config: {
      type: EXERCISE_INTERVAL_TRAINER,
      difficulty: Math.max(1, getDifficulty(EXERCISE_INTERVAL_TRAINER) - 2),
    },
    reason: intervalsWhy(worst),
    icon: 'arrow',
  }
}

export function generateStaminaDrill(
  weakPitches: WeakPitch[],
): MicroDrill | null {
  if (weakPitches.length === 0) return null

  const target = weakPitches[0]

  return {
    id: 'stamina-weak-pitch',
    title: PRACTICE_SUGGESTIONS.holdTitle({ note: target.noteName }),
    description: PRACTICE_SUGGESTIONS.holdAbout({ note: target.noteName }),
    exerciseType: EXERCISE_LONG_NOTE,
    config: {
      type: EXERCISE_LONG_NOTE,
      targetNote: target.noteName,
      difficulty: Math.max(1, getDifficulty(EXERCISE_LONG_NOTE) - 1),
    },
    reason: PRACTICE_SUGGESTIONS.holdWhy(target.occurrences, {
      cents: inCents(target.avgDeviation),
      note: target.noteName,
    }),
    icon: 'target',
  }
}

// ── Full Generation ────────────────────────────────────────────

export function generateDrills(
  exercises: WeakExercise[],
  pitches: WeakPitch[],
  intervals: WeakInterval[],
): MicroDrill[] {
  const drills: MicroDrill[] = []

  // Always generate a precision drill for the weakest exercise
  if (exercises.length > 0) {
    const drill = generatePrecisionDrill(exercises[0])
    if (drill) drills.push(drill)
  }

  // Range drill if there are weak pitches
  const rangeDrill = generateRangeDrill(pitches)
  if (rangeDrill) drills.push(rangeDrill)

  // Interval drill if interval weaknesses exist
  const intervalDrill = generateIntervalDrill(intervals)
  if (intervalDrill) drills.push(intervalDrill)

  // Stamina drill for most deviated pitch
  const staminaDrill = generateStaminaDrill(pitches)
  if (staminaDrill) drills.push(staminaDrill)

  return drills.slice(0, 4)
}

// ── Helpers ────────────────────────────────────────────────────

/** How far off a note was: "32.5¢". */
const inCents = (cents: number): string => `${formatPlain(cents)}${centSign()}`

/** Why an interval drill: how much of that size landed, over how many runs. */
function intervalsWhy(weak: WeakInterval): string {
  const percent = formatHundredths(weak.accuracy)
  switch (weak.category) {
    case 'small':
      return PRACTICE_SUGGESTIONS.smallIntervalsWhy(weak.occurrences, {
        percent,
      })
    case 'medium':
      return PRACTICE_SUGGESTIONS.mediumIntervalsWhy(weak.occurrences, {
        percent,
      })
    case 'large':
      return PRACTICE_SUGGESTIONS.largeIntervalsWhy(weak.occurrences, {
        percent,
      })
  }
}
