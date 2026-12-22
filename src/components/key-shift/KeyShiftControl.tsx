// ============================================================
// KeyShiftControl — the karaoke key, in semitones
// ============================================================
//
// − and + step one semitone within ±6, and the readout goes back to the
// original key. Past ±4 the control is marked as a stretch: the engine still
// works there, but the backing starts to sound processed. The whole ±6 is
// offered and nothing is capped; the mark is the warning.
//
// "Find my key" belongs to the caller, which may apply a fit or ask for a
// voice type first. A known suggestion is shown on the button ("Try −3").
//
// Read-only (a Jam guest) shows the readout alone. A disabled reason (no
// engine on this device) disables every button and becomes its tooltip.

import type { Accessor, Component } from 'solid-js'
import { Show } from 'solid-js'
import { Crosshair, Minus, Plus } from '@/components/icons'
import { clampKeyShift, formatKeyShift, isCleanKeyShift, KEY_SHIFT_MAX, KEY_SHIFT_MIN, } from '@/lib/key-shift/key-shift'
import type { KeySuggestion } from '@/lib/key-shift/key-suggest'
import { KEY_SHIFT, KEY_SHIFT_ENGLISH } from './key-shift.messages'
import styles from './KeyShiftControl.module.css'

/** For the web's key chip, which is in English until the website's phase. */
export const KEY_SHIFT_STRETCH_NOTE = KEY_SHIFT_ENGLISH.stretched

/** A "find my key" notice, said inside a sheet instead of as a toast. */
export interface KeyShiftNotice {
  message: string
  tone: 'info' | 'success' | 'warning' | 'error'
}

/** What a host hands its key controls: the transport, the phone stage. */
export interface KeyShiftBinding {
  value: Accessor<number>
  /**
   * The key the song is played in: `value`, or 0 while Pitch Studio plays
   * the original or the engine is missing. What lights up follows this.
   */
  heard: Accessor<number>
  onChange: (value: number) => void
  keyLabel: Accessor<string | undefined>
  suggestion: Accessor<KeySuggestion | null>
  onFindKey: () => void
  disabledReason: Accessor<string | undefined>
  /**
   * "Find my key"'s last word while a sheet holds its notices (below), for
   * the sheet to show; null when there is none.
   */
  notice?: Accessor<KeyShiftNotice | null>
  /** A sheet opens (true) or shuts (false): its notices go in it meanwhile. */
  holdNotices?: (held: boolean) => void
  /** "Find my key" is waiting for the melody, or for the singer's range. */
  finding?: Accessor<boolean>
}

interface KeyShiftControlProps {
  value: number
  onChange: (value: number) => void
  /** The key the song lands on, e.g. "A major". */
  keyLabel?: string
  suggestion?: KeySuggestion | null
  onFindKey?: () => void
  readOnly?: boolean
  disabledReason?: string
  /** 'touch' is sized for a finger (the phone stage's sheet). */
  size?: 'compact' | 'touch'
}

function suggestionTitle(suggestion: KeySuggestion | null | undefined) {
  if (suggestion == null) return KEY_SHIFT.findMyKeyTip
  const { keyShift, octave } = suggestion
  const shift = { n: formatKeyShift(keyShift) }
  if (octave < 0) return KEY_SHIFT.fitsLower(keyShift, shift)
  if (octave > 0) return KEY_SHIFT.fitsHigher(keyShift, shift)
  return KEY_SHIFT.fits(keyShift, shift)
}

export const KeyShiftControl: Component<KeyShiftControlProps> = (props) => {
  const disabled = () => props.disabledReason !== undefined
  const stretch = () => !isCleanKeyShift(props.value)
  const change = (next: number) => {
    if (!disabled() && next !== props.value) props.onChange(next)
  }
  // Only worth offering while the song is somewhere else.
  const offer = () => {
    const suggestion = props.suggestion
    return suggestion != null && suggestion.keyShift !== props.value
      ? suggestion
      : null
  }
  const offeredKey = () => formatKeyShift(offer()?.keyShift ?? 0)
  const readoutLabel = () =>
    props.value === 0
      ? KEY_SHIFT.atOriginal
      : KEY_SHIFT.fromOriginal({ key: formatKeyShift(props.value) })

  return (
    <div
      class={styles.keyShift}
      role="group"
      aria-label={KEY_SHIFT.key}
      data-testid="key-shift-control"
      data-quality={stretch() ? 'stretch' : 'clean'}
      data-size={props.size ?? 'compact'}
      title={
        props.disabledReason ?? (stretch() ? KEY_SHIFT.stretched : undefined)
      }
    >
      <Show when={props.keyLabel}>
        {(label) => (
          <span class={styles.label} data-testid="key-shift-label">
            {label()}
          </span>
        )}
      </Show>
      <div class={styles.stepper}>
        <Show
          when={props.readOnly !== true}
          fallback={
            <span class={styles.value} data-testid="key-shift-value">
              {formatKeyShift(props.value)}
            </span>
          }
        >
          <button
            type="button"
            class={styles.step}
            aria-label={KEY_SHIFT.lower}
            title={props.disabledReason}
            disabled={disabled() || props.value <= KEY_SHIFT_MIN}
            onClick={() => change(clampKeyShift(props.value - 1))}
          >
            <Minus size={props.size === 'touch' ? 18 : 12} />
          </button>
          <button
            type="button"
            class={styles.value}
            data-testid="key-shift-value"
            aria-label={readoutLabel()}
            title={props.disabledReason ?? KEY_SHIFT.toOriginal}
            disabled={disabled()}
            onClick={() => change(0)}
          >
            {formatKeyShift(props.value)}
          </button>
          <button
            type="button"
            class={styles.step}
            aria-label={KEY_SHIFT.raise}
            title={props.disabledReason}
            disabled={disabled() || props.value >= KEY_SHIFT_MAX}
            onClick={() => change(clampKeyShift(props.value + 1))}
          >
            <Plus size={props.size === 'touch' ? 18 : 12} />
          </button>
        </Show>
      </div>
      <Show when={props.readOnly !== true && props.onFindKey}>
        {(onFindKey) => (
          <button
            type="button"
            class={styles.find}
            aria-label={
              offer() === null
                ? KEY_SHIFT.findMyKey
                : KEY_SHIFT.tryKeyName({ key: offeredKey() })
            }
            title={props.disabledReason ?? suggestionTitle(props.suggestion)}
            disabled={disabled()}
            onClick={() => {
              if (!disabled()) onFindKey()()
            }}
          >
            <Crosshair />
            <span>
              {offer() === null
                ? KEY_SHIFT.findMyKey
                : KEY_SHIFT.tryKey({ key: offeredKey() })}
            </span>
          </button>
        )}
      </Show>
    </div>
  )
}
