// ============================================================
// MidiSongSelectModal — pick an imported MIDI song or a library melody
// Shared by the guitar + piano (falling-notes) song pickers.
// Shell + list items use the caller's class prefix ('gp' | 'fn').
// ============================================================

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import { MIDI_PICKER } from '@/components/shared/midi-picker.messages'
import { CloseIcon } from '@/components/shared/midi-picker-icons'
import { formatPlain } from '@/lib/i18n/format'
import { shownMelodyName } from '@/lib/saved-names'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import type { MelodyData } from '@/types'

interface MidiSongSelectModalProps {
  /** Class prefix for the modal shell + items, e.g. 'gp' or 'fn'. */
  prefix: string
  melodies: () => MelodyData[]
  savedSongs: () => SavedMidiSong[]
  selectedId: () => string | null
  onClose: () => void
  onPickMelody: (id: string) => void
  onPickSaved: (song: SavedMidiSong) => void
  onOpenTracks: (song: SavedMidiSong) => void
  onDeleteSaved: (id: string) => void
}

/** So many notes, as the list says them of a song or a melody. */
const notesOf = (count: number): string =>
  MIDI_PICKER.notes(count, { n: formatPlain(count) })

export const MidiSongSelectModal: Component<MidiSongSelectModalProps> = (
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
          <h3>{MIDI_PICKER.selectSong}</h3>
          <button
            class={`${props.prefix}-modal-close`}
            aria-label={MIDI_PICKER.close}
            onClick={() => props.onClose()}
          >
            <CloseIcon />
          </button>
        </div>
        <div class={`${props.prefix}-modal-list`}>
          <Show when={props.savedSongs().length > 0}>
            <div class={`${props.prefix}-modal-section`}>
              {MIDI_PICKER.imported}
            </div>
            <For each={props.savedSongs()}>
              {(s) => (
                <div
                  class={`${props.prefix}-modal-item ${props.prefix}-modal-item-row`}
                  classList={{
                    [`${props.prefix}-modal-active`]:
                      props.selectedId() === s.id,
                  }}
                >
                  <button
                    class={`${props.prefix}-modal-item-main`}
                    onClick={() => props.onPickSaved(s)}
                  >
                    <div class={`${props.prefix}-item-name`}>{s.name}</div>
                    <div class={`${props.prefix}-item-meta`}>
                      {MIDI_PICKER.songFacts({
                        tracks: MIDI_PICKER.songTracks(s.tracks.length),
                        notes: notesOf(
                          s.tracks.reduce((n, t) => n + t.noteCount, 0),
                        ),
                        tempo: MIDI_PICKER.tempo({ bpm: s.bpm }),
                      })}
                    </div>
                  </button>
                  <Show when={s.tracks.length > 1}>
                    <button
                      class="gp-btn gp-track-btn"
                      title={MIDI_PICKER.chooseTracks}
                      onClick={() => props.onOpenTracks(s)}
                    >
                      {MIDI_PICKER.tracks}
                    </button>
                  </Show>
                  <button
                    class={`${props.prefix}-modal-close ${props.prefix}-song-delete`}
                    title={MIDI_PICKER.removeSong}
                    onClick={() => props.onDeleteSaved(s.id)}
                  >
                    <CloseIcon />
                  </button>
                </div>
              )}
            </For>
            <div class={`${props.prefix}-modal-section`}>
              {MIDI_PICKER.library}
            </div>
          </Show>
          <For each={props.melodies()}>
            {(m: MelodyData) => (
              <button
                class={`${props.prefix}-modal-item`}
                classList={{
                  [`${props.prefix}-modal-active`]: props.selectedId() === m.id,
                }}
                onClick={() => props.onPickMelody(m.id)}
              >
                <div class={`${props.prefix}-item-name`}>
                  {shownMelodyName(m.name)}
                </div>
                <div class={`${props.prefix}-item-meta`}>
                  {MIDI_PICKER.melodyFacts({
                    notes: notesOf(m.items.length),
                    tempo: MIDI_PICKER.tempo({ bpm: m.bpm }),
                    key: m.key,
                  })}
                </div>
              </button>
            )}
          </For>
        </div>
      </div>
    </div>
  )
}
