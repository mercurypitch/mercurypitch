// ============================================================
// The Karaoke room's options: the gear's sheet (plan S8 §5, D4 A)
// ============================================================
//
// Zen's header carried its own toggles (notes, text size, autoplay) over the
// lyrics. In the room they are rows with words, behind the gear, as Sing's
// options are; the stage keeps only what is used mid-song. Opening the sheet
// does not stop the song.
//
//   Lyrics   text size; the notes over the lyrics, for a song that has them
//            or can have them read from its vocal: turning them on for a
//            song without them reads them, as turning the mic on does
//            (owner, 28 Oct 2026). Absent only where no read can run (K1:
//            absent, never dead).
//   Playing  the next song by itself; the key, a step either way, back to
//            the song's own and Find my key (the stage's landscape column
//            has no room for it); the music level and its way back to
//            100% (the pill on the stage stays the everyday control).
//   More     the one option pinned beside the gear (owner, 27 Sep); the
//            songs left, where songs can be imported (Stage 2), which push
//            Settings, Karaoke; Manage songs, which pushes the studio (D8
//            A); and All settings, which pushes Settings as Sing's does.

import type { Component, JSX } from 'solid-js'
import { createEffect, For, onCleanup, Show, untrack } from 'solid-js'
import { KARAOKE_STAGE } from '@/components/karaoke-stage.messages'
import { KARAOKE_STUDIO } from '@/components/karaoke-studio.messages'
import { KEY_SHIFT } from '@/components/key-shift/key-shift.messages'
import type { KeyShiftBinding } from '@/components/key-shift/KeyShiftControl'
import { KeyShiftControl } from '@/components/key-shift/KeyShiftControl'
import { OptionSection, OptionsSheet } from '@/components/mobile/OptionsSheet'
import { ZEN_LYRICS_SIZES } from '@/features/stem-mixer/zen-navigation'
import { formatHundredths } from '@/lib/i18n/format'
import { KARAOKE_ROOM } from './karaoke-room.messages'
import styles from './karaoke-room.module.css'
import type { KaraokePinned } from './karaoke-room-store'
import { KARAOKE_LYRICS_SIZE_LABELS, karaokeLyricsSize, karaokePinned, karaokePlayNext, setKaraokeLyricsSize, setKaraokePinned, setKaraokePlayNext, } from './karaoke-room-store'

/** The choices in the "Beside the gear" list, in its order. */
const PINNED_CHOICES: readonly KaraokePinned[] = [
  'none',
  'lyrics-size',
  'notes',
  'play-next',
]

const isPinnedChoice = (value: string): value is KaraokePinned =>
  PINNED_CHOICES.some((choice) => choice === value)

const Switch: Component<{
  on: boolean
  label: string
  onToggle: () => void
}> = (props) => (
  <button
    type="button"
    classList={{ [styles.switch]: true, [styles.switchOn]: props.on }}
    role="switch"
    aria-checked={props.on}
    aria-label={props.label}
    onClick={() => props.onToggle()}
  >
    <i />
  </button>
)

const Row: Component<{
  label: string
  sub?: string
  children: JSX.Element
}> = (props) => (
  <div class={styles.optionRow}>
    <span class={styles.optionText}>
      <span class={styles.optionLabel}>{props.label}</span>
      <Show when={props.sub}>
        {(sub) => <span class={styles.optionSub}>{sub()}</span>}
      </Show>
    </span>
    <span class={styles.optionControl}>{props.children}</span>
  </div>
)

/** The notes over the lyrics, as the room has them for the song on stage. */
export interface KaraokeNotesOption {
  /** The song has its notes, or a read can give it them. */
  offered: () => boolean
  /** The notes are on screen, or on their way. */
  on: () => boolean
  /** The song has its notes already. */
  has: () => boolean
  /** The notes are being read from the vocal. */
  finding: () => boolean
  /** How far the read has got, 0 to 100. */
  progress: () => number
  toggle: () => void
}

/** What the notes row says under its name. */
export function notesRowSub(notes: KaraokeNotesOption): string {
  if (notes.finding()) {
    return KARAOKE_STAGE.findingNotes({
      percent: formatHundredths(Math.round(notes.progress())),
    })
  }
  return notes.has() ? KARAOKE_ROOM.hasNotes : KARAOKE_ROOM.readsNotes
}

interface KaraokeRoomOptionsProps {
  isOpen: boolean
  close: () => void
  /** The notes over the lyrics for the song on the stage. */
  notes: KaraokeNotesOption
  /** The music level as a share of the shipped level, or null for none yet. */
  musicPercent: () => number | null
  onResetMusicLevel: () => void
  onAllSettings: () => void
  /** "Songs this month: 18 of 20 left", or null for no row (Stage 2 only). */
  songsRow?: () => { label: string; value: string } | null
  /** The songs row's tap: Settings, Karaoke. */
  onSongs?: () => void
  /** Open the studio. Absent where nothing can: the row is then not drawn. */
  onManageSongs?: () => void
  /** The singer's key, once the mixer has handed it over (else no row). */
  keyControl?: () => KeyShiftBinding | null
}

