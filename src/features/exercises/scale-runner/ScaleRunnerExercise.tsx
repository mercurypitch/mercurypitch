import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { For } from 'solid-js'
import { IconArrowUpDown, IconMic, IconMusic, } from '@/components/exercise-icons'
import { GUITAR_MODES } from '@/components/guitar/guitar-modes.messages'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import { launchTargetNote } from '@/features/practice-intelligence/launch-override'
import type { AudioEngine } from '@/lib/audio-engine'
import { midiToNoteName, noteToMidi } from '@/lib/frequency-to-note'
import { percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { fitScaleBaseNote, getDefaultNote, getNoteOptions, } from '@/lib/vocal-range'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { vocalRangePreset } from '@/stores/settings-store'
import { DRILL_WORDS } from '../drill-words.messages'
import { EXERCISE_SHELL } from '../exercise-shell.messages'
import { ExerciseShell } from '../ExerciseShell'
import { createNoteDemo } from '../stage/note-demo'
import { EXERCISE_SCALE_RUNNER, runStoppedEarly } from '../types'
import { useBaseExercise } from '../use-base-exercise'
import { SCALE_RUNNER } from './scale-runner.messages'
import type { ScaleRunDirection, ScaleRunnerScale } from './scale-runner-scales'
import { SCALE_RUNNER_SCALES, scaleRunnerLaunchScale, scaleRunnerScaleLabel, scaleRunNotes, } from './scale-runner-scales'
import { useScaleRunnerController } from './use-scale-runner-controller'

interface ScaleRunnerExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

const ScaleRunnerExercise: Component<ScaleRunnerExerciseProps> = (props) => {
  const [startNote, setStartNote] = createSignal(
    untrack(() => {
      // A weak-pitch range drill can request a specific starting note.
      const requested = launchTargetNote(EXERCISE_SCALE_RUNNER)
      const preset = vocalRangePreset()
      // Folded so the run's top note fits the singer as well as its base
      // (see fitScaleBaseNote). Only the launch path folds — a note picked
      // on the dial afterwards is the singer's own choice.
      return fitScaleBaseNote(
        requested !== undefined && getNoteOptions(preset).includes(requested)
          ? requested
          : getDefaultNote(preset),
        preset,
      )
    }),
  )
  // A lesson's slug can ask for its own scale; the picker stays free after.
  const [scaleType, setScaleType] = createSignal<ScaleRunnerScale>(
    untrack(() => scaleRunnerLaunchScale() ?? 'major'),
  )
  const [direction, setDirection] = createSignal<ScaleRunDirection>('up')
  const audioEngine = untrack(() => props.audioEngine)

  const practiceEngine = untrack(() => props.practiceEngine)
  const base = useBaseExercise({
    audioEngine,
    practiceEngine,
    config: () => ({ type: 'scale-runner', targetNote: startNote() }),
  })

  /* eslint-disable solid/reactivity */
  const controller = useScaleRunnerController(base, props.audioEngine)
  /* eslint-enable solid/reactivity */

  const handleStart = async () => {
    controller.setScale(noteToMidi(startNote()), scaleType(), direction())
    if (!(await base.start())) return
    controller.startScale()
  }

  const handleStop = () => {
    controller.stopScale()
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
    if (r && r.type === 'scale-runner') {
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

  // The run the setup screen is about to start, counted from the choices
  // themselves: the metrics hold a length only once a run has begun.
  const idleNoteCount = () =>
    scaleRunNotes(noteToMidi(startNote()), scaleType(), direction()).length

  const phase = () => base.state().metrics.phase ?? 0
  const currentMidi = () => base.state().metrics.currentMidi ?? 0
  const noteIndex = () => base.state().metrics.noteIndex ?? 0
  const scaleLength = () => base.state().metrics.scaleLength ?? 0
  const notesCompleted = () => base.state().metrics.notesCompleted ?? 0
  const lastNoteScore = () => base.state().metrics.lastNoteScore ?? 0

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
      type={EXERCISE_SCALE_RUNNER}
      title={EXERCISE_TITLES.title(EXERCISE_SCALE_RUNNER)}
      takeTitle="Scale Runner"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconArrowUpDown size={20} />}
      demo={{
        play: () =>
          demo.play(
            scaleRunNotes(noteToMidi(startNote()), scaleType(), direction()),
            { noteMs: 420, gapMs: 60 },
          ),
        stop: demo.stop,
        line: () =>
          SCALE_RUNNER.example(direction(), {
            scale: SCALE_RUNNER.theScale(scaleType()),
            note: startNote(),
          }),
      }}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>{SCALE_RUNNER.brief}</p>
          <span class="idle-hint">
            {withSlots(
              SCALE_RUNNER.facts(idleNoteCount(), slots('n', 'scale', 'way')),
              {
                n: idleNoteCount,
                scale: () => scaleRunnerScaleLabel(scaleType()),
                way: () => DRILL_WORDS.wayFact(direction()),
              },
            )}
          </span>
        </div>
      }
      idleSettings={
        <>
          <NoteDial
            label={DRILL_WORDS.startingNote}
            notes={getNoteOptions(vocalRangePreset())}
            selected={startNote()}
            onChange={setStartNote}
          />
          <label class="exercise-target-selector">
            <span>{GUITAR_MODES.scale}</span>
            <select
              value={scaleType()}
              onChange={(e) =>
                setScaleType(e.currentTarget.value as ScaleRunnerScale)
              }
            >
              <For each={SCALE_RUNNER_SCALES}>
                {(s) => <option value={s.value}>{s.label}</option>}
              </For>
            </select>
          </label>
          <label class="exercise-target-selector">
            <span>{DRILL_WORDS.direction}</span>
            <select
              value={direction()}
              onChange={(e) =>
                setDirection(e.currentTarget.value as ScaleRunDirection)
              }
            >
              <option value="up">{DRILL_WORDS.way('up')}</option>
              <option value="down">{DRILL_WORDS.way('down')}</option>
            </select>
          </label>
        </>
      }
      onStart={() => void handleStart()}
      stopLabel={EXERCISE_SHELL.stop}
      onStop={handleStop}
      tracker={{
        pitchHistory: base.pitchHistory,
        targetNoteMidi: () => base.state().metrics.currentMidi || undefined,
        upcomingTargets: () => controller.getUpcomingMidi(),
      }}
      activePhase={
        <div class="mirror-melody-phase">
          <span classList={{ listen: phase() === 1, sing: phase() === 2 }}>
            {phase() === 1 ? (
              <>
                <IconMusic size={16} /> {DRILL_WORDS.listen}
              </>
            ) : phase() === 2 ? (
              <>
                <IconMic size={16} /> {DRILL_WORDS.singBack}
              </>
            ) : (
              '...'
            )}
          </span>
          {phase() === 2 && (
            <span class="mirror-melody-current-note">
              {midiToNoteName(currentMidi())}
            </span>
          )}
        </div>
      }
      activeContent={
        <>
          <div class="mirror-melody-progress">
            <For each={Array.from({ length: scaleLength() })}>
              {(_, i) => (
                <div
                  class="mirror-melody-dot-progress"
                  classList={{
                    active: i() === noteIndex(),
                    done: i() < noteIndex(),
                  }}
                  style={
                    i() < noteIndex()
                      ? {
                          background: `hsl(${Math.max(0, lastNoteScore() * 1.2)}, 70%, 50%)`,
                          'border-color': `hsl(${Math.max(0, lastNoteScore() * 1.2)}, 70%, 50%)`,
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

          {notesCompleted() > 0 && lastNoteScore() > 0 && (
            <div class="mirror-melody-note-feedback">
              {withSlots(DRILL_WORDS.lastNote(slots('score')), {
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
          {withSlots(DRILL_WORDS.notes(slots('average', 'best', 'notes')), {
            average: () => base.result()?.metrics.avgAccuracy,
            best: () => base.result()?.metrics.bestNote,
            notes: () => base.result()?.metrics.notesCompleted,
          })}
        </>
      }
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
    />
  )
}

export default ScaleRunnerExercise
