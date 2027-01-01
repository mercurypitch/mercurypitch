// ============================================================
// Drone Intonation: intervals sung and held over a drone
// ============================================================
//
// Lessons 10 and 24's drill (SEASON-2 § 5.2 item 15). The setup chooses the
// drone's note and the tuning a run is scored in: the piano's notes, or
// pure intervals over the drone (drone-tuning.ts), which Lesson 24's
// `harmony-on-a-drone` opens on. Every line a run says names the tuning, and
// so does its result, since a pure third and the piano's are scored on two
// rulers and kept as two records.

import type { Component } from 'solid-js'
import { createEffect, createSignal, For, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { IconDrone, IconMic } from '@/components/exercise-icons'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import { launchDifficulty, launchTargetNote, launchTuning, } from '@/features/practice-intelligence/launch-override'
import type { AudioEngine } from '@/lib/audio-engine'
import { midiToNoteName, noteToMidi } from '@/lib/frequency-to-note'
import { percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { createPersistedSignal } from '@/lib/storage'
import { getDefaultNote, getNoteOptions } from '@/lib/vocal-range'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { vocalRangePreset } from '@/stores/settings-store'
import { DRILL_WORDS } from '../drill-words.messages'
import { EXERCISE_SHELL } from '../exercise-shell.messages'
import { ExerciseShell } from '../ExerciseShell'
import { roundsLine } from '../rounds-line'
import { SetupChoice, SetupChoices } from '../SetupChoice'
import { createNoteDemo } from '../stage/note-demo'
import { EXERCISE_DRONE_INTONATION, runStoppedEarly } from '../types'
import { useBaseExercise } from '../use-base-exercise'
import { DRONE_INTONATION } from './drone-intonation.messages'
import type { DroneTuning } from './drone-tuning'
import { DRONE_TUNING_OPTIONS, droneTargetMidi, isDroneTuning, offsetInWords, tuningInWords, } from './drone-tuning'
import styles from './DroneIntonation.module.css'
import { droneInterval, droneIntervalLabel, droneIntervalNames, droneLaunchIntervals, plannedRounds, useDroneIntonationController, } from './use-drone-intonation-controller'

interface DroneIntonationExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

const TUNING_KEY = 'pitchperfect_drone_intonation_tuning'

/** The tuning a launch (a lesson's slug) asked for, if it is one of the two. */
export function droneLaunchTuning(): DroneTuning | undefined {
  const asked = launchTuning(EXERCISE_DRONE_INTONATION)
  return isDroneTuning(asked) ? asked : undefined
}

const DroneIntonationExercise: Component<DroneIntonationExerciseProps> = (
  props,
) => {
  const [startNote, setStartNote] = createSignal(
    untrack(() => {
      // A challenge drill can request a starting note for this exercise.
      const requested = launchTargetNote('drone-intonation')
      const preset = vocalRangePreset()
      return requested !== undefined &&
        getNoteOptions(preset).includes(requested)
        ? requested
        : getDefaultNote(preset)
    }),
  )

  // The singer's tuning persists. A lesson's launch opens the drill on its
  // own for this visit without changing what was saved; a tap on a chip
  // hands the choice back.
  const [savedTuning, saveTuning] = createPersistedSignal<DroneTuning>(
    TUNING_KEY,
    'piano',
    { validator: isDroneTuning },
  )
  const [tuning, setTuning] = createSignal<DroneTuning>(
    untrack(() => droneLaunchTuning() ?? savedTuning()),
  )
  const pickTuning = (choice: DroneTuning): void => {
    setTuning(choice)
    saveTuning(choice)
  }

  const audioEngine = untrack(() => props.audioEngine)

  const practiceEngine = untrack(() => props.practiceEngine)
  const base = useBaseExercise({
    audioEngine,
    practiceEngine,
    config: () => ({
      type: 'drone-intonation',
      targetNote: startNote(),
    }),
  })

  /* eslint-disable solid/reactivity */
  const controller = useDroneIntonationController(base, props.audioEngine)
  /* eslint-enable solid/reactivity */

  const handleStart = async () => {
    controller.setBase(noteToMidi(startNote()), tuning())
    if (!(await base.start())) return
    await controller.startRounds()
  }

  const handleStop = () => {
    controller.stopRounds()
  }

  onCleanup(() => base.reset())

  // "Hear it first": Merc plays one example before the singer tries. The
  // drone, then one note above it: a launch's first interval, or a fifth,
  // pure in Pure tuning.
  const demo = createNoteDemo(audioEngine)
  const exampleDrone = () => noteToMidi(startNote())
  const exampleSpan = () => droneLaunchIntervals()?.[0] ?? 7
  const exampleTop = () =>
    droneTargetMidi(exampleDrone(), exampleSpan(), tuning())
  const exampleLine = (): string => {
    const notes = {
      drone: midiToNoteName(exampleDrone()),
      note: midiToNoteName(exampleTop()),
    }
    const interval = droneInterval(exampleSpan())
    // no launch asks for the unison, so an example is never one
    if (tuning() === 'pure' && interval !== undefined && interval !== 'unison')
      return DRONE_INTONATION.examplePure(interval, notes)
    return DRONE_INTONATION.example({
      ...notes,
      interval: droneIntervalLabel(exampleSpan()) ?? '',
    })
  }
  onCleanup(() => demo.stop())

  onMount(() => {
    if (props.autoStart === true && base.state().status === 'idle') {
      void handleStart()
    }
  })

  createEffect(() => {
    const r = base.result()
    if (r && r.type === 'drone-intonation') {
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
  const droneMidi = () => base.state().metrics.droneMidi ?? 0
  const intervalSemitones = () => base.state().metrics.intervalSemitones ?? 0
  const targetCents = () => base.state().metrics.targetCents ?? 0
  const roundsCompleted = () => base.state().metrics.roundsCompleted ?? 0
  const totalRounds = () => base.state().metrics.totalRounds ?? 6
  const lastRoundScore = () => base.state().metrics.lastRoundScore ?? 0

  /** What a round asks for: "a Major 3rd", "an Octave", and in Pure
   *  tuning "a pure Major 3rd". */
  const roundAsk = (): string => {
    const interval = droneInterval(intervalSemitones()) ?? 'unison'
    return base.state().metrics.pureTuning === 1
      ? DRONE_INTONATION.toSingPure(interval)
      : DRONE_INTONATION.toSing(interval)
  }
  /** Where a pure target sits from the piano's note under the dot, "14
   *  cents low"; '' for the piano's own note, the unison and the octave. */
  const targetOffset = (): string => offsetInWords(targetCents())
  // The hint promises what setBase will play: the same difficulty and the
  // same intervals, read from the same launch.
  const launchedIntervals = () => droneLaunchIntervals()
  const promisedRounds = () =>
    plannedRounds(
      launchDifficulty(EXERCISE_DRONE_INTONATION),
      launchedIntervals(),
    )

  /** "6 rounds · Piano tuning · Drone: E3", with a launch's own intervals
   *  named where it brought some. */
  const factsLine = (): string =>
    launchedIntervals() === undefined
      ? DRONE_INTONATION.facts(promisedRounds(), slots('n', 'tuning', 'note'))
      : DRONE_INTONATION.factsOn(
          promisedRounds(),
          slots('n', 'intervals', 'tuning', 'note'),
        )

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
      type={EXERCISE_DRONE_INTONATION}
      title={EXERCISE_TITLES.title(EXERCISE_DRONE_INTONATION)}
      takeTitle="Drone Intonation"
      record={() => (tuning() === 'pure' ? 'pure' : '')}
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconDrone size={20} />}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>
            {`${DRONE_INTONATION.brief} `}
            {DRONE_INTONATION.target(tuning())}
          </p>
          <span class="idle-hint">
            {withSlots(factsLine(), {
              n: promisedRounds,
              intervals: () => droneIntervalNames(launchedIntervals() ?? []),
              tuning: () => tuningInWords(tuning()),
              note: startNote,
            })}
          </span>
        </div>
      }
      demo={{
        play: () =>
          demo.play([exampleDrone(), exampleTop()], {
            noteMs: 1100,
          }),
        stop: demo.stop,
        line: exampleLine,
      }}
      idleSettings={
        <>
          <NoteDial
            label={DRONE_INTONATION.droneNote}
            notes={getNoteOptions(vocalRangePreset())}
            selected={startNote()}
            onChange={setStartNote}
          />
          <SetupChoices>
            <SetupChoice
              label={DRONE_INTONATION.tuningLabel}
              options={DRONE_TUNING_OPTIONS}
              value={tuning()}
              onChange={pickTuning}
            />
          </SetupChoices>
        </>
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
          <span classList={{ sing: phase() === 2 }}>
            <IconMic size={16} />
            {withSlots(` ${DRONE_INTONATION.sing(slots('interval', 'note'))}`, {
              interval: () => <>{roundAsk()}</>,
              note: () => <>{midiToNoteName(droneMidi())}</>,
            })}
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
                <Show when={targetOffset()}>
                  {(offset) => <span class={styles.offset}>{offset()}</span>}
                </Show>
              </div>
            )}
          </div>

          {roundsCompleted() > 0 && lastRoundScore() > 0 && (
            <div class="mirror-melody-note-feedback">
              {withSlots(DRILL_WORDS.lastRound(slots('score')), {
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
      resultSummary={
        <>
          <Show when={base.result()}>
            {(r) => (
              <>
                {tuningInWords(r().metrics.pureTuning === 1 ? 'pure' : 'piano')}
                <br />
              </>
            )}
          </Show>
          {roundsLine(base.result)}
        </>
      }
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
    />
  )
}

export default DroneIntonationExercise
