// ============================================================
// VoiceRangeTestModal — guided full vocal-range test (Settings only)
// ============================================================
//
// The professional big brother of the quick "Find my voice" detector:
// three guided takes (glide up, glide down, hold a note) feed the Voice
// Mirror metrics engine (computeRange), which is octave-safe (median
// filter + percentile guard) and measures the actual lowest/highest
// sustained notes rather than a single comfortable pitch. The result is
// shown on a range bar against the six classical voice types and can be
// applied as the vocal range preset.

import type { Component, JSX } from 'solid-js'
import { createSignal, For, onCleanup, Show } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { VoiceTypeBandId } from '@/lib/mirror/legend-catalog'
import { BASS_BARITONE, voiceTypeBand } from '@/lib/mirror/legend-catalog'
import type { F0Frame, RangeResult } from '@/lib/mirror/metrics'
import { computeRange } from '@/lib/mirror/metrics'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { VOICE_NAMES } from '@/lib/voice-names.messages'
import { VOICEPRINT } from '@/lib/voiceprint.messages'
import type { VocalRangePreset } from '@/stores/settings-store'
import { setVocalRangePreset } from '@/stores/settings-store'
import { VOICE_RANGE } from './voice-range.messages'
import styles from './VoiceTypeDetectorModal.module.css'

interface VoiceRangeTestModalProps {
  onClose: () => void
}

type Phase =
  | 'intro'
  | 'capturing'
  | 'computing'
  | 'result'
  | 'no-result'
  | 'error'

interface TaskSpec {
  key: 'glide-up' | 'glide-down' | 'hold'
  readonly title: string
  readonly instruction: string
  captureSec: number
}

const TASKS: readonly TaskSpec[] = [
  {
    key: 'glide-up',
    get title() {
      return VOICE_RANGE.glideUp
    },
    get instruction() {
      return VOICE_RANGE.glideUpHow
    },
    captureSec: 7,
  },
  {
    key: 'glide-down',
    get title() {
      return VOICE_RANGE.glideDown
    },
    get instruction() {
      return VOICE_RANGE.glideDownHow
    },
    captureSec: 7,
  },
  {
    key: 'hold',
    get title() {
      return VOICE_RANGE.hold
    },
    get instruction() {
      return VOICE_RANGE.holdHow
    },
    captureSec: 4,
  },
]

/** The mirror's voice bands → app presets (a bass-baritone takes Bass's). */
const BAND_TO_PRESET: Record<VoiceTypeBandId, VocalRangePreset> = {
  Bass: 'bass',
  Baritone: 'baritone',
  Tenor: 'tenor',
  Alto: 'alto',
  'Mezzo-soprano': 'mezzo-soprano',
  Soprano: 'soprano',
}

/** Range-bar scale: E2 (40) .. C6 (84), the span of the voice-type table. */
const BAR_LOW = 40
const BAR_HIGH = 84
const pct = (midi: number) =>
  Math.max(0, Math.min(100, ((midi - BAR_LOW) / (BAR_HIGH - BAR_LOW)) * 100))

/** How far the notes reach, with the count as a text of its own. */
function spanLine(semitones: number): JSX.Element {
  let say = VOICE_RANGE.span
  if (semitones >= 12) say = VOICE_RANGE.spanOctave
  if (semitones >= 24) say = VOICE_RANGE.spanTwoOctaves
  return withSlots(say(semitones, slots('n')), { n: () => semitones })
}

const VOICE_LEVEL = 0.02 // RMS that counts as singing (starts a take)
const CONF_START = 0.5 // detector clarity that counts as a voiced start

