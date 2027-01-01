import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { IconLock } from '@/components/exercise-icons'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import type { AudioEngine } from '@/lib/audio-engine'
import { exerciseLaunchGuidedPractice, exerciseLaunchTargetNote, } from '@/lib/domain/exercise-launch'
import { midiToNoteName, noteToMidi } from '@/lib/frequency-to-note'
import { PITCH_CENTRE_PILOT_THRESHOLDS_V1 } from '@/lib/guided-voice'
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
import type { GuidedPracticeLaunchConfig } from '../types'
import { EXERCISE_PITCH_HOLD, runStoppedEarly } from '../types'
import { unscoredRunLine } from '../unscored-run-line'
import { useBaseExercise } from '../use-base-exercise'
import { PITCH_HOLD } from './pitch-hold.messages'
import { usePitchHoldController } from './use-pitch-hold-controller'

const PITCH_HOLD_LEAD_IN_MS = 3_000

interface PitchHoldExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

export function isSupportedGuidedPitchHoldLaunch(
  launch: GuidedPracticeLaunchConfig | undefined,
): launch is GuidedPracticeLaunchConfig {
  return (
    launch?.exercise.exerciseId === EXERCISE_PITCH_HOLD &&
    launch.exercise.exerciseVersion === '1.0.0' &&
    launch.exercise.configuration.configurationId ===
      'pitch-hold.guided-pitch-centre' &&
    launch.exercise.configuration.configurationVersion === '1.0.0' &&
    launch.dose.durationMilliseconds === 5_000 &&
    launch.dose.repetitions === 3 &&
    launch.dose.sets === 1 &&
    launch.dose.comfortableRangeMidiCents === null &&
    launch.dose.demand === 'same' &&
    launch.stopRuleId === 'guided.stop-on-discomfort-v1' &&
    launch.assessmentRunId.trim().length > 0 &&
    Number.isSafeInteger(launch.targetMidiCents) &&
    launch.targetMidiCents % 100 === 0 &&
    launch.toleranceCents ===
      PITCH_CENTRE_PILOT_THRESHOLDS_V1.measurement.settleToleranceCents
  )
}

export function shouldRecordOrdinaryPitchHoldProgress(
  launch: GuidedPracticeLaunchConfig | undefined,
): boolean {
  return launch === undefined
}

