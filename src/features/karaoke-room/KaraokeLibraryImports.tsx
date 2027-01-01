// ============================================================
// The library's Stage 2: Import, the queue's rows, and New
// ============================================================
//
// Plan S8 §3, §6.4, §6.6. Where songs can be imported (KARAOKE_IMPORT),
// Import heads the library sheet, the queue's rows sit at the top of your
// songs with what each waits for and what can be done about it, and a new
// song carries a dot until it is first sung. Each imported song's menu,
// Remove from this phone, is every build's (KaraokeSongMenu.tsx).
//
// Only the library sheet's stand-ins reach this module, each a plain
// conditional on the constant, so a build without Import references none
// of it and drops it whole with the rest of Stage 2
// (apps/mercurypitch/vite.config.ts, proven by assert-bundle.mjs STAGE 2).

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import roomSheet from '@/components/room-stage/room-sheet.module.css'
import { NoteGlyph } from '@/components/room-stage/room-sheet-glyphs'
import { contactFormUrl } from '@/lib/contact-links'
import { deviceNoun } from '@/lib/device-noun'
import { againLine } from './karaoke-import-failure'
import type { ImportRow, ImportRowState } from './karaoke-import-queue'
import { importRowLine, importRows, karaokeNewSongs, removeImport, retryImport, sendingTitle, showImportGate, } from './karaoke-import-queue'
import { KARAOKE_QUEUE } from './karaoke-queue.cloud.messages'
import styles from './karaoke-room.module.css'
import { KaraokeImport } from './KaraokeImport'

/** The share a row's bar shows, or null for a row without one. */
function barOf(state: ImportRowState): number | null {
  if (state.kind === 'sending') return Math.floor(state.share * 100)
  if (state.kind === 'separating') return state.percent
  return null
}

/** What was sent and got nowhere yet costs nothing to remove. */
const REMOVABLE_WAITING: ReadonlySet<ImportRowState['kind']> = new Set([
  'waiting-turn',
  'waiting-network',
  'busy',
  'blocked',
])

/**
 * Support, asked about a song that the server lost, from the device in hand.
 * The line stays English in every language: the singer sends it, and support
 * reads it.
 */
function failedSupport(partial: boolean): string {
  return contactFormUrl(
    'support',
    partial
      ? 'The server has only part of a Karaoke song that I added.'
      : `A Karaoke song expired on the server before it reached my ${deviceNoun()}.`,
  )
}

/** A song in the import queue: what it waits for, and what can be done. */
const QueueRow: Component<{ row: ImportRow }> = (props) => {
  const state = (): ImportRowState => props.row.state
  const failed = () => {
    const now = state()
    return now.kind === 'failed' ? now.reason : null
  }
  /** Another try separates it again, and uses a song. */
  const startsOver = () => failed() === 'expired' || failed() === 'partial'
  const RemoveButton: Component = () => (
    <button
      type="button"
      class={styles.queueAction}
      onClick={() => void removeImport(props.row.sessionId)}
    >
      {KARAOKE_QUEUE.remove}
    </button>
  )
  return (
    <li
      class={styles.queueRow}
      data-testid="karaoke-queue-row"
      data-state={state().kind}
    >
      <span class={roomSheet.songArt} aria-hidden="true">
        <NoteGlyph />
      </span>
      <span class={roomSheet.songText}>
        <span class={roomSheet.songTitle}>{props.row.title}</span>
        <span class={roomSheet.songSub}>{importRowLine(state())}</span>
        <Show when={barOf(state())}>
          {(share) => (
            <span
              class={styles.queueBar}
              role="progressbar"
              aria-label={props.row.title}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={share()}
            >
              <i style={{ width: `${share()}%` }} />
            </span>
          )}
        </Show>
        <Show when={againLine(failed())}>
          {(line) => <span class={roomSheet.songSub}>{line()}</span>}
        </Show>
        <Show when={failed() !== null || REMOVABLE_WAITING.has(state().kind)}>
          <span class={styles.queueActions}>
            <Show when={startsOver()}>
              <button
                type="button"
                class={styles.queueAction}
                onClick={() => retryImport(props.row.sessionId)}
              >
                {KARAOKE_QUEUE.separateAgain}
              </button>
              <a
                class={styles.queueAction}
                href={failedSupport(failed() === 'partial')}
                target="_blank"
                rel="noopener noreferrer"
              >
                {KARAOKE_QUEUE.askSupport}
              </a>
            </Show>
            <Show
              when={
                failed() !== null && !startsOver() && failed() !== 'missing'
              }
            >
              <button
                type="button"
                class={styles.queueAction}
                onClick={() => retryImport(props.row.sessionId)}
              >
                {KARAOKE_QUEUE.tryAgain}
              </button>
            </Show>
            <Show
              when={(() => {
                const now = state()
                return now.kind === 'blocked' && !now.subscribed
              })()}
            >
              <button
                type="button"
                class={styles.queueAction}
                onClick={() => showImportGate()}
              >
                {KARAOKE_QUEUE.subscribe}
              </button>
            </Show>
            <RemoveButton />
          </span>
        </Show>
      </span>
    </li>
  )
}

/** Import, and while a song is being sent, the line that asks to wait. */
export const LibraryImportHead: Component = () => (
  <>
    <KaraokeImport />
    <Show when={sendingTitle()}>
      {(title) => (
        <p class={styles.keepOpen} role="status">
          {KARAOKE_QUEUE.keepOpen({ title: title() })}
        </p>
      )}
    </Show>
  </>
)

/** The queue's rows, newest first, at the top of your songs. */
export const LibraryQueueRows: Component = () => (
  <For each={importRows()}>{(row) => <QueueRow row={row} />}</For>
)

/** How many rows the queue shows. */
export function libraryQueueLength(): number {
  return importRows().length
}

/** The dot on a song not yet sung since it arrived. */
export const SongNewMark: Component<{ sessionId: string }> = (props) => (
  <Show when={karaokeNewSongs().includes(props.sessionId)}>
    <span class={styles.newDot}>
      <span class={roomSheet.srOnly}> {KARAOKE_QUEUE.newSong}</span>
    </span>
  </Show>
)
