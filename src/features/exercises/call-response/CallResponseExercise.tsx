import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { For } from 'solid-js'
import { IconMic, IconMusic, IconReply } from '@/components/exercise-icons'
import { GUITAR_MODES } from '@/components/guitar/guitar-modes.messages'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import { launchDifficulty, launchTargetNote, launchTargetNotes, } from '@/features/practice-intelligence/launch-override'
import type { AudioEngine } from '@/lib/audio-engine'
import { midiToNoteName, noteToMidi } from '@/lib/frequency-to-note'
import { percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { getComfortableMidiRange, getDefaultNote, getNoteOptions, } from '@/lib/vocal-range'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { vocalRangePreset } from '@/stores/settings-store'
import { DRILL_WORDS } from '../drill-words.messages'
import { EXERCISE_SHELL } from '../exercise-shell.messages'
import { ExerciseShell } from '../ExerciseShell'
import { createNoteDemo } from '../stage/note-demo'
import { EXERCISE_CALL_RESPONSE, runStoppedEarly } from '../types'
import { useBaseExercise } from '../use-base-exercise'
import { CALL_RESPONSE } from './call-response.messages'
import { plannedRounds, useCallResponseController, } from './use-call-response-controller'

/** "Hear it first" plays three notes up from the key note: do, re, mi. */
const EXAMPLE_PHRASE = [0, 2, 4] as const

interface CallResponseExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

const CallResponseExercise: Component<CallResponseExerciseProps> = (props) => {
  const [startNote, setStartNote] = createSignal(
    untrack(() => {
      // A challenge drill can request a starting note for this exercise.
      const requested = launchTargetNote('call-response')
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
    config: () => ({ type: 'call-response', targetNote: startNote() }),
  })

  /* eslint-disable solid/reactivity */
  const controller = useCallResponseController(base, props.audioEngine)
  /* eslint-enable solid/reactivity */

  const handleStart = async () => {
    // A routine or deep link that armed a full phrase means "sing THIS";
    // notes are already fitted to the range at the launch choke point
    // (App's pendingDrill effect), so they pass through unchanged here.
    const authored = launchTargetNotes(EXERCISE_CALL_RESPONSE)
    controller.setBase(
      noteToMidi(startNote()),
      getComfortableMidiRange(vocalRangePreset()),
      authored !== undefined ? authored.map(noteToMidi) : undefined,
    )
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
    if (r && r.type === 'call-response') {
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
  // The hint promises the rounds that setBase will deal.
  const promisedRounds = () =>
    plannedRounds(launchDifficulty(EXERCISE_CALL_RESPONSE))
  const totalRounds = () => base.state().metrics.totalRounds ?? promisedRounds()
  const lastRoundScore = () => base.state().metrics.lastRoundScore ?? 0
  const phraseLength = () => base.state().metrics.phraseLength ?? 0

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
      type={EXERCISE_CALL_RESPONSE}
      title={EXERCISE_TITLES.title(EXERCISE_CALL_RESPONSE)}
      takeTitle="Call & Response"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconReply size={20} />}
      demo={{
        play: () =>
          demo.play(
            EXAMPLE_PHRASE.map((step) => noteToMidi(startNote()) + step),
            { noteMs: 520, gapMs: 100 },
          ),
        stop: demo.stop,
        line: () => CALL_RESPONSE.example,
      }}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>{CALL_RESPONSE.brief}</p>
          <span class="idle-hint">
            {withSlots(
              CALL_RESPONSE.facts(promisedRounds(), slots('n', 'note')),
              { n: promisedRounds, note: startNote },
            )}
          </span>
        </div>
      }
      idleSettings={
        <NoteDial
          label={GUITAR_MODES.key}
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
          <span classList={{ listen: phase() === 1, sing: phase() === 2 }}>
            {phase() === 1 ? (
              <>
                <IconMusic size={16} />
                {withSlots(
                  ` ${CALL_RESPONSE.listen(phraseLength(), slots('n'))}`,
                  { n: phraseLength },
                )}
              </>
            ) : (
              <>
                <IconMic size={16} /> {DRILL_WORDS.singBack}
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
              {withSlots(CALL_RESPONSE.lastPhrase(slots('score')), {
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

export default CallResponseExercise