const PitchHoldExercise: Component<PitchHoldExerciseProps> = (props) => {
  const noteOptions = getNoteOptions(vocalRangePreset())
  const requestedGuidedPractice =
    exerciseLaunchGuidedPractice(EXERCISE_PITCH_HOLD)
  const guidedPractice = isSupportedGuidedPitchHoldLaunch(
    requestedGuidedPractice,
  )
    ? requestedGuidedPractice
    : undefined
  const requestedTarget = exerciseLaunchTargetNote(EXERCISE_PITCH_HOLD)
  const guidedTarget =
    guidedPractice === undefined
      ? undefined
      : midiToNoteName(guidedPractice.targetMidiCents / 100)
  const [targetNote, setTargetNote] = createSignal(
    guidedTarget ??
      (requestedTarget !== undefined && noteOptions.includes(requestedTarget)
        ? requestedTarget
        : getDefaultNote(vocalRangePreset())),
  )
  const [leadInRemainingMs, setLeadInRemainingMs] = createSignal<number | null>(
    null,
  )
  const audioEngine = untrack(() => props.audioEngine)

  const practiceEngine = untrack(() => props.practiceEngine)
  const base = useBaseExercise({
    audioEngine,
    practiceEngine,
    config: () => ({ type: 'pitch-hold', targetNote: targetNote() }),
  })

  const controller = usePitchHoldController(base, {
    fixedZoneCents: guidedPractice?.toleranceCents,
    fixedTargetDurationSeconds:
      guidedPractice?.dose.durationMilliseconds === null ||
      guidedPractice?.dose.durationMilliseconds === undefined
        ? undefined
        : guidedPractice.dose.durationMilliseconds / 1000,
  })

  const handleStart = async () => {
    setLeadInRemainingMs(null)
    controller.setTarget(noteToMidi(untrack(() => targetNote())))
    if (
      !(await base.start({
        leadInMs: PITCH_HOLD_LEAD_IN_MS,
        onLeadInProgress: setLeadInRemainingMs,
      }))
    ) {
      setLeadInRemainingMs(null)
      return
    }
    setLeadInRemainingMs(null)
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

  createEffect(() => {
    const r = base.result()
    if (
      r &&
      r.type === 'pitch-hold' &&
      shouldRecordOrdinaryPitchHoldProgress(guidedPractice)
    ) {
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

  // Derived from signals for reactivity
  const pitch = () => base.currentPitch()
  const currentCents = () => {
    const p = pitch()
    if (!p || p.freq <= 0) return 0
    const midi = 12 * Math.log2(p.freq / 440) + 69
    const targetMidi = noteToMidi(targetNote())
    return (midi - targetMidi) * 100
  }
  const zoneRadius = () => base.state().metrics.zoneRadius ?? 50
  const posY = () => 50 - (currentCents() / 100) * 50
  const zoneTop = () => 50 - (zoneRadius() / 100) * 50
  const zoneBottom = () => 50 + (zoneRadius() / 100) * 50
  const inZone = () => Math.abs(currentCents()) <= zoneRadius()

  return (
    <ExerciseShell
      type={EXERCISE_PITCH_HOLD}
      title={EXERCISE_TITLES.title(EXERCISE_PITCH_HOLD)}
      takeTitle="Pitch Hold"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      unscoredLine={() => unscoredRunLine(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconLock size={20} />}
      demo={{
        play: () => demo.play([noteToMidi(targetNote())], { noteMs: 1600 }),
        stop: demo.stop,
        line: () => PITCH_HOLD.example({ note: targetNote() }),
      }}
      guidedPractice={guidedPractice}
      guidedCompletionReady={controller.hasSufficientVoicedEvidence}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>
            {guidedPractice === undefined
              ? PITCH_HOLD.brief
              : PITCH_HOLD.guidedBrief({ note: targetNote() })}
          </p>
        </div>
      }
      idleSettings={
        guidedPractice === undefined ? (
          <NoteDial
            label={TONE_WORDS.target}
            notes={noteOptions}
            selected={targetNote()}
            onChange={setTargetNote}
          />
        ) : undefined
      }
      startLabel={
        guidedPractice === undefined ? undefined : PITCH_HOLD.guidedStart
      }
      onStart={() => void handleStart()}
      stopLabel={
        guidedPractice === undefined
          ? stopLabelForTimer()
          : PITCH_HOLD.guidedStop
      }
      onStop={handleStop}
      autoTimer={{ onElapse: handleTimerEnd }}
      tracker={{
        pitchHistory: base.pitchHistory,
        targetNoteMidi: () => noteToMidi(targetNote()),
      }}
      countInContent={
        <div
          class="pitch-hold-count-in"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <span class="pitch-hold-count-in-kicker">{PITCH_HOLD.before}</span>
          <Show
            when={leadInRemainingMs() !== null}
            fallback={
              <>
                <strong>{PITCH_HOLD.opening}</strong>
                <small>{PITCH_HOLD.openingNote}</small>
              </>
            }
          >
            <span class="pitch-hold-count-in-number">
              {Math.max(1, Math.ceil((leadInRemainingMs() ?? 0) / 1000))}
            </span>
            <strong>
              {(leadInRemainingMs() ?? 0) > 2_000
                ? PITCH_HOLD.breathe
                : (leadInRemainingMs() ?? 0) > 1_000
                  ? PITCH_HOLD.find({ note: targetNote() })
                  : PITCH_HOLD.ready}
            </strong>
            <small>{PITCH_HOLD.recording}</small>
          </Show>
        </div>
      }
      activeContent={
        <>
          <div class="pitch-hold-header">
            <span class="target">{targetNote()}</span>
            <span class="zone-label">
              {withSlots(PITCH_HOLD.zone(slots('cents')), {
                cents: () => (
                  <>
                    {Math.round(zoneRadius())}
                    {centSign()}
                  </>
                ),
              })}
            </span>
            <span class="timer">
              {inSeconds(() => formatFixed(elapsed(), 1))}
            </span>
          </div>

          <div class="pitch-hold-viz exercise-tall-viz">
            <div
              class="pitch-hold-zone"
              style={`top:${zoneTop()}%;height:${zoneBottom() - zoneTop()}%`}
            />
            <div class="pitch-hold-center-line" />
            <div
              class="pitch-hold-dot"
              classList={{
                'pitch-hold-dot-in': inZone(),
                'pitch-hold-dot-out': !inZone() && (pitch()?.freq ?? 0) > 0,
              }}
              style={`top:${Math.max(2, Math.min(98, posY()))}%`}
            />
            <div class="pitch-hold-target-label">{targetNote()}</div>
          </div>
        </>
      }
      activeFooter={
        <div class="pitch-hold-metrics">
          <div class="pitch-hold-metric">
            <span class="pitch-hold-metric-label">{PITCH_HOLD.inZone}</span>
            <span class="pitch-hold-metric-value">
              {base.state().metrics.zonePct != null
                ? formatHundredths(base.state().metrics.zonePct)
                : '—'}
            </span>
          </div>
          <div class="pitch-hold-metric">
            <span class="pitch-hold-metric-label">{PITCH_HOLD.zoneSize}</span>
            <span class="pitch-hold-metric-value">
              {zoneRadius() != null
                ? `±${Math.round(zoneRadius())}${centSign()}`
                : '—'}
            </span>
          </div>
        </div>
      }
      resultSummary={withSlots(PITCH_HOLD.summary(slots('inZone', 'seconds')), {
        inZone: () => base.result()?.metrics.zonePct,
        seconds: () => formatPlain(base.result()?.metrics.survivedSec ?? 0),
      })}
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
    />
  )
}

export default PitchHoldExercise
