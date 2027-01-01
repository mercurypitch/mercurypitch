import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { For } from 'solid-js'
import { IconArrowUpDown, IconMic, IconMusic, } from '@/components/exercise-icons'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import { launchDifficulty, launchIntervals, launchTargetNote, } from '@/features/practice-intelligence/launch-override'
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
import { ExerciseFeedback } from '../ExerciseFeedback'
import { ExerciseShell } from '../ExerciseShell'
import { createNoteDemo } from '../stage/note-demo'
import { EXERCISE_INTERVAL_TRAINER, runStoppedEarly } from '../types'
import { useBaseExercise } from '../use-base-exercise'
import { INTERVAL_TRAINER } from './interval-trainer.messages'
import { exampleInterval, intervalRangeLabel, intervalWithArticle, plannedRounds, POOL_INTERVALS, useIntervalTrainerController, } from './use-interval-trainer-controller'

interface IntervalTrainerExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

const IntervalTrainerExercise: Component<IntervalTrainerExerciseProps> = (
  props,
) => {
  const [startNote, setStartNote] = createSignal(
    untrack(() => {
      // A challenge drill can request a starting note for this exercise.
      const requested = launchTargetNote('interval-trainer')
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
      type: 'interval-trainer',
      targetNote: startNote(),
    }),
  })

  /* eslint-disable solid/reactivity */
  const controller = useIntervalTrainerController(base, props.audioEngine)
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

  const demo = createNoteDemo(audioEngine)
  onCleanup(() => demo.stop())

  onMount(() => {
    if (props.autoStart === true && base.state().status === 'idle') {
      void handleStart()
    }
  })

  createEffect(() => {
    const r = base.result()
    if (r && r.type === 'interval-trainer') {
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
  const noteIndex = () => base.state().metrics.noteIndex ?? 0
  const currentMidi = () => base.state().metrics.currentMidi ?? 0
  const roundsCompleted = () => base.state().metrics.roundsCompleted ?? 0
  const totalRounds = () => base.state().metrics.totalRounds ?? 6
  const lastRoundScore = () => base.state().metrics.lastRoundScore ?? 0
  /** After a missed note (phase 3), the pair's name on Merc's line while it
   *  plays again: "That was B3, a Perfect 5th above E3. Listen." */
  const answerLine = (): string => {
    const low = base.state().metrics.answerLow ?? 0
    const high = base.state().metrics.answerHigh ?? 0
    return INTERVAL_TRAINER.answer({
      low: midiToNoteName(low),
      high: midiToNoteName(high),
      interval: intervalWithArticle(high - low),
    })
  }
  /** "Hear it first": one pair from the chosen starting note. */
  const example = () => exampleInterval(noteToMidi(startNote()))
  // The hint promises what setBase will play: the same difficulty and the
  // same intervals, read from the same launch.
  const launchedIntervals = () => launchIntervals(EXERCISE_INTERVAL_TRAINER)
  const promisedRounds = () =>
    plannedRounds(
      launchDifficulty(EXERCISE_INTERVAL_TRAINER),
      launchedIntervals(),
    )
  const promisedIntervals = () =>
    intervalRangeLabel(launchedIntervals() ?? POOL_INTERVALS)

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
      type={EXERCISE_INTERVAL_TRAINER}
      title={EXERCISE_TITLES.title(EXERCISE_INTERVAL_TRAINER)}
      takeTitle="Interval Trainer"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconArrowUpDown size={20} />}
      demo={{
        play: () => demo.play(example()),
        stop: demo.stop,
        line: () => {
          const [low, high] = example()
          return INTERVAL_TRAINER.example({
            low: midiToNoteName(low),
            high: midiToNoteName(high),
            interval: intervalWithArticle(high - low),
          })
        },
      }}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>{INTERVAL_TRAINER.brief}</p>
          <span class="idle-hint">
            {withSlots(
              INTERVAL_TRAINER.facts(promisedRounds(), slots('n', 'intervals')),
              { n: promisedRounds, intervals: promisedIntervals },
            )}
          </span>
        </div>
      }
      idleSettings={
        <NoteDial
          label={DRILL_WORDS.startingNote}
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
        upcomingTargets: () => controller.getUpcomingMidi(),
      }}
      activePhase={
        <div class="mirror-melody-phase">
          <span
            classList={{
              listen: phase() === 1 || phase() === 3,
              sing: phase() === 2,
            }}
          >
            {phase() === 1 ? (
              <>
                <IconMusic size={16} />
                {withSlots(` ${INTERVAL_TRAINER.listen(slots('n'))}`, {
                  n: () => noteIndex() + 1,
                })}
              </>
            ) : phase() === 2 ? (
              <>
                <IconMic size={16} />
                {withSlots(` ${INTERVAL_TRAINER.sing(slots('n'))}`, {
                  n: () => noteIndex() + 1,
                })}
              </>
            ) : phase() === 3 ? (
              <>
                <IconMusic size={16} /> {answerLine()}
              </>
            ) : (
              '...'
            )}
          </span>
          {phase() > 0 && phase() !== 3 && (
            <span class="mirror-melody-current-note">
              {midiToNoteName(currentMidi())}
            </span>
          )}
        </div>
      }
      activeContent={
        <>
          <ExerciseFeedback state={base.state} />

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
          {withSlots(DRILL_WORDS.rounds(slots('average', 'best', 'rounds')), {
            average: () => base.result()?.metrics.avgAccuracy,
            best: () => base.result()?.metrics.bestRound,
            rounds: () => base.result()?.metrics.roundsCompleted,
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

export default IntervalTrainerExercise
