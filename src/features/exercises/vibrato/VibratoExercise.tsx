import type { Component } from 'solid-js'
import { createEffect, createSignal, For, onCleanup, onMount, untrack, } from 'solid-js'
import { IconWave } from '@/components/exercise-icons'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import type { AudioEngine } from '@/lib/audio-engine'
import { noteToMidi } from '@/lib/frequency-to-note'
import { centSign, formatFixed, formatPlain } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { getDefaultNote, getNoteOptions } from '@/lib/vocal-range'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { vocalRangePreset } from '@/stores/settings-store'
import { ExerciseShell } from '../ExerciseShell'
import { stopLabelForTimer } from '../timer-preference'
import { TONE_WORDS } from '../tone-words.messages'
import { EXERCISE_VIBRATO, runStoppedEarly } from '../types'
import { unscoredRunLine } from '../unscored-run-line'
import { useBaseExercise } from '../use-base-exercise'
import { useVibratoController } from './use-vibrato-controller'
import { VIBRATO_PRACTICE } from './vibrato-practice.messages'
import type { VibratoStyleId } from './vibrato-styles'
import { DEFAULT_VIBRATO_STYLE, VIBRATO_STYLE_ORDER, VIBRATO_STYLES, } from './vibrato-styles'

interface VibratoExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

/** The kinds of vibrato the controller tells apart, by its number for each. */
const HEARD: Readonly<
  Record<number, 'slowWide' | 'natural' | 'fastNarrow' | 'wide'>
> = { 1: 'slowWide', 2: 'natural', 3: 'fastNarrow', 4: 'wide' }

const VibratoExercise: Component<VibratoExerciseProps> = (props) => {
  const [targetNote, setTargetNote] = createSignal(
    getDefaultNote(vocalRangePreset()),
  )
  const [styleId, setStyleId] = createSignal<VibratoStyleId>(
    DEFAULT_VIBRATO_STYLE,
  )
  const [showGuide, setShowGuide] = createSignal(true)
  const audioEngine = untrack(() => props.audioEngine)

  const practiceEngine = untrack(() => props.practiceEngine)
  const base = useBaseExercise({
    audioEngine,
    practiceEngine,
    config: () => ({
      type: 'vibrato',
      targetNote: targetNote(),
      pattern: styleId(),
    }),
  })

  const controller = useVibratoController(base)
  // Keep the controller's scoring windows in sync with the chosen style.
  createEffect(() => controller.setStyle(styleId()))

  const targetMidi = () => noteToMidi(targetNote())
  const currentStyle = () => VIBRATO_STYLES[styleId()]

  // A sine the singer traces: oscillates around the target note at the style's
  // rate/depth. Drawn by the pitch tracker as a moving guide + trail.
  const movingTarget = (): number | null => {
    if (!isActive() || !showGuide()) return null
    const s = currentStyle()
    const t = base.state().elapsedMs / 1000
    const cents = s.guideDepthCents * Math.sin(2 * Math.PI * s.guideRateHz * t)
    const midi = targetMidi() + cents / 100
    return 440 * 2 ** ((midi - 69) / 12)
  }

  const handleStart = async () => {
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

  onCleanup(() => {
    base.reset()
  })

  onMount(() => {
    if (props.autoStart === true && base.state().status === 'idle') {
      void handleStart()
    }
  })

  createEffect(() => {
    const r = base.result()
    if (r && r.type === 'vibrato') {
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

  const isActive = () => base.state().status === 'active'
  const metrics = () => base.state().metrics

  const currentNote = () => base.currentPitch()?.noteName ?? '...'

  return (
    <ExerciseShell
      type={EXERCISE_VIBRATO}
      title={EXERCISE_TITLES.title(EXERCISE_VIBRATO)}
      takeTitle="Vibrato Practice"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      unscoredLine={() => unscoredRunLine(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconWave size={20} />}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>
            {withSlots(VIBRATO_PRACTICE.brief(slots('note')), {
              note: () => <strong>{targetNote()}</strong>,
            })}
          </p>
        </div>
      }
      idleSettings={
        <>
          <NoteDial
            label={TONE_WORDS.target}
            notes={getNoteOptions(vocalRangePreset())}
            selected={targetNote()}
            onChange={setTargetNote}
          />
          <div class="vibrato-style-row">
            <span class="vibrato-style-label">{VIBRATO_PRACTICE.style}</span>
            <div
              class="exercise-timer-toggle"
              role="group"
              aria-label={VIBRATO_PRACTICE.styles}
            >
              <For each={VIBRATO_STYLE_ORDER}>
                {(id) => (
                  <button
                    type="button"
                    class="exercise-timer-segment"
                    classList={{ active: styleId() === id }}
                    onClick={() => setStyleId(id)}
                  >
                    {VIBRATO_PRACTICE.styleName(id)}
                  </button>
                )}
              </For>
            </div>
            {/* Inside the row, not after it: the hint describes the style
                you just picked, and as a sibling of the row it read as a
                third unrelated thing in the column. */}
            <p class="vibrato-style-hint">
              {VIBRATO_PRACTICE.styleHint(styleId())}
            </p>
          </div>
          <label class="exercise-toggle-row">
            <input
              type="checkbox"
              checked={showGuide()}
              onChange={(e) => setShowGuide(e.currentTarget.checked)}
            />
            {VIBRATO_PRACTICE.wave}
          </label>
        </>
      }
      onStart={() => void handleStart()}
      stopLabel={stopLabelForTimer()}
      onStop={handleStop}
      autoTimer={{ onElapse: handleTimerEnd }}
      tracker={{
        pitchHistory: base.pitchHistory,
        targetNoteMidi: targetMidi,
        movingTarget,
      }}
      activeContent={
        <>
          <div class="vibrato-current-note">{currentNote()}</div>
        </>
      }
      activeFooter={
        <div class="vibrato-metrics">
          <div class="vibrato-metric">
            <span class="vibrato-metric-label">{VIBRATO_PRACTICE.rate}</span>
            <span class="vibrato-metric-value">
              {metrics().rateHz > 0
                ? VIBRATO_PRACTICE.hertz({
                    hz: formatFixed(metrics().rateHz || 0, 1),
                  })
                : '—'}
            </span>
          </div>
          <div class="vibrato-metric">
            <span class="vibrato-metric-label">{VIBRATO_PRACTICE.depth}</span>
            <span class="vibrato-metric-value">
              {metrics().rateHz > 0
                ? `${Math.round(metrics().depthCents || 0)}${centSign()}`
                : '—'}
            </span>
          </div>
          <div class="vibrato-metric">
            <span class="vibrato-metric-label">{VIBRATO_PRACTICE.style}</span>
            <span class="vibrato-metric-value" style="font-size:0.75rem">
              {metrics().rateHz > 0
                ? VIBRATO_PRACTICE.heard(HEARD[metrics().classification])
                : '—'}
            </span>
          </div>
        </div>
      }
      resultSummary={withSlots(VIBRATO_PRACTICE.summary(slots('hz', 'cents')), {
        hz: () => formatPlain(base.result()?.metrics.rateHz ?? 0),
        cents: () => (
          <>
            {base.result()?.metrics.depthCents}
            {centSign()}
          </>
        ),
      })}
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
    />
  )
}

export default VibratoExercise
