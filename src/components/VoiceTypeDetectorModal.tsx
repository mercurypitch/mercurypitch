import type { Component, JSX } from 'solid-js'
import { createSignal, onCleanup, onMount, Show } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { medianFilter } from '@/lib/mirror/metrics'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { VOICE_NAMES } from '@/lib/voice-names.messages'
import type { VocalRangePreset } from '@/stores/settings-store'
import { setVocalRangePreset } from '@/stores/settings-store'
import { VOICE_RANGE } from './voice-range.messages'
import styles from './VoiceTypeDetectorModal.module.css'

interface VoiceTypeDetectorModalProps {
  onClose: () => void
}

/** Where a voice sat: near this note, or at it and below, or above. */
interface Heard {
  where: 'below' | 'near' | 'above'
  note: string
}

// Tuning for the listening loop.
const TARGET_FRAMES = 120 // ~2s of sustained, clear singing at 60fps
const CLARITY_MIN = 0.6 // pitch detector confidence to count a frame
const STRONG_LEVEL = 0.025 // RMS amplitude that counts as "singing"
const HEAR_LEVEL = 0.012 // RMS amplitude that counts as "we can hear something"

export const VoiceTypeDetectorModal: Component<VoiceTypeDetectorModalProps> = (
  props,
) => {
  let dialogRef: HTMLDivElement | undefined
  useFocusTrap(() => dialogRef, {
    isOpen: () => true,
    onClose: () => props.onClose(),
  })

  const { practiceEngine } = useEngines()
  const [step, setStep] = createSignal<
    'requesting' | 'listening' | 'result' | 'error'
  >('requesting')
  const [progress, setProgress] = createSignal(0)
  // Live feedback so the user knows the mic is on and waiting for them.
  const [hearing, setHearing] = createSignal(false)
  const [singing, setSinging] = createSignal(false)
  const [liveNote, setLiveNote] = createSignal<string | null>(null)

  const [detectedPreset, setDetectedPreset] =
    createSignal<VocalRangePreset | null>(null)
  const [detectedNote, setDetectedNote] = createSignal<Heard | null>(null)

  let animFrame: number | null = null

  const stopLoop = () => {
    if (animFrame !== null) {
      cancelAnimationFrame(animFrame)
      animFrame = null
    }
  }

  // Guards for the async mic acquisition: `disposed` releases a mic that
  // was granted after the modal closed (permission prompts can outlive
  // it); `acquiring` stops a Try Again double-click racing two loops.
  let disposed = false
  let acquiring = false

  // Keep-warm (mirrors use-base-exercise): if the mic was already running
  // when this modal opened — e.g. the Singing surface behind it — it is not
  // ours to stop. Only a mic this modal itself started is released.
  const micWasActive = practiceEngine.isMicActive()

  /** Request the mic (if needed) and start listening automatically. */
  const begin = async () => {
    if (acquiring) return
    acquiring = true
    stopLoop()
    setStep('requesting')
    setProgress(0)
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
      setStep('error')
      return
    }
    setStep('listening')
    runLoop()
  }

  /**
   * Listen continuously. We only accept a single, uninterrupted take of clear
   * singing: each strong frame advances progress, weak frames decay it, and if a
   * take collapses to zero we scratch it and wait for a fresh one — so a false
   * start or a cleared throat never pollutes the result.
   */
  const runLoop = () => {
    let take: number[] = []
    let goodFrames = 0

    const loop = () => {
      if (disposed) return
      const level = practiceEngine.getInputLevel()
      const pitch = practiceEngine.detectPitch()
      const strong =
        pitch !== null && pitch.clarity > CLARITY_MIN && level > STRONG_LEVEL

      setHearing(level > HEAR_LEVEL)
      setSinging(strong)

      if (strong) {
        const midi = Math.round(69 + 12 * Math.log2(pitch.frequency / 440))
        take.push(midi)
        goodFrames++
        setLiveNote(midiToNoteNameOctave(midi))
      } else {
        goodFrames = Math.max(0, goodFrames - 2)
        if (goodFrames === 0 && take.length > 0) take = [] // scratch the take
        setLiveNote(null)
      }

      setProgress(Math.min(100, (goodFrames / TARGET_FRAMES) * 100))

      if (goodFrames >= TARGET_FRAMES) {
        finishListening(take)
        return
      }
      animFrame = requestAnimationFrame(loop)
    }
    animFrame = requestAnimationFrame(loop)
  }

  const finishListening = (take: number[]) => {
    stopLoop()
    if (!micWasActive) practiceEngine.stopMic()

    // Median-filter the frame series first: a stray octave-error frame from
    // the detector would otherwise be free to land right at the median.
    const filtered = medianFilter(take, 5)
    const sorted = [...filtered].sort((a, b) => a - b)
    const median = Math.round(sorted[Math.floor(sorted.length / 2)] ?? 55)

    // Categorize by tessitura (comfortable mid note). MIDI 60 = C4.
    let preset: VocalRangePreset = 'baritone'
    let heard: Heard
    if (median <= 52) {
      preset = 'bass'
      heard = { where: 'below', note: 'E3' }
    } else if (median <= 56) {
      preset = 'baritone'
      heard = { where: 'near', note: 'G3' }
    } else if (median <= 60) {
      preset = 'tenor'
      heard = { where: 'near', note: 'C4' }
    } else if (median <= 64) {
      preset = 'alto'
      heard = { where: 'near', note: 'E4' }
    } else if (median <= 69) {
      preset = 'mezzo-soprano'
      heard = { where: 'near', note: 'A4' }
    } else {
      preset = 'soprano'
      heard = { where: 'above', note: 'C5' }
    }

    setDetectedPreset(preset)
    setDetectedNote(heard)
    setHearing(false)
    setSinging(false)
    setStep('result')
  }

  onMount(() => {
    void begin()
  })

  onCleanup(() => {
    disposed = true
    stopLoop()
    if (!micWasActive) practiceEngine.stopMic()
  })

  const heardLine = (): JSX.Element => {
    const heard = detectedNote()
    if (heard === null) return null
    return withSlots(VOICE_RANGE.around(heard.where, slots('note')), {
      note: () => heard.note,
    })
  }

  const voiceName = (): string => {
    const preset = detectedPreset()
    return preset === null ? '' : VOICE_NAMES.nameInLine(preset)
  }

  const handleApply = () => {
    const preset = detectedPreset()
    if (preset) setVocalRangePreset(preset)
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
        aria-label={VOICE_RANGE.typeName}
        onClick={(e) => e.stopPropagation()}
      >
        <div class={styles.modalHeader}>
          <h2>{VOICE_RANGE.typeTitle}</h2>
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
          <Show when={step() === 'requesting'}>
            <div class={styles.centerContainer}>
              <div class={styles.iconCircle}>
                <svg
                  viewBox="0 0 24 24"
                  width="32"
                  height="32"
                  stroke="currentColor"
                  fill="none"
                  stroke-width="2"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </div>
              <p>{VOICE_RANGE.typeWaiting}</p>
            </div>
          </Show>

          <Show when={step() === 'listening'}>
            <div class={styles.centerContainer}>
              <div
                class={styles.iconCircle}
                style={{
                  transition: 'box-shadow 0.12s, transform 0.12s',
                  'box-shadow': hearing()
                    ? '0 0 0 8px var(--accent-soft, rgba(99,102,241,0.18))'
                    : 'none',
                  transform: singing() ? 'scale(1.06)' : 'scale(1)',
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="32"
                  height="32"
                  stroke="currentColor"
                  fill="none"
                  stroke-width="2"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </div>
              <h3>
                {withSlots(VOICE_RANGE.steady(slots('ah')), {
                  ah: () => <strong>{VOICE_RANGE.ah}</strong>,
                })}
              </h3>
              <div class={styles.progressBar}>
                <div
                  class={styles.progressFill}
                  style={{ width: `${progress()}%` }}
                ></div>
              </div>
              <p class={styles.helperText}>
                <Show
                  when={singing()}
                  fallback={
                    <Show when={hearing()} fallback={VOICE_RANGE.ready}>
                      {VOICE_RANGE.louder}
                    </Show>
                  }
                >
                  <Show
                    when={liveNote()}
                    fallback="Hold it… we're measuring your voice."
                  >
                    {withSlots(VOICE_RANGE.holdSteady(slots('note')), {
                      note: () => liveNote(),
                    })}
                  </Show>
                </Show>
              </p>
            </div>
          </Show>

          <Show when={step() === 'result'}>
            <div class={styles.centerContainer}>
              <div class={styles.successIcon}>
                <svg
                  viewBox="0 0 24 24"
                  width="32"
                  height="32"
                  fill="currentColor"
                >
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
              </div>
              <h3>{heardLine()}</h3>
              <p>{VOICE_RANGE.likely}</p>
              <div class={styles.resultBadge}>{voiceName()}</div>
              <p class={styles.helperText}>{VOICE_RANGE.precise}</p>

              <div class={styles.resultActions}>
                <button
                  type="button"
                  class={styles.secondaryBtn}
                  onClick={() => void begin()}
                >
                  {VOICE_RANGE.again}
                </button>
                <button
                  type="button"
                  class={styles.actionBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleApply()
                  }}
                >
                  {VOICE_RANGE.apply}
                </button>
              </div>
            </div>
          </Show>

          <Show when={step() === 'error'}>
            <div class={styles.centerContainer}>
              <div class={styles.iconCircle}>
                <svg
                  viewBox="0 0 24 24"
                  width="32"
                  height="32"
                  stroke="currentColor"
                  fill="none"
                  stroke-width="2"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                  <line x1="4" y1="3" x2="20" y2="21" />
                </svg>
              </div>
              <h3>{VOICE_RANGE.noMic}</h3>
              <p class={styles.helperText}>{VOICE_RANGE.noMicMore}</p>
              <button
                type="button"
                class={styles.actionBtn}
                onClick={() => void begin()}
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