export const KaraokeRoomOptions: Component<KaraokeRoomOptionsProps> = (
  props,
) => {
  // Open, the sheet holds Find my key's notices and says them in the key
  // row: a toast would sit over the sheet. The hold follows the key that is
  // there now, since songs change under an open sheet and each song's mixer
  // brings its own: the old one lets go, the new one holds. Let go as the
  // sheet shuts, and as the room goes with it open.
  createEffect(() => {
    const key = props.keyControl?.() ?? null
    if (key === null || !props.isOpen) return
    untrack(() => key.holdNotices?.(true))
    onCleanup(() => key.holdNotices?.(false))
  })

  return (
    <OptionsSheet
      isOpen={props.isOpen}
      close={() => props.close()}
      ariaLabel={KARAOKE_ROOM.options}
    >
      <div class={styles.options} data-testid="karaoke-options">
        <div class={styles.sheetHead}>
          <h2 class={styles.sheetTitle}>{KARAOKE_ROOM.options}</h2>
        </div>

        <OptionSection label={KARAOKE_ROOM.lyrics}>
          <Row label={KARAOKE_ROOM.textSize}>
            <span
              class={styles.segments}
              role="group"
              aria-label={KARAOKE_ROOM.textSize}
            >
              <For each={ZEN_LYRICS_SIZES}>
                {(size) => (
                  <button
                    type="button"
                    classList={{
                      [styles.segment]: true,
                      [styles.segmentOn]: karaokeLyricsSize() === size,
                    }}
                    aria-pressed={karaokeLyricsSize() === size}
                    onClick={() => setKaraokeLyricsSize(size)}
                  >
                    {KARAOKE_LYRICS_SIZE_LABELS[size]}
                  </button>
                )}
              </For>
            </span>
          </Row>
          <Show when={props.notes.offered()}>
            <Row label={KARAOKE_ROOM.showNotes} sub={notesRowSub(props.notes)}>
              <Switch
                on={props.notes.on()}
                label={KARAOKE_ROOM.showNotes}
                onToggle={() => props.notes.toggle()}
              />
            </Row>
          </Show>
        </OptionSection>

        <OptionSection label={KARAOKE_ROOM.playing}>
          <Row label={KARAOKE_ROOM.playNext}>
            <Switch
              on={karaokePlayNext()}
              label={KARAOKE_ROOM.playNext}
              onToggle={() => setKaraokePlayNext(!karaokePlayNext())}
            />
          </Row>
          <Show when={props.keyControl?.()}>
            {(key) => (
              <div class={styles.keyRow}>
                <span class={styles.optionText}>
                  <span class={styles.optionLabel}>{KEY_SHIFT.key}</span>
                  <span class={styles.optionSub}>{KARAOKE_ROOM.keyHint}</span>
                </span>
                <KeyShiftControl
                  value={key().value()}
                  onChange={key().onChange}
                  keyLabel={key().keyLabel()}
                  suggestion={key().suggestion()}
                  onFindKey={key().onFindKey}
                  disabledReason={key().disabledReason()}
                  size="touch"
                />
                <p
                  class={styles.keyStatus}
                  role="status"
                  data-testid="karaoke-options-key-status"
                >
                  {key().notice?.()?.message ?? ''}
                </p>
              </div>
            )}
          </Show>
          <Show when={props.musicPercent()}>
            {(percent) => (
              <Row
                label={KARAOKE_STAGE.musicLevel}
                sub={KARAOKE_ROOM.musicLevelHint}
              >
                <span class={styles.optionValue}>
                  {formatHundredths(percent())}
                </span>
                <button
                  type="button"
                  class={styles.optionButton}
                  aria-label={KARAOKE_ROOM.resetMusic}
                  disabled={percent() === 100}
                  onClick={() => props.onResetMusicLevel()}
                >
                  {KARAOKE_ROOM.reset}
                </button>
              </Row>
            )}
          </Show>
        </OptionSection>

        <OptionSection label={KARAOKE_STUDIO.more}>
          <Row
            label={KARAOKE_ROOM.besideGear}
            sub={KARAOKE_ROOM.besideGearHint}
          >
            <select
              class={`dropdown-select-style ${styles.optionSelect}`}
              aria-label={KARAOKE_ROOM.besideGear}
              value={karaokePinned()}
              onChange={(event) => {
                const value = event.currentTarget.value
                if (isPinnedChoice(value)) setKaraokePinned(value)
              }}
            >
              <For each={PINNED_CHOICES}>
                {(choice) => (
                  <option value={choice}>{KARAOKE_ROOM.pinned(choice)}</option>
                )}
              </For>
            </select>
          </Row>
          <Show when={props.songsRow?.()}>
            {(songs) => (
              <Row label={songs().label}>
                <button
                  type="button"
                  class={styles.optionButton}
                  aria-label={KARAOKE_ROOM.songsLeft(songs())}
                  onClick={() => {
                    props.close()
                    props.onSongs?.()
                  }}
                >
                  {songs().value}
                </button>
              </Row>
            )}
          </Show>
          <Show when={props.onManageSongs !== undefined}>
            <Row
              label={KARAOKE_ROOM.manageSongs}
              sub={KARAOKE_ROOM.manageSongsHint}
            >
              <button
                type="button"
                class={styles.optionButton}
                aria-label={KARAOKE_ROOM.manageSongs}
                onClick={() => {
                  props.close()
                  props.onManageSongs?.()
                }}
              >
                {KARAOKE_ROOM.open}
              </button>
            </Row>
          </Show>
          <Row label={KARAOKE_ROOM.allSettings}>
            <button
              type="button"
              class={styles.optionButton}
              aria-label={KARAOKE_ROOM.openAllSettings}
              onClick={() => {
                props.close()
                props.onAllSettings()
              }}
            >
              {KARAOKE_ROOM.open}
            </button>
          </Row>
        </OptionSection>
      </div>
    </OptionsSheet>
  )
}
