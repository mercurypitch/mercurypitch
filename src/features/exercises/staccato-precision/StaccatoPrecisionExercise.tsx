import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { For } from 'solid-js'
import { IconMic, IconMusic, IconZap } from '@/components/exercise-icons'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import { launchDifficulty, launchTargetNote, } from '@/features/practice-intelligence/launch-override'
import type { AudioEngine } from '@/lib/audio-engine'
import { midiToNoteName, noteToMidi } from '@/lib/frequency-to-note'
import { percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { getDefaultNote, getNoteOptions } from '@/lib/vocal-range'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { vocalRangePreset } from '@/stores/settings-store'
import { DRILL_WORDS } from '../drill-words.messages'
import { EXERCISE_SHELL } from '../exercise-shell.messages'
import { ExerciseShell } from '../ExerciseShell'
import { roundsLine } from '../rounds-line'
import { createNoteDemo } from '../stage/note-demo'
import { TONE_WORDS } from '../tone-words.messages'
import { EXERCISE_STACCATO, runStoppedEarly } from '../types'
import { useBaseExercise } from '../use-base-exercise'
import { STACCATO_PRECISION } from './staccato-precision.messages'
import { plannedRounds, useStaccatoPrecisionController, } from './use-staccato-precision-controller'

/**
 * "Hear it first" plays three short notes, a chord's root, third and fifth:
 * one would be over before its line could be read, and a run is a row of
 * them.
 */
const EXAMPLE_STEPS = [0, 4, 7] as const

interface StaccatoPrecisionExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

const StaccatoPrecisionExercise: Component<StaccatoPrecisionExerciseProps> = (
  props,
) => {
  const [startNote, setStartNote] = createSignal(
    untrack(() => {
      // A challenge drill can request a starting note for this exercise.
      const requested = launchTargetNote('staccato-precision')
      const preset = vocalRangePreset()
      return requested !== undefined &&
        getNoteOptions(preset).includes(requested)
        ? requested
        : getDefaultNote(preset)
    }),
  )
  const audioEngine = untrack(() => props.audioEngine)

  const practiceEngine = untrack(() => props.practiceEngine)
  const base = useBaseExercise({
    audioEngine,
    practiceEngine,
    config: () => ({
      type: 'staccato-precision',
      targetNote: startNote(),
    }),
  })

  /* eslint-disable solid/reactivity */
  const controller = useStaccatoPrecisionController(base, props.audioEngine)
  /* eslint-enable solid/reactivity */

  const handleStart = async () => {
    controller.setBase(noteToMidi(startNote()))
    if (!(await base.start())) return
    controller.startRounds()
  }

  const handleStop = () => {
    controller.stopRounds()
  }

  onCleanup(() => base.reset())

  // "Hear it first": Merc plays one example before the singer tries.
  const demo = createNoteDemo(audioEngine)
  onCleanup(() => demo.stop())

  onMount(() => {
    if (props.autoStart === true && base.state().status === 'idle') {
      void handleStart()
    }
  })

  createEffect(() => {
    const r = base.result()
    if (r && r.type === 'staccato-precision') {
      untrack(() => {
        recordExerciseResult({
          type: r.type,
          score: r.score,
          metrics: r.metrics,
          completedAt: r.completedAt,
        })
        updateDifficultyFromEma(r.type)
      })
    }
  })

  const phase = () => base.state().metrics.phase ?? 0
  const currentMidi = () => base.state().metrics.currentMidi ?? 0
  const roundsCompleted = () => base.state().metrics.roundsCompleted ?? 0
  const totalRounds = () => base.state().metrics.totalRounds ?? 8
  const lastRoundScore = () => base.state().metrics.lastRoundScore ?? 0

  const pitch = () => base.currentPitch()
  const currentCents = () => {
    const p = pitch()
    if (!p || p.freq <= 0 || currentMidi() === 0) return 0
    const midi = 12 * Math.log2(p.freq / 440) + 69
    return (midi - currentMidi()) * 100
  }

  const posY = () => 50 - (currentCents() / 100) * 50

  return (
    <ExerciseShell
      type={EXERCISE_STACCATO}
      title={EXERCISE_TITLES.title(EXERCISE_STACCATO)}
      takeTitle="Staccato Precision"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconZap size={20} />}
      demo={{
        play: () =>
          demo.play(
            EXAMPLE_STEPS.map((step) => noteToMidi(startNote()) + step),
            { noteMs: 200, gapMs: 450 },
          ),
        stop: demo.stop,
        line: () => STACCATO_PRECISION.example({ note: startNote() }),
      }}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>{STACCATO_PRECISION.brief}</p>
          <span class="idle-hint">
            {STACCATO_PRECISION.facts(
              plannedRounds(launchDifficulty(EXERCISE_STACCATO)),
            )}
          </span>
        </div>
      }
      idleSettings={
        <NoteDial
          label={TONE_WORDS.centerNote}
          notes={getNoteOptions(vocalRangePreset())}
          selected={startNote()}
          onChange={setStartNote}
        />
      }
      onStart={() => void handleStart()}
      stopLabel={EXERCISE_SHELL.stop}
      onStop={handleStop}
      tracker={{
        pitchHistory: base.pitchHistory,
        targetNoteMidi: () => base.state().metrics.currentMidi || undefined,
      }}
      activePhase={
        <div class="mirror-melody-phase">
          <span classList={{ listen: phase() === 1, sing: phase() === 2 }}>
            {phase() === 1 ? (
              <>
                <IconMusic size={16} />
                {` ${STACCATO_PRECISION.listen}`}
              </>
            ) : (
              <>
                <IconMic size={16} />
                {withSlots(` ${STACCATO_PRECISION.sing(slots('note'))}`, {
                  note: () => <>{midiToNoteName(currentMidi())}</>,
                })}
              </>
            )}
          </span>
        </div>
      }
      activeContent={
        <>
          <div class="mirror-melody-progress">
            <For each={Array.from({ length: totalRounds() })}>
              {(_, i) => (
                <div
                  class="mirror-melody-dot-progress"
                  classList={{
                    active: i() === roundsCompleted(),
                    done: i() < roundsCompleted(),
                  }}
                  style={
                    i() < roundsCompleted()
                      ? {
                          background: `hsl(${Math.max(0, lastRoundScore() * 1.2)}, 70%, 50%)`,
                          'border-color': `hsl(${Math.max(0, lastRoundScore() * 1.2)}, 70%, 50%)`,
                        }
                      : undefined
                  }
                />
              )}
            </For>
          </div>

          <div class="mirror-melody-viz exercise-tall-viz">
            <div class="mirror-melody-target-line" />
            <div
              class="mirror-melody-dot"
              classList={{
                'mirror-melody-dot-close': Math.abs(currentCents()) <= 25,
                'mirror-melody-dot-far':
                  Math.abs(currentCents()) > 25 && (pitch()?.freq ?? 0) > 0,
              }}
              style={`top:${Math.max(2, Math.min(98, posY()))}%`}
            />
            {phase() === 2 && (
              <div class="mirror-melody-target-label">
                {midiToNoteName(currentMidi())}
              </div>
            )}
          </div>

          {roundsCompleted() > 0 && lastRoundScore() > 0 && (
            <div class="mirror-melody-note-feedback">
              {withSlots(DRILL_WORDS.lastNote(slots('score')), {
                score: () => (
                  <span>
                    {lastRoundScore()}
                    {percentSign()}
                  </span>
                ),
              })}
            </div>
          )}
        </>
      }
      resultSummary={roundsLine(base.result)}
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
    />
  )
}

export default StaccatoPrecisionExercise
