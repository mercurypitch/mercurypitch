// ============================================================
// The words of a warm-up step, by its id
// ============================================================
//
// A step is an authored exercise with words of its own, and the screen says
// them in the page's language. So the two are held to each other here: who
// rewrites a step in warmup-exercises.ts rewrites its message too.

import { describe, expect, it } from 'vitest'
import { withLocale } from '@/lib/i18n/testing'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { buildWarmupSteps, WARMUP_EXERCISES } from './warmup-exercises'
import { stepCue, stepInstruction, stepName } from './warmup-words'

type Step = (typeof WARMUP_EXERCISES)[number]

const STEPS = WARMUP_EXERCISES.map((step) => [step.id, step] as const)

/** All that the screen says of a step. */
const saidOf = (step: Step): string[] => [
  stepName(step),
  stepInstruction(step),
  ...step.targets.map((target) => stepCue(step.id, target)),
]

describe('the words of a warm-up step', () => {
  it.each(STEPS)('says in English what %s says itself', (_id, step) => {
    expect(saidOf(step)).toEqual([
      step.title,
      step.instructions,
      ...step.targets.map((target) => target.cue),
    ])
  })

  it.each(STEPS)('says all of %s in the language of the page', (_id, step) => {
    const said = withLocale('en-XA', () => saidOf(step))
    expect(said.filter((words) => holdsPlain(words))).toEqual([])
  })

  it('says a step that was built before the language changed in the new one', () => {
    const steps = buildWarmupSteps('cooldown')
    const said = () => steps.flatMap((step) => [step.name, step.instruction])

    expect(said()).toContain('Soft hum down')
    expect(
      withLocale('en-XA', said).filter((words) => holdsPlain(words)),
    ).toEqual([])
  })

  it('says a step that has no messages in its own words', () => {
    const yawn = {
      id: 'warmup-yawn',
      title: 'Yawn',
      instructions: 'Yawn wide.',
    }
    withLocale('en-XA', () => {
      expect(stepName(yawn)).toBe('Yawn')
      expect(stepInstruction(yawn)).toBe('Yawn wide.')
      // A part named as one of the breath's is, in a step that is not it.
      expect(stepCue(yawn.id, { id: 'hold', cue: 'Aah' })).toBe('Aah')
    })
  })

  it('says a part that was added to the breath in its own words', () => {
    const rest = { id: 'rest', cue: 'Rest' }
    expect(
      withLocale('en-XA', () => stepCue('warmup-breath-cycle', rest)),
    ).toBe('Rest')
  })
})
