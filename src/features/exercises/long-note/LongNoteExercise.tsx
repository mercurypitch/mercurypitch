import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { IconTarget } from '@/components/exercise-icons'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import { launchTargetNote } from '@/features/practice-intelligence/launch-override'
import type { AudioEngine } from '@/lib/audio-engine'
import { noteToMidi } from '@/lib/frequency-to-note'
import { centSign, formatFixed, formatHundredths, formatPlain, } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { getDefaultNote, getNoteOptions } from '@/lib/vocal-range'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { vocalRangePreset } from '@/stores/settings-store'
import { ExerciseShell } from '../ExerciseShell'
import { inSeconds } from '../ExerciseTimer'
import { createNoteDemo } from '../stage/note-demo'
import { stopLabelForTimer } from '../timer-preference'
import { TONE_WORDS } from '../tone-words.messages'
import { EXERCISE_LONG_NOTE, runStoppedEarly } from '../types'
import { unscoredRunLine } from '../unscored-run-line'
import { useBaseExercise } from '../use-base-exercise'
import { LONG_NOTE_PRACTICE } from './long-note-practice.messages'
import { useLongNoteController } from './use-long-note-controller'

interface LongNoteExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

const LongNoteExercise: Component<LongNoteExerciseProps> = (props) => {
  const [targetNote, setTargetNote] = createSignal(
    untrack(() => {
      // A weak-pitch drill can request a specific note to focus on.
      const requested = launchTargetNote(EXERCISE_LONG_NOTE)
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
      type: 'long-note',
      targetNote: targetNote(),
    }),
  })

  const controller = useLongNoteController(base)

  const targetMidi = () => noteToMidi(targetNote())

  const handleStart = async () => {
    controller.setTarget(untrack(() => targetMidi()))
    if (!(await base.start())) return
    controller.startLoop()
  }

  const handleStop = () => {
    controller.stopAndCompute()
  }
  // The timer running out is the run's end; a Stop before it is not.
  const handleTimerEnd = () => {
    controller.stopAndCompute('timer')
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

  // Trigger celebration modal when result changes
  createEffect(() => {
    const r = base.result()
    if (r && r.type === 'long-note') {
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

  const elapsed = () => base.state().elapsedMs / 1000
  /** "Target: E3", over the setup and over the clock of a run. */
  const target = () =>
    withSlots(LONG_NOTE_PRACTICE.target(slots('note')), {
      note: () => <strong>{targetNote()}</strong>,
    })

  const fillClass = (value: number, thresholds: [number, number]) =>
    value >= thresholds[0] ? 'good' : value >= thresholds[1] ? 'ok' : 'poor'

  return (
    <ExerciseShell
      type={EXERCISE_LONG_NOTE}
      title={EXERCISE_TITLES.title(EXERCISE_LONG_NOTE)}
      takeTitle="Long Note Practice"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      unscoredLine={() => unscoredRunLine(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconTarget size={20} />}
      demo={{
        play: () => demo.play([targetMidi()], { noteMs: 1600 }),
        stop: demo.stop,
        line: () => LONG_NOTE_PRACTICE.example({ note: targetNote() }),
      }}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>{LONG_NOTE_PRACTICE.brief}</p>
          <p class="exercise-idle-target-note">{target()}</p>
        </div>
      }
      idleSettings={
        <NoteDial
          label={TONE_WORDS.target}
          notes={getNoteOptions(vocalRangePreset())}
          selected={targetNote()}
          onChange={setTargetNote}
        />
      }
      onStart={() => void handleStart()}
      stopLabel={stopLabelForTimer()}
      onStop={handleStop}
      autoTimer={{ onElapse: handleTimerEnd }}
      tracker={{
        pitchHistory: base.pitchHistory,
        targetNoteMidi: targetMidi,
      }}
      activeContent={
        <>
          <div class="long-note-target-display">{target()}</div>
          <div class="long-note-timer">
            {inSeconds(() => formatFixed(elapsed(), 1))}
          </div>
        </>
      }
      activeFooter={
        <div class="long-note-metrics">
          <div class="long-note-metric">
            <span class="long-note-metric-label">
              {LONG_NOTE_PRACTICE.stability}
            </span>
            <span class="long-note-metric-value">
              {base.state().metrics.pitchStabilityCents != null
                ? `${base.state().metrics.pitchStabilityCents}${centSign()}`
                : '—'}
            </span>
            <div class="long-note-metric-bar">
              <div
                class={`long-note-metric-fill ${fillClass(Math.max(0, 100 - (base.state().metrics.pitchStabilityCents || 0) * 2), [80, 50])}`}
                style={`width:${Math.max(0, 100 - (base.state().metrics.pitchStabilityCents || 0) * 2)}%`}
              />
            </div>
          </div>
          <div class="long-note-metric">
            <span class="long-note-metric-label">
              {LONG_NOTE_PRACTICE.steadyZone}
            </span>
            <span class="long-note-metric-value">
              {base.state().metrics.steadyZonePct != null
                ? formatHundredths(base.state().metrics.steadyZonePct)
                : '—'}
            </span>
            <div class="long-note-metric-bar">
              <div
                class={`long-note-metric-fill ${fillClass(base.state().metrics.steadyZonePct || 0, [80, 50])}`}
                style={`width:${base.state().metrics.steadyZonePct || 0}%`}
              />
            </div>
          </div>
        </div>
      }
      resultSummary={withSlots(
        LONG_NOTE_PRACTICE.summary(slots('seconds', 'cents')),
        {
          seconds: () => formatPlain(base.result()?.metrics.durationSec ?? 0),
          cents: () => (
            <>
              {base.result()?.metrics.pitchStabilityCents}
              {centSign()}
            </>
          ),
        },
      )}
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
    />
  )
}

export default LongNoteExercise
