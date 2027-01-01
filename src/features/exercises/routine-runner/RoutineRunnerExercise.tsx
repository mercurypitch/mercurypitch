import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { For } from 'solid-js'
import { IconList, IconMic, IconMusic } from '@/components/exercise-icons'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import type { AudioEngine } from '@/lib/audio-engine'
import { midiToNoteName, noteToMidi } from '@/lib/frequency-to-note'
import { percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { getDefaultNote, getNoteOptions } from '@/lib/vocal-range'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { vocalRangePreset } from '@/stores/settings-store'
import { EXERCISE_SHELL } from '../exercise-shell.messages'
import { ExerciseShell } from '../ExerciseShell'
import { EXERCISE_ROUTINE_RUNNER, runStoppedEarly } from '../types'
import { useBaseExercise } from '../use-base-exercise'
import { ROUTINE_RUNNER } from './routine-runner.messages'
import { useRoutineRunnerController } from './use-routine-runner-controller'

interface RoutineRunnerExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

const RoutineRunnerExercise: Component<RoutineRunnerExerciseProps> = (
  props,
) => {
  const [startNote, setStartNote] = createSignal(
    getDefaultNote(vocalRangePreset()),
  )
  const audioEngine = untrack(() => props.audioEngine)

  const practiceEngine = untrack(() => props.practiceEngine)
  const base = useBaseExercise({
    audioEngine,
    practiceEngine,
    config: () => ({ type: 'routine-runner', targetNote: startNote() }),
  })

  /* eslint-disable solid/reactivity */
  const controller = useRoutineRunnerController(base, props.audioEngine)
  /* eslint-enable solid/reactivity */

  const handleStart = async () => {
    controller.setBase(noteToMidi(startNote()))
    if (!(await base.start())) return
    controller.startRoutine()
  }

  const handleStop = () => {
    controller.stopRoutine()
  }

  onCleanup(() => base.reset())

  onMount(() => {
    if (props.autoStart === true && base.state().status === 'idle') {
      void handleStart()
    }
  })

  createEffect(() => {
    const r = base.result()
    if (r && r.type === 'routine-runner') {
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
  const phaseIndex = () => base.state().metrics.phaseIndex ?? 0
  const totalPhases = () => base.state().metrics.totalPhases ?? 5
  const noteIndex = () => base.state().metrics.noteIndex ?? 0
  const phaseLength = () => base.state().metrics.phaseLength ?? 0
  const totalNotesCompleted = () =>
    base.state().metrics.totalNotesCompleted ?? 0
  const lastNoteScore = () => base.state().metrics.lastNoteScore ?? 0

  const phaseName = () =>
    ROUTINE_RUNNER.phase(controller.PHASES[phaseIndex()].id)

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
      type={EXERCISE_ROUTINE_RUNNER}
      title={EXERCISE_TITLES.title(EXERCISE_ROUTINE_RUNNER)}
      takeTitle="Routine Runner"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconList size={20} />}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>{ROUTINE_RUNNER.brief}</p>
          <span class="idle-hint">
            {withSlots(
              ROUTINE_RUNNER.plan(controller.PHASES.length, slots('phases')),
              {
                phases: () =>
                  controller.PHASES.map(({ id }) =>
                    ROUTINE_RUNNER.phase(id),
                  ).join(' → '),
              },
            )}
          </span>
        </div>
      }
      idleSettings={
        <NoteDial
          label={ROUTINE_RUNNER.key}
          notes={getNoteOptions(vocalRangePreset())}
          selected={startNote()}
          onChange={setStartNote}
        />
      }
      onStart={() => void handleStart()}
      startLabel={ROUTINE_RUNNER.start}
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
                <IconMusic size={16} />{' '}
                {withSlots(ROUTINE_RUNNER.listen(slots('phase')), {
                  phase: phaseName,
                })}
              </>
            ) : (
              <>
                <IconMic size={16} />{' '}
                {withSlots(ROUTINE_RUNNER.sing(slots('phase', 'note')), {
                  phase: phaseName,
                  note: () => midiToNoteName(currentMidi()),
                })}
              </>
            )}
          </span>
          <span class="exercise-phase-counter">
            {withSlots(
              ROUTINE_RUNNER.noteOf(phaseLength(), slots('place', 'n')),
              { place: () => noteIndex() + 1, n: phaseLength },
            )}
          </span>
        </div>
      }
      activeContent={
        <>
          <div class="mirror-melody-progress">
            <For each={Array.from({ length: totalPhases() })}>
              {(_, i) => (
                <div
                  class="mirror-melody-dot-progress"
                  classList={{
                    active: i() === phaseIndex(),
                    done: i() < phaseIndex(),
                  }}
                  style={
                    i() < phaseIndex()
                      ? {
                          background: 'hsl(140, 70%, 50%)',
                          'border-color': 'hsl(140, 70%, 50%)',
                        }
                      : i() === phaseIndex()
                        ? { transform: 'scale(1.3)' }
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

          {totalNotesCompleted() > 0 && lastNoteScore() > 0 && (
            <div class="mirror-melody-note-feedback">
              {withSlots(ROUTINE_RUNNER.lastNote(slots('score')), {
                score: () => (
                  <span>
                    {lastNoteScore()}
                    {percentSign()}
                  </span>
                ),
              })}
            </div>
          )}
        </>
      }
      resultSummary={
        <>
          {withSlots(
            ROUTINE_RUNNER.summary(slots('average', 'best', 'notes')),
            {
              average: () => base.result()?.metrics.avgAccuracy,
              best: () => base.result()?.metrics.bestNote,
              notes: () => base.result()?.metrics.totalNotes,
            },
          )}
        </>
      }
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
      onChangeTarget={() => base.reset()}
    />
  )
}

export default RoutineRunnerExercise
