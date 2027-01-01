import type { Component } from 'solid-js'
import { createMemo, createSignal, Show } from 'solid-js'
import { noteWasSung } from '@/lib/domain/note-sung'
import { formatPlain } from '@/lib/i18n/format'
import type { VocalRangeResult } from '@/lib/vocal-analyzer'
import { detectVocalRange } from '@/lib/vocal-analyzer'
import { VOICE_NAMES } from '@/lib/voice-names.messages'
import { getSessionHistory } from '@/stores/practice-session-store'
import { setVocalRangePreset, vocalRangePreset } from '@/stores/settings-store'
import styles from './TierSelector.module.css'
import { VOICE_RANGE } from './voice-range.messages'

interface VocalRangeSelectorProps {
  class?: string
}

export const VocalRangeSelector: Component<VocalRangeSelectorProps> = (
  props,
) => {
  const [detectedRange, setDetectedRange] =
    createSignal<VocalRangeResult | null>(null)

  // Collect MIDI notes from session history for auto-detection. A note the
  // singer never sang says nothing of their range (noteWasSung).
  const midiHistory = createMemo(() => {
    const history = getSessionHistory()
    const midis: number[] = []
    for (const session of history) {
      for (const pr of session.practiceItemResult) {
        for (const nr of pr.noteResult) {
          if (
            noteWasSung(nr) &&
            nr.item?.note?.midi !== undefined &&
            nr.item.note.midi > 0
          ) {
            midis.push(nr.item.note.midi)
          }
        }
      }
    }
    return midis
  })

  const handleAutoDetect = () => {
    const result = detectVocalRange(midiHistory())
    setDetectedRange(result)
    if (result.confident && result.voiceType !== 'unknown') {
      setVocalRangePreset(result.voiceType)
    }
  }

  /** What the button says: before a press, and what a press came to. */
  const detectLabel = (): string => {
    const range = detectedRange()
    // `confident` has found one of the six voices, never 'unknown'.
    if (range?.confident === true && range.voiceType !== 'unknown') {
      return VOICE_RANGE.detected({
        voice: VOICE_NAMES.nameInLine(range.voiceType),
        notes: `${range.lowNote}–${range.highNote}`,
      })
    }
    const count = midiHistory().length
    const n = formatPlain(count)
    return range === null
      ? VOICE_RANGE.detect(count, { n })
      : VOICE_RANGE.detectUnclear(count, { n })
  }

  return (
    <div class={`${styles.tierSelector} ${props.class ?? ''}`}>
      {/* Auto-detect button */}
      <Show when={midiHistory().length >= 10}>
        <button
          class={`${styles.tierBtn} ${styles.tierAuto}`}
          onClick={handleAutoDetect}
          title={VOICE_RANGE.detectTip}
          style={{
            width: '100%',
            'margin-bottom': '0.5rem',
            'justify-content': 'center',
            gap: '8px',
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span class={styles.tierName}>{detectLabel()}</span>
        </button>
      </Show>

      {/* A radiogroup, like the sidebar's own Strictness and Room controls.
          Six buttons whose only difference was a background tint told a
          screen reader nothing about which voice the engine was set to. */}
      <div
        class={styles.tierButtons}
        role="radiogroup"
        aria-label={VOICE_RANGE.voices}
        style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem; margin-top: 0.5rem;"
      >
        <button
          class={`${styles.tierBtn} ${styles.tierSoprano}${vocalRangePreset() === 'soprano' ? ` ${styles.tierActive}` : ''}`}
          role="radio"
          aria-checked={vocalRangePreset() === 'soprano'}
          onClick={() => setVocalRangePreset('soprano')}
          title={VOICE_RANGE.voiceTip('soprano')}
        >
          <span class={styles.tierIconWrap}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 4v16M8 8l4-4 4 4" />
              <path d="M4 12h16" />
            </svg>
          </span>
          <span class={styles.tierName}>{VOICE_NAMES.name('soprano')}</span>
        </button>

        <button
          class={`${styles.tierBtn} ${styles.tierMezzo}${vocalRangePreset() === 'mezzo-soprano' ? ` ${styles.tierActive}` : ''}`}
          role="radio"
          aria-checked={vocalRangePreset() === 'mezzo-soprano'}
          onClick={() => setVocalRangePreset('mezzo-soprano')}
          title={VOICE_RANGE.voiceTip('mezzo-soprano')}
        >
          <span class={styles.tierIconWrap}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 7v14M9 10l3-3 3 3" />
              <path d="M6 14h12" />
            </svg>
          </span>
          <span class={styles.tierName} style="font-size: 0.8rem">
            {VOICE_RANGE.mezzo}
          </span>
        </button>

        <button
          class={`${styles.tierBtn} ${styles.tierAlto}${vocalRangePreset() === 'alto' ? ` ${styles.tierActive}` : ''}`}
          role="radio"
          aria-checked={vocalRangePreset() === 'alto'}
          onClick={() => setVocalRangePreset('alto')}
          title={VOICE_RANGE.voiceTip('alto')}
        >
          <span class={styles.tierIconWrap}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 10v10M10 12l2-2 2 2" />
              <path d="M8 16h8" />
            </svg>
          </span>
          <span class={styles.tierName}>{VOICE_NAMES.name('alto')}</span>
        </button>

        <button
          class={`${styles.tierBtn} ${styles.tierTenor}${vocalRangePreset() === 'tenor' ? ` ${styles.tierActive}` : ''}`}
          role="radio"
          aria-checked={vocalRangePreset() === 'tenor'}
          onClick={() => setVocalRangePreset('tenor')}
          title={VOICE_RANGE.voiceTip('tenor')}
        >
          <span class={styles.tierIconWrap}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 14V4M10 12l2 2 2-2" />
              <path d="M8 8h8" />
            </svg>
          </span>
          <span class={styles.tierName}>{VOICE_NAMES.name('tenor')}</span>
        </button>

        <button
          class={`${styles.tierBtn} ${styles.tierBaritone}${vocalRangePreset() === 'baritone' ? ` ${styles.tierActive}` : ''}`}
          role="radio"
          aria-checked={vocalRangePreset() === 'baritone'}
          onClick={() => setVocalRangePreset('baritone')}
          title={VOICE_RANGE.voiceTip('baritone')}
        >
          <span class={styles.tierIconWrap}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 17V7M9 14l3 3 3-3" />
              <path d="M6 10h12" />
            </svg>
          </span>
          <span class={styles.tierName} style="font-size: 0.8rem">
            {VOICE_NAMES.name('baritone')}
          </span>
        </button>

        <button
          class={`${styles.tierBtn} ${styles.tierBass}${vocalRangePreset() === 'bass' ? ` ${styles.tierActive}` : ''}`}
          role="radio"
          aria-checked={vocalRangePreset() === 'bass'}
          onClick={() => setVocalRangePreset('bass')}
          title={VOICE_RANGE.voiceTip('bass')}
        >
          <span class={styles.tierIconWrap}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 20V4M8 16l4 4 4-4" />
              <path d="M4 12h16" />
            </svg>
          </span>
          <span class={styles.tierName}>{VOICE_NAMES.name('bass')}</span>
        </button>
      </div>
    </div>
  )
}
