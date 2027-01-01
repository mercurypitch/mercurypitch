// ============================================================
// What the guided warm-up says of a step, in the page's language
// ============================================================
//
// A step is an authored Zen exercise (warmup-exercises.ts), and its title, its
// instructions and the cues on its notes are data of its own, in English. The
// screen finds the same words by the step's id in the messages. A step that
// has none there, because it came from somewhere else, is said in its own.

import type { WarmupStepId } from './guided-warmup.messages'
import { GUIDED_WARMUP, isWarmupStep } from './guided-warmup.messages'

type Cue = () => string

const breath = (name: Parameters<typeof GUIDED_WARMUP.breath>[0]): Cue => {
  return () => GUIDED_WARMUP.breath(name)
}
const sound = (name: Parameters<typeof GUIDED_WARMUP.sound>[0]): Cue => {
  return () => GUIDED_WARMUP.sound(name)
}

/** One cue for all the notes of a step, or one for each of its parts by id. */
const CUES: Readonly<
  Record<WarmupStepId, Cue | Readonly<Partial<Record<string, Cue>>>>
> = {
  'warmup-breath-cycle': {
    'breathe-in': breath('in'),
    hold: breath('hold'),
    'hiss-out': sound('hiss'),
  },
  'warmup-hum-low': sound('hum'),
  'warmup-hum-high': sound('hum'),
  'warmup-lip-trill-low': sound('lipTrill'),
  'warmup-lip-trill-high': sound('lipTrill'),
  'warmup-siren-up': sound('siren'),
  'warmup-siren-down': sound('siren'),
  'warmup-scale-low': sound('scale'),
  'warmup-scale-high': sound('scale'),
  'warmup-cooldown-hum': sound('hum'),
  'warmup-sigh': sound('sigh'),
  'warmup-final-breath': sound('hiss'),
}

/** Each by its id, with the authored words as the last resort. */
export const stepName = (step: {
  readonly id: string
  readonly title: string
}): string => (isWarmupStep(step.id) ? GUIDED_WARMUP.name(step.id) : step.title)

export const stepInstruction = (step: {
  readonly id: string
  readonly instructions: string
}): string =>
  isWarmupStep(step.id) ? GUIDED_WARMUP.instruction(step.id) : step.instructions

/** The cue on a note of the step with this id. */
export function stepCue(
  stepId: string,
  target: { readonly id: string; readonly cue: string },
): string {
  if (!isWarmupStep(stepId)) return target.cue
  const cues = CUES[stepId]
  const cue = typeof cues === 'function' ? cues : cues[target.id]
  return cue?.() ?? target.cue
}
