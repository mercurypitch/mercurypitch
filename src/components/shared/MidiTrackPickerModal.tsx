// ============================================================
// MidiTrackPickerModal — choose which MIDI track to score / hear
// Shared by the guitar + piano (falling-notes) song pickers.
// ============================================================

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import { MIDI_PICKER } from '@/components/shared/midi-picker.messages'
import { CloseIcon } from '@/components/shared/midi-picker-icons'
import { formatPlain } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { MidiSongTrack } from '@/lib/midi-song'
import { isPercussionMidiSongTrack } from '@/lib/midi-song'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import styles from './MidiTrackPickerModal.module.css'

interface MidiTrackPickerModalProps {
  song: () => SavedMidiSong
  /** Class prefix for the modal shell, e.g. 'gp' or 'fn'. */
  prefix: string
  /** Radio group name (must be unique per feature). */
  radioName: string
  pendingScoreId: () => string
  setPendingScoreId: (id: string) => void
  pendingBackingIds: () => Set<string>
  setPendingBackingIds: (ids: Set<string>) => void
  onApply: () => void
  onClose: () => void
  hideBacking?: boolean
  scoreHint?: string
}

export const MidiTrackPickerModal: Component<MidiTrackPickerModalProps> = (
  props,
) => {
  return (
    <div
      class={`${props.prefix}-modal-overlay`}
      onClick={() => props.onClose()}
    >
      <div
        class={`${props.prefix}-modal-content`}
        onClick={(e) => e.stopPropagation()}
      >
        <div class={`${props.prefix}-modal-header`}>
          <h3>{MIDI_PICKER.chooseTracksFor({ song: props.song().name })}</h3>
          <button
            class={`${props.prefix}-modal-close`}
            aria-label={MIDI_PICKER.close}
            onClick={() => props.onClose()}
          >
            <CloseIcon />
          </button>
        </div>
        <div class={styles.trackLegend}>
          <span>
            {withSlots(MIDI_PICKER.explained(slots('word', 'what')), {
              word: () => <strong>{MIDI_PICKER.score}</strong>,
              what: () =>
                props.scoreHint ??
                (props.hideBacking === true
                  ? MIDI_PICKER.scoreSing
                  : MIDI_PICKER.scorePlay),
            })}
          </span>
          <Show when={props.hideBacking !== true}>
            <span>
              {withSlots(MIDI_PICKER.explained(slots('word', 'what')), {
                word: () => <strong>{MIDI_PICKER.hear}</strong>,
                what: () => MIDI_PICKER.hearBacking,
              })}
            </span>
          </Show>
        </div>
        <div class={`${props.prefix}-modal-list`}>
          <For each={props.song().tracks}>
            {(t: MidiSongTrack) => (
              <div class={styles.trackRow}>
                <label class={styles.trackScore}>
                  <input
                    type="radio"
                    name={props.radioName}
                    checked={props.pendingScoreId() === t.id}
                    onChange={() => props.setPendingScoreId(t.id)}
                    disabled={isPercussionMidiSongTrack(t)}
                  />
                  {isPercussionMidiSongTrack(t)
                    ? MIDI_PICKER.drums
                    : MIDI_PICKER.score}
                </label>
                <Show when={props.hideBacking !== true}>
                  <label
                    class={styles.trackHear}
                    classList={{
                      [styles.trackHearDisabled]:
                        props.pendingScoreId() === t.id ||
                        isPercussionMidiSongTrack(t),
                    }}
                  >
                    <input
                      type="checkbox"
                      disabled={
                        props.pendingScoreId() === t.id ||
                        isPercussionMidiSongTrack(t)
                      }
                      checked={
                        !isPercussionMidiSongTrack(t) &&
                        props.pendingScoreId() !== t.id &&
                        props.pendingBackingIds().has(t.id)
                      }
                      onChange={(e) => {
                        const next = new Set(props.pendingBackingIds())
                        if (e.currentTarget.checked) next.add(t.id)
                        else next.delete(t.id)
                        props.setPendingBackingIds(next)
                      }}
                    />
                    {isPercussionMidiSongTrack(t)
                      ? MIDI_PICKER.preserved
                      : MIDI_PICKER.hear}
                  </label>
                </Show>
                <div class={styles.trackInfo}>
                  <div class={styles.trackName}>{t.name}</div>
                  <div class={styles.trackMeta}>
                    {isPercussionMidiSongTrack(t)
                      ? MIDI_PICKER.trackHits(t.noteCount, {
                          instrument: t.instrumentName,
                          n: formatPlain(t.noteCount),
                        })
                      : MIDI_PICKER.trackNotes(t.noteCount, {
                          instrument: t.instrumentName,
                          n: formatPlain(t.noteCount),
                        })}
                  </div>
                </div>
              </div>
            )}
          </For>
        </div>
        <div class={styles.trackActions}>
          <button
            class={styles.trackBtn}
            onClick={() => props.onApply()}
            disabled={props.pendingScoreId() === ''}
          >
            {MIDI_PICKER.loadSong}
          </button>
        </div>
      </div>
    </div>
  )
}
