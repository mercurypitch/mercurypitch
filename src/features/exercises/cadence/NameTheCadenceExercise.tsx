// ============================================================
// Name the Cadence: hear a phrase end, and name how it ends
// ============================================================
//
// Lesson 28's drill (SEASON-2 § 5.2 item 19): the key's own chord, then
// two chords, and four names to choose from. It runs on the shell every
// drill runs on, and like Read the Note it opens no microphone: the singer
// listens, and taps.
//
// Merc asks, and after a miss he names the cadence, says its two chords and
// what they do, and the cadence plays once more under its name.

import type { Component } from 'solid-js'
import { createEffect, createSignal, For, onCleanup, onMount, Show, untrack, useContext, } from 'solid-js'
import { IconCadence } from '@/components/exercise-icons'
import { EngineContext } from '@/contexts/EngineContext'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import { launchDifficulty } from '@/features/practice-intelligence/launch-override'
import type { AudioEngine } from '@/lib/audio-engine'
import { midiToFrequency } from '@/lib/frequency-to-note'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { soundMayStand } from '@/lib/sound-start'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { EXERCISE_SHELL } from '../exercise-shell.messages'
import { ExerciseShell } from '../ExerciseShell'
import { EXERCISE_CADENCE, runStoppedEarly } from '../types'
import { createCadenceDemo, EXAMPLE_CADENCE, exampleLine } from './cadence-demo'
import { CADENCE_ROUNDS, chordsOf, typesFor, typesLabel, } from './cadence-rounds'
import { CadenceChords } from './CadenceChords'
import { NAME_THE_CADENCE } from './name-the-cadence.messages'
import styles from './NameTheCadence.module.css'
import { useCadenceController } from './use-cadence-controller'

interface NameTheCadenceExerciseProps {
  audioEngine: AudioEngine
  onBack: () => void
  autoStart?: boolean
}

