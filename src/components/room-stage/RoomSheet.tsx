// ============================================================
// RoomSheet: the parts a room's sheets are made of
// ============================================================
//
// Every room of the app opens the same three sheets over its stage: its
// songs, its picture and its options. The kit's Sheet is the drawer; these
// are what stands in it: a head, groups of song rows, option rows and the
// switch. What a row says and does is its room's.

import type { Component, JSX } from 'solid-js'
import { Show } from 'solid-js'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import styles from './room-sheet.module.css'
import { CloseGlyph, NoteGlyph, OnStageGlyph } from './room-sheet-glyphs'

interface RoomSheetHeadProps {
  title: JSX.Element
  /** Absent, the sheet closes by its handle and the page behind it alone. */
  onClose?: () => void
  closeTestId?: string
}

export const RoomSheetHead: Component<RoomSheetHeadProps> = (props) => (
  <div class={styles.sheetHead}>
    <h2 class={styles.sheetTitle}>{props.title}</h2>
    <Show when={props.onClose}>
      {(close) => (
        <button
          type="button"
          class={styles.sheetClose}
          aria-label={ROOM_KIT.close}
          onClick={() => close()()}
          data-testid={props.closeTestId}
        >
          <CloseGlyph />
        </button>
      )}
    </Show>
  </div>
)

interface SongGroupProps {
  title: string
  /** Rows, each an `<li>`. */
  children: JSX.Element
  /** What stands under the list: a note, or nothing. */
  foot?: JSX.Element
}

export const SongGroup: Component<SongGroupProps> = (props) => (
  <section class={styles.group}>
    <h3 class={styles.groupTitle}>{props.title}</h3>
    <ul class={styles.songList}>{props.children}</ul>
    {props.foot}
  </section>
)

interface SongRowProps {
  title: string
  /** After the title, in its line: a dot for a new song. */
  mark?: JSX.Element
  sub?: string | null
  /** "4:06", or null for no known length. */
  length?: string | null
  /** On the stage now. */
  current?: boolean
  /** In place of the note. */
  glyph?: JSX.Element
  onPick: () => void
  testId?: string
  /** The song's id, for a test to find its row by. */
  songId?: string
  /** Beside the row: its menu. */
  children?: JSX.Element
}

export const SongRow: Component<SongRowProps> = (props) => (
  <li class={styles.songItem}>
    <button
      type="button"
      class={styles.songRow}
      classList={{ [styles.songRowCurrent]: props.current === true }}
      aria-current={props.current === true ? 'true' : undefined}
      data-testid={props.testId}
      data-session={props.songId}
      onClick={() => props.onPick()}
    >
      <span class={styles.songArt} aria-hidden="true">
        <Show
          when={props.current === true}
          fallback={props.glyph ?? <NoteGlyph />}
        >
          <OnStageGlyph />
        </Show>
      </span>
      <span class={styles.songText}>
        <span class={styles.songLine}>
          <span class={styles.songTitle}>{props.title}</span>
          {props.mark}
        </span>
        <Show when={props.sub}>
          {(line) => <span class={styles.songSub}>{line()}</span>}
        </Show>
      </span>
      <Show when={props.length}>
        {(length) => <span class={styles.songLength}>{length()}</span>}
      </Show>
    </button>
    {props.children}
  </li>
)

interface RoomSwitchProps {
  on: boolean
  label: string
  onToggle: () => void
}

export const RoomSwitch: Component<RoomSwitchProps> = (props) => (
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

interface RoomOptionRowProps {
  label: string
  sub?: string
  children: JSX.Element
}

export const RoomOptionRow: Component<RoomOptionRowProps> = (props) => (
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