export const VoiceRangeTestModal: Component<VoiceRangeTestModalProps> = (
  props,
) => {
  let dialogRef: HTMLDivElement | undefined
  useFocusTrap(() => dialogRef, {
    isOpen: () => true,
    onClose: () => props.onClose(),
  })

  const { practiceEngine } = useEngines()
  const [phase, setPhase] = createSignal<Phase>('intro')
  const [taskIndex, setTaskIndex] = createSignal(0)
  const [waitingForVoice, setWaitingForVoice] = createSignal(true)
  const [progress, setProgress] = createSignal(0)
  const [liveNote, setLiveNote] = createSignal<string | null>(null)
  const [result, setResult] = createSignal<RangeResult | null>(null)

  const takes: F0Frame[][] = [[], [], []]

  let animFrame: number | null = null
  const stopLoop = () => {
    if (animFrame !== null) {
      cancelAnimationFrame(animFrame)
      animFrame = null
    }
  }

  // Guards for the async mic acquisition: `disposed` covers closing the
  // modal while the permission prompt is pending (the granted mic must be
  // released, not left recording into a dead component); `acquiring`
  // covers a double-click on Start/Try Again racing two capture loops
  // (both would pass the engine's isRecording guard while awaiting).
  let disposed = false
  let acquiring = false

  // Keep-warm (mirrors use-base-exercise): if the mic was already running
  // when this modal opened — e.g. the Singing surface behind it — it is not
  // ours to stop. Only a mic this modal itself started is released.
  const micWasActive = practiceEngine.isMicActive()

  onCleanup(() => {
    disposed = true
    stopLoop()
    if (!micWasActive) practiceEngine.stopMic()
  })

  const task = () => TASKS[taskIndex()]

  const start = async () => {
    if (acquiring) return
    acquiring = true
    stopLoop()
    let ok = false
    try {
      ok = await practiceEngine.startMic()
    } catch {
      ok = false
    }
    acquiring = false
    if (disposed) {
      if (!micWasActive) practiceEngine.stopMic()
      return
    }
    if (!ok) {
      setPhase('error')
      return
    }
    takes[0] = []
    takes[1] = []
    takes[2] = []
    setTaskIndex(0)
    setPhase('capturing')
    runCapture()
  }

  /**
   * One capture take: wait until we actually hear singing, then record
   * pitch frames for the task's window and hand off to the next take.
   */
  const runCapture = () => {
    const spec = TASKS[taskIndex()]
    const frames: F0Frame[] = []
    let startedAt: number | null = null
    setWaitingForVoice(true)
    setProgress(0)
    setLiveNote(null)

    const loop = () => {
      if (disposed) return
      const level = practiceEngine.getInputLevel()
      const pitch = practiceEngine.detectPitch()
      const voiced =
        pitch !== null && pitch.clarity > CONF_START && level > VOICE_LEVEL

      if (startedAt === null) {
        if (voiced) {
          startedAt = performance.now()
          setWaitingForVoice(false)
        }
      }

      if (startedAt !== null) {
        const t = (performance.now() - startedAt) / 1000
        frames.push({
          t,
          f0: pitch?.frequency ?? 0,
          conf: pitch?.clarity ?? 0,
        })
        setProgress(Math.min(100, (t / spec.captureSec) * 100))
        if (pitch !== null && voiced) {
          const midi = Math.round(69 + 12 * Math.log2(pitch.frequency / 440))
          setLiveNote(midiToNoteNameOctave(midi))
        } else {
          setLiveNote(null)
        }
        if (t >= spec.captureSec) {
          takes[taskIndex()] = frames
          nextTake()
          return
        }
      }

      animFrame = requestAnimationFrame(loop)
    }
    animFrame = requestAnimationFrame(loop)
  }

  const nextTake = () => {
    stopLoop()
    if (taskIndex() < TASKS.length - 1) {
      setTaskIndex(taskIndex() + 1)
      runCapture()
      return
    }
    if (!micWasActive) practiceEngine.stopMic()
    setPhase('computing')
    const range = computeRange(takes)
    if (range === null) {
      setPhase('no-result')
      return
    }
    setResult(range)
    setPhase('result')
  }

  const recommendedPreset = (): VocalRangePreset | null => {
    const band = voiceTypeBand(result()?.voiceHint ?? null)
    return band !== null ? BAND_TO_PRESET[band] : null
  }

  /** The voice the measured range sits with, by name. Between bass and
   *  baritone it is a bass-baritone, which the presets do not have. */
  const voiceName = (): string => {
    if (result()?.voiceHint === BASS_BARITONE) return VOICEPRINT.bassBaritone
    const preset = recommendedPreset()
    return preset === null ? '' : VOICE_NAMES.name(preset)
  }

  const handleApply = () => {
    const preset = recommendedPreset()
    if (preset !== null) setVocalRangePreset(preset)
    props.onClose()
  }

  return (
    <div
      class={styles.modalOverlay}
      onClick={(e) => {
        e.stopPropagation()
        props.onClose()
      }}
    >
      <div
        class={styles.modalContent}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={VOICE_RANGE.rangeName}
        onClick={(e) => e.stopPropagation()}
      >
        <div class={styles.modalHeader}>
          <h2>{VOICE_RANGE.rangeTitle}</h2>
          <button class={styles.closeBtn} onClick={() => props.onClose()}>
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path
                fill="currentColor"
                d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
              />
            </svg>
          </button>
        </div>

        <div class={styles.modalBody}>
          <Show when={phase() === 'intro'}>
            <div class={styles.centerContainer}>
              <div class={styles.iconCircle}>
                <svg
                  viewBox="0 0 24 24"
                  width="32"
                  height="32"
                  stroke="currentColor"
                  fill="none"
                  stroke-width="2"
                  stroke-linecap="round"
                >
                  <path d="M3 12h2l2-7 3 14 3-10 2 6 2-3h4" />
                </svg>
              </div>
              <h3>{VOICE_RANGE.rangeLead}</h3>
              <p>{VOICE_RANGE.takes}</p>
              <p class={styles.helperText}>{VOICE_RANGE.onDevice}</p>
              <button
                type="button"
                class={styles.actionBtn}
                onClick={() => void start()}
              >
                {VOICE_RANGE.start}
              </button>
            </div>
          </Show>

          <Show when={phase() === 'capturing'}>
            <div class={styles.centerContainer}>
              <div class={styles.stepDots}>
                <For each={TASKS}>
                  {(t, i) => (
                    <span
                      class={styles.stepDot}
                      classList={{
                        [styles.stepDotActive]: i() === taskIndex(),
                        [styles.stepDotDone]: i() < taskIndex(),
                      }}
                    >
                      {i() + 1}. {t.title}
                    </span>
                  )}
                </For>
              </div>
              <h3>{task().title}</h3>
              <p>{task().instruction}</p>
              <div class={styles.progressBar}>
                <div
                  class={styles.progressFill}
                  style={{ width: `${progress()}%` }}
                />
              </div>
              <p class={styles.helperText}>
                <Show when={!waitingForVoice()} fallback={VOICE_RANGE.waiting}>
                  <Show when={liveNote()} fallback={VOICE_RANGE.keepGoing}>
                    {withSlots(VOICE_RANGE.hearing(slots('note')), {
                      note: () => liveNote(),
                    })}
                  </Show>
                </Show>
              </p>
            </div>
          </Show>

          <Show when={phase() === 'result' && result() !== null}>
            <div class={styles.centerContainer}>
              <h3>
                {result()!.lowNote} – {result()!.highNote}
              </h3>
              <p>{spanLine(result()!.semitones)}</p>

              <div class={styles.rangeBar} aria-hidden="true">
                <div
                  class={styles.rangeSpan}
                  style={{
                    left: `${pct(result()!.lowMidi)}%`,
                    width: `${Math.max(2, pct(result()!.highMidi) - pct(result()!.lowMidi))}%`,
                  }}
                />
              </div>
              <div class={styles.rangeBarLabels} aria-hidden="true">
                <span>E2</span>
                {/* C4 sits at its true position on the E2..C6 scale, not
                    the visual midpoint (they differ by ~4.5%). */}
                <span
                  style={{
                    position: 'absolute',
                    left: `${pct(60)}%`,
                    transform: 'translateX(-50%)',
                  }}
                >
                  C4
                </span>
                <span>C6</span>
              </div>

              <Show when={result()!.voiceHint !== null}>
                <p>{VOICE_RANGE.overlaps}</p>
                <div class={styles.resultBadge}>{voiceName()}</div>
              </Show>

              <Show when={result()!.semitones < 12}>
                <p class={styles.helperText}>{VOICE_RANGE.narrow}</p>
              </Show>

              <div class={styles.resultActions}>
                <button
                  type="button"
                  class={styles.secondaryBtn}
                  onClick={() => void start()}
                >
                  {VOICE_RANGE.again}
                </button>
                <Show when={recommendedPreset() !== null}>
                  <button
                    type="button"
                    class={styles.actionBtn}
                    onClick={handleApply}
                  >
                    {VOICE_RANGE.apply}
                  </button>
                </Show>
              </div>
            </div>
          </Show>

          <Show when={phase() === 'no-result'}>
            <div class={styles.centerContainer}>
              <h3>{VOICE_RANGE.unclear}</h3>
              <p class={styles.helperText}>{VOICE_RANGE.unclearMore}</p>
              <button
                type="button"
                class={styles.actionBtn}
                onClick={() => void start()}
              >
                {VOICE_RANGE.again}
              </button>
            </div>
          </Show>

          <Show when={phase() === 'error'}>
            <div class={styles.centerContainer}>
              <h3>{VOICE_RANGE.noMic}</h3>
              <p class={styles.helperText}>{VOICE_RANGE.noMicMore}</p>
              <button
                type="button"
                class={styles.actionBtn}
                onClick={() => void start()}
              >
                {VOICE_RANGE.retry}
              </button>
            </div>
          </Show>
        </div>
      </div>
    </div>
  )
}