const NameTheCadenceExercise: Component<NameTheCadenceExerciseProps> = (
  props,
) => {
  const audioEngine = untrack(() => props.audioEngine)
  const quiz = useCadenceController({
    playChord: (midis, ms) => {
      audioEngine.playChord(midis.map(midiToFrequency), ms).catch(() => {
        // A chord that cannot sound ends nothing: the round can be heard again.
      })
    },
    stopSound: () => audioEngine.stopTone(),
  })

  const level = () => launchDifficulty(EXERCISE_CADENCE)
  const types = () => typesFor(level())

  // useContext (not useEngines) so the drill still renders without an
  // EngineProvider, as in its tests.
  const practiceEngine = useContext(EngineContext)?.practiceEngine
  /** How many starts were asked for or given up: only the last one begins. */
  let starts = 0

  // A run strikes a chord as it begins. On an iPhone's browser the sound is
  // started first, so that it is heard, and a sound past help, which the
  // engine has said, begins nothing. Anywhere else this is all inside the tap.
  const handleStart = async (): Promise<void> => {
    starts += 1
    const start = starts
    const difficulty = level()
    if (soundMayStand() && practiceEngine !== undefined) {
      const runs = await practiceEngine.startSound()
      if (!runs || start !== starts) return
    }
    quiz.start({ difficulty })
  }

  const reset = (): void => {
    starts += 1
    quiz.reset()
  }

  onCleanup(reset)

  // "Hear it first": Merc plays one cadence and names it before a run. The
  // setup screen shows that cadence as a round's figure: each tile lights as
  // its chord sounds, and once the ending has been heard its two chords say
  // what they are.
  const [exampleSounding, setExampleSounding] = createSignal(-1)
  const [exampleHeard, setExampleHeard] = createSignal(false)
  const demo = createCadenceDemo({
    playChord: (midis, ms) => {
      audioEngine.playChord(midis.map(midiToFrequency), ms).catch(() => {
        // A chord that cannot sound ends nothing: the example runs on.
      })
    },
    stopSound: () => audioEngine.stopTone(),
    onSounding: (index, last) => {
      setExampleSounding(index)
      if (last) setExampleHeard(true)
    },
  })
  onCleanup(() => demo.stop())

  onMount(() => {
    if (props.autoStart === true && quiz.status() === 'idle') {
      void handleStart()
    }
  })

  createEffect(() => {
    const r = quiz.result()
    if (r === null) return
    untrack(() => {
      recordExerciseResult({
        type: r.type,
        score: r.score,
        metrics: r.metrics,
        completedAt: r.completedAt,
      })
      updateDifficultyFromEma(r.type)
    })
  })

  const tone = () => {
    const shown = quiz.feedback()
    return shown === null ? 'ask' : shown.right ? 'right' : 'wrong'
  }

  /** What Merc says: listen, the question, or the cadence and what it does. */
  const say = (): string => {
    const round = quiz.round()
    if (round === null) return ''
    const shown = quiz.feedback()
    if (shown === null) {
      return quiz.heard() ? NAME_THE_CADENCE.question : NAME_THE_CADENCE.listen
    }
    const told = { chords: chordsOf(round) }
    return shown.right
      ? NAME_THE_CADENCE.right(round.type, told)
      : NAME_THE_CADENCE.missed(round.type, told)
  }

  const metrics = () => quiz.result()?.metrics

  return (
    <ExerciseShell
      type={EXERCISE_CADENCE}
      title={EXERCISE_TITLES.title(EXERCISE_CADENCE)}
      takeTitle="Name the Cadence"
      status={quiz.status}
      currentScore={quiz.score}
      resultScore={() => quiz.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(quiz.result()?.metrics)}
      micless
      onBack={() => props.onBack()}
      icon={<IconCadence size={20} />}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>{NAME_THE_CADENCE.brief}</p>
          <span class="idle-hint">
            {withSlots(
              NAME_THE_CADENCE.facts(CADENCE_ROUNDS, slots('n', 'names')),
              { n: () => CADENCE_ROUNDS, names: () => typesLabel(types()) },
            )}
          </span>
        </div>
      }
      demo={{
        play: () => demo.play(),
        stop: demo.stop,
        line: () => exampleLine(),
      }}
      idleSettings={
        <div class={styles.preview}>
          <CadenceChords
            round={EXAMPLE_CADENCE}
            sounding={exampleSounding()}
            revealed={exampleHeard()}
            testId="cadence-preview"
          />
          <p class={styles.previewNote}>
            {exampleHeard()
              ? NAME_THE_CADENCE.exampleHeard({
                  chords: chordsOf(EXAMPLE_CADENCE),
                })
              : NAME_THE_CADENCE.round}
          </p>
        </div>
      }
      onStart={() => void handleStart()}
      stopLabel={EXERCISE_SHELL.stop}
      onStop={() => quiz.stop()}
      activePhase={
        <div
          class={styles.say}
          classList={{
            [styles.sayRight]: tone() === 'right',
            [styles.sayWrong]: tone() === 'wrong',
          }}
          role="status"
          aria-live="polite"
        >
          {say()}
        </div>
      }
      activeContent={
        <Show when={quiz.round()}>
          {(round) => (
            <div class={styles.run}>
              <div class="mirror-melody-progress">
                <For each={quiz.rounds()}>
                  {(_, i) => (
                    <div
                      class="mirror-melody-dot-progress"
                      classList={{
                        active: i() === quiz.index(),
                        done: i() < quiz.marks().length,
                        [styles.dotRight]: quiz.marks()[i()] === true,
                        [styles.dotWrong]: quiz.marks()[i()] === false,
                      }}
                    />
                  )}
                </For>
              </div>

              {/* The figure: the three chords of the round, each lit while
                  it sounds. The key's own chord is named; the ending's two
                  keep their names until the answer is on show. */}
              <CadenceChords
                round={round()}
                sounding={quiz.sounding()}
                revealed={quiz.feedback() !== null}
                tone={tone()}
                testId="cadence-chords"
              />

              <div
                class={styles.answers}
                role="group"
                aria-label={NAME_THE_CADENCE.answers}
                // Space on an answer gives the answer; it does not stop
                // the run, as the shell's Space would.
                data-exercise-native-space="true"
              >
                <For each={types()}>
                  {(type) => (
                    <button
                      type="button"
                      class={styles.answer}
                      classList={{
                        [styles.answerRight]:
                          quiz.feedback() !== null && round().type === type,
                        [styles.answerWrong]:
                          quiz.feedback()?.right === false &&
                          quiz.feedback()?.chosen === type,
                      }}
                      aria-disabled={!quiz.heard()}
                      data-cadence={type}
                      onClick={() => quiz.answer(type)}
                    >
                      {NAME_THE_CADENCE.name(type)}
                    </button>
                  )}
                </For>
              </div>
              <button
                type="button"
                class={styles.again}
                data-exercise-native-space="true"
                disabled={quiz.feedback() !== null}
                onClick={() => quiz.replay()}
              >
                {NAME_THE_CADENCE.again}
              </button>
            </div>
          )}
        </Show>
      }
      resultSummary={
        <>
          {withSlots(NAME_THE_CADENCE.summary(slots('right', 'all')), {
            right: () => metrics()?.correct ?? 0,
            all: () => metrics()?.answered ?? 0,
          })}
        </>
      }
      onTryAgain={() => {
        reset()
        void handleStart()
      }}
    />
  )
}

export default NameTheCadenceExercise
