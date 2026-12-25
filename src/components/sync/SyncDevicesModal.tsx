// ── SyncDevicesModal ─────────────────────────────────────────────────
// Moving songs between two of one person's devices, over the local
// network — the user-facing half of docs/plans/device-sync.md Phase 5.
//
// The receiving device shows a code; the sending device types it. Same
// shape as inviting somebody to a jam room, because it uses the same
// rooms — but this modal never touches the microphone, playback or any
// other room furniture. Once connected, the sender pushes songs one at a
// time; every finished transfer reports its real size, time and speed,
// which are exactly the numbers the plan wants measured per device.

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, For, onMount, Show, } from 'solid-js'
import { Portal } from 'solid-js/web'
import { QrCode } from '@/components/QrCode'
import { needsSongIdentity, repairMissingSongIdentities, songIdentityUnavailable, } from '@/db/services/song-identity-service'
import { formatBytes } from '@/lib/fetch-progress'
import { formatFixed } from '@/lib/i18n/format'
import { jamSignalingIsMocked } from '@/lib/jam/signaling'
import { isCompleteRoomCode, normalizeRoomCode, ROOM_CODE_LENGTH, } from '@/lib/room-code'
import { shownGroupName, shownSongName } from '@/lib/saved-names'
import { syncFailureLine, syncTitle } from '@/lib/sync/sync-words'
import { useFocusTrap } from '@/lib/use-focus-trap'
// From uvr-store, NOT app-store, although app-store re-exports it: this
// modal is lazy-loaded by the standalone Karaoke Night page, and its
// import closure must never reach the app ENTRY chunk — executing the
// entry RENDERS the app into that page's #root the moment the sync door
// opens, leaving the app's tab bar stacked under the karaoke stage
// (which is how it shipped; found on a real phone, 2026-08-14).
// Importing from the module that DEFINES a thing keeps this graph to
// stores the build can color independently of the app shell.
import type { SyncTransfer } from '@/stores/sync-store'
import { clearFinishedTransfers, enqueueSongs, estimatePackedBytes, isLiveTransfer, sendSongToPeer, startSyncReceive, startSyncSend, stopQueue, stopSync, syncBusy, syncError, syncOwnRoom, syncPeerLabel, syncPeerRoom, syncPeerSongs, syncQueue, syncRole, syncRoomId, syncState, syncTransfers, takeSyncCodeToJoin, } from '@/stores/sync-store'
import type { UvrSession } from '@/stores/uvr-store'
import { getAllUvrSessionsReactive, getGroupsReactive, } from '@/stores/uvr-store'
import { DeviceSync } from '../icons'
import { SYNC_DEVICES } from './sync-devices.messages'
import styles from './SyncDevicesModal.module.css'

type SyncMode = 'choose' | 'receive' | 'send'

interface SyncDevicesModalProps {
  /** Jump straight to sending this song, from a song card's Send button. */
  initialSessionId?: string
  onClose: () => void
}

/** A size, a time and a speed keep their unit on their line (no-break space). */
function mb(bytes: number): string {
  const value = bytes / (1024 * 1024)
  return `${value >= 10 ? Math.round(value) : formatFixed(value, 1)}\u00a0MB`
}

/** A song's name as its row shows it, or undefined for one with none. */
function titleOf({ originalFile }: UvrSession): string | undefined {
  return originalFile === undefined
    ? undefined
    : shownSongName(originalFile.name)
}

/**
 * The URL a phone lands on when it scans the receiving device's screen.
 *
 * Built from the running origin rather than a constant, so a code shown
 * on dev pairs with dev and one shown on a preview pairs with that
 * preview -- scanning a TV and being sent to production would look like
 * the feature simply not working.
 */
function syncLinkFor(code: string): string {
  return `${window.location.origin}${window.location.pathname}#/sync:${code}`
}

function transferStateLabel(t: SyncTransfer): string {
  const pct = Math.round(t.ratio * 100)
  switch (t.status) {
    case 'packing':
      return SYNC_DEVICES.packing({ pct })
    case 'preparing':
      // No percentage: this side is told a song is being packed, not how
      // far along it is. "This can take a minute" is the part somebody
      // watching a still screen actually needs.
      return SYNC_DEVICES.preparing
    case 'transferring':
      return SYNC_DEVICES.transferring({
        state:
          t.direction === 'out' ? SYNC_DEVICES.sending : SYNC_DEVICES.receiving,
        pct,
      })
    case 'done':
      return t.direction === 'out' ? SYNC_DEVICES.sent : SYNC_DEVICES.received
    case 'already':
      return t.direction === 'out'
        ? SYNC_DEVICES.alreadyOut
        : SYNC_DEVICES.alreadyIn
    case 'failed':
      return SYNC_DEVICES.failed
  }
}

/** "11.2 MB in 4.8 s, 2.3 MB/s", once a transfer has numbers to show. */
function transferNumbers(t: SyncTransfer): string | null {
  if (t.status !== 'done' || t.elapsedMs === undefined) return null
  const seconds = formatFixed(t.elapsedMs / 1000, 1)
  const speed = formatFixed(t.mbps ?? 0, 1)
  return SYNC_DEVICES.numbers({
    size: mb(t.bytes),
    time: `${seconds}\u00a0s`,
    speed: `${speed}\u00a0MB/s`,
  })
}

/**
 * The receiving device's own room for songs, in one run of text: what is
 * free, the most it allows the app when it says so, and a word when that is
 * little.
 */
function ownRoomLine(room: { freeBytes: number; quota: number }): string {
  const free = formatBytes(room.freeBytes)
  const line =
    room.quota > 0
      ? SYNC_DEVICES.ownRoomOf({ free, quota: formatBytes(room.quota) })
      : SYNC_DEVICES.ownRoom({ free })
  return room.freeBytes < 20 * 1024 * 1024
    ? `${line} ${SYNC_DEVICES.ownRoomLow}`
    : line
}

export const SyncDevicesModal: Component<SyncDevicesModalProps> = (props) => {
  // A code that arrived by QR skips the chooser entirely: somebody who
  // has just pointed a camera at a screen has already said what they want
  // to do, and asking them to pick "Send songs" and retype the code is
  // undoing the thing the QR was for.
  const scanned = takeSyncCodeToJoin()
  // Reopening over a live session lands on the screen it was closed on
  // (syncRole), not on a chooser offering to start a second one.
  const [mode, setMode] = createSignal<SyncMode>(
    scanned !== null || props.initialSessionId !== undefined
      ? 'send'
      : (syncRole() ?? 'choose'),
  )
  const [joinCode, setJoinCode] = createSignal(scanned ?? '')
  const [joining, setJoining] = createSignal(false)
  /** Songs ticked for sending. Empty means "nothing chosen yet". */
  const [picked, setPicked] = createSignal<Set<string>>(new Set())
  /**
   * Which group the list is showing, or null for everything.
   *
   * This is what "send a playlist" is. Groups already exist and every
   * song already carries one, so filtering the list to a group and
   * pressing Select all sends that group — no new concept, no new
   * storage, and it reads the same as picking songs by hand.
   */
  const [groupFilter, setGroupFilter] = createSignal<string | null>(null)
  let dialogRef: HTMLDivElement | undefined
  // The song this modal was opened for is sent exactly once, on the first
  // connect — not again after every reconnect wobble.
  let initialSent = false

  // Hiding, not ending: what happens to the session is sync-store's
  // call (registerSyncUiLifecycle) — a connected pair stays alive behind
  // the corner chip, a half-opened one is torn down. REQ-SYNC-030.
  const close = (): void => {
    props.onClose()
  }

  // The one deliberate way to end the pairing — the X above only hides.
  const disconnect = (): void => {
    stopSync()
    setMode('choose')
  }

  useFocusTrap(() => dialogRef, {
    isOpen: () => true,
    onClose: close,
  })

  onMount(() => {
    // Guarded on idle: reopening the dialog over a live receiving
    // session must not open a second room beside it.
    if (
      mode() === 'receive' &&
      syncState() === 'idle' &&
      !jamSignalingIsMocked()
    )
      void startSyncReceive()
    // A code from a link or QR pre-fills the field and lands on the send
    // screen, but it does NOT connect on its own: connecting announces this
    // device (its label, free space and the hashes of its songs) to the
    // room and opens it to songs the peer pushes. Opening a URL is not
    // consent to any of that, so the pairing waits for a deliberate tap on
    // Connect — which a real QR scan is one tap away from anyway.
  })

  const enterReceive = (): void => {
    setMode('receive')
    void startSyncReceive()
  }

  const join = (): void => {
    const code = normalizeRoomCode(joinCode())
    if (code === '' || joining()) return
    setJoining(true)
    void startSyncSend(code).finally(() => setJoining(false))
  }

  createEffect(() => {
    if (
      syncState() === 'connected' &&
      !initialSent &&
      props.initialSessionId !== undefined
    ) {
      initialSent = true
      // Queued, not sent directly: `sendSongToPeer` refuses outright
      // while anything else is in flight, and this one-shot has nowhere
      // to put that refusal — no row, no message, no retry, so the song
      // the user explicitly asked for would vanish. The queue waits.
      enqueueSongs([props.initialSessionId])
    }
  })

  /**
   * Whether a song of this size would be refused over there.
   *
   * Only ever true on a KNOWN shortage: a device that will not report its
   * quota must not have every song greyed out. Passing 0 asks the same
   * question about the device rather than about a song.
   *
   * Declared HERE, above every memo that calls it, and that placement is
   * load-bearing. `createMemo` runs its body immediately, so a memo that
   * reaches down the file to a `const` arrow declared later hits its
   * temporal dead zone the moment the first song makes the memo call it —
   * which is to say on every device that has something to send, and on no
   * device that does not.
   */
  const tooBigForPeer = (bytes: number): boolean => {
    const room = syncPeerRoom()
    return room !== null && bytes > 0 && room.freeBytes < bytes
  }

  /**
   * Whether that song is already over there — because the far device's
   * hello said so (REQ-SYNC-034), or because it was sent (or declined as
   * a duplicate) in THIS session: the hello's set never refreshes
   * between sends, and without the second half "Select missing" would
   * re-pick every song the batch just delivered. False when nothing is
   * known — an older build's silence must not mark anything. Declared up
   * here with tooBigForPeer, and for the same TDZ reason: memos below
   * call it as they are made.
   */
  const peerHeld = createMemo(
    () => {
      const held = new Set(syncPeerSongs() ?? [])
      for (const t of syncTransfers()) {
        if (t.status === 'done' || t.status === 'already') held.add(t.fileHash)
      }
      return held
    },
    undefined,
    {
      // `syncTransfers` is republished on every 16KB chunk, and this memo
      // feeds the send list's sort. Without an equality check the whole
      // library re-sorted thousands of times per song — and a row whose
      // transfer had just finished slid out from under a tapping finger.
      equals: (a, b) =>
        a.size === b.size && [...a].every((hash) => b.has(hash)),
    },
  )

  const peerHas = (session: UvrSession): boolean =>
    peerHeld().has(session.fileHash ?? '')

  /** True when the far device has less room than a typical song needs. */
  const lowOnRoom = (): boolean => {
    const room = syncPeerRoom()
    return room !== null && room.freeBytes < 20 * 1024 * 1024
  }

  /** A song other devices can recognize: it has its content hash. */
  const named = (s: UvrSession): boolean =>
    s.fileHash !== undefined && s.fileHash !== ''

  /**
   * The songs the list shows: every finished song with a hash, and every
   * one still without (song-identity-service.ts names those in the
   * background). A song without used to be left out with no word, so a
   * library of them read as an empty screen with nothing to explain it.
   */
  const listable = (s: UvrSession): boolean =>
    s.status === 'completed' && (named(s) || needsSongIdentity(s))

  // Each visit to the send list gives songs a read that failed another try.
  createEffect(() => {
    if (mode() === 'send' && syncState() === 'connected') {
      void repairMissingSongIdentities()
    }
  })

  const sendable = createMemo<UvrSession[]>(() => {
    const group = groupFilter()
    // Read here, in the memo's own scope, rather than from inside the
    // comparator: the sort runs synchronously either way, but a
    // comparator that reads reactivity reads as if it might not.
    const held = peerHeld()
    const out = (s: UvrSession): number =>
      !named(s) || tooBigForPeer(estimatePackedBytes(s)) ? 1 : 0
    return getAllUvrSessionsReactive()
      .filter(listable)
      .filter((s) => group === null || s.groupId === group)
      .sort((a, b) => {
        // Songs that cannot go over there sink to the bottom, so the
        // list reads as "these will fit" rather than as a minefield.
        const aFits = out(a)
        const bFits = out(b)
        if (aFits !== bFits) return aFits - bFits
        // Among those, the ones already over there sink below the ones
        // that are missing — the list leads with what a send is FOR.
        const aHeld = held.has(a.fileHash ?? '') ? 1 : 0
        const bHeld = held.has(b.fileHash ?? '') ? 1 : 0
        if (aHeld !== bHeld) return aHeld - bHeld
        return b.createdAt - a.createdAt
      })
  })

  /** Only the groups that actually contain something sendable. */
  const groupsWithSongs = createMemo(() => {
    const all = getAllUvrSessionsReactive().filter(listable)
    return getGroupsReactive().filter((g) =>
      all.some((s) => s.groupId === g.id),
    )
  })

  const fits = (session: UvrSession): boolean =>
    !tooBigForPeer(estimatePackedBytes(session))

  /** Whether this song can be sent now: named, and small enough. */
  const canSend = (session: UvrSession): boolean =>
    named(session) && fits(session)

  /** Why a song without its hash cannot be sent yet. */
  const unnamedNote = (session: UvrSession): string =>
    songIdentityUnavailable(session.sessionId)
      ? SYNC_DEVICES.noAudio
      : SYNC_DEVICES.gettingReady

  const pickable = createMemo(() => sendable().filter(canSend))

  /**
   * What "Select all" actually selects: the songs not already over
   * there. Every row stays individually sendable (a torn copy over
   * there is repaired only by a resend, REQ-SYNC-028); being skipped by
   * the bulk action is all that "already there" costs a song. When
   * nothing is known or held, this is simply everything — and the label
   * below says which of the two it is.
   */
  const selectTargets = createMemo(() => pickable().filter((s) => !peerHas(s)))

  const togglePick = (sessionId: string): void => {
    setPicked((current) => {
      const next = new Set(current)
      if (next.has(sessionId)) next.delete(sessionId)
      else next.add(sessionId)
      return next
    })
  }

  const pickedSessions = createMemo(() =>
    pickable().filter((s) => picked().has(s.sessionId)),
  )

  const pickedBytes = createMemo(() =>
    pickedSessions().reduce((n, s) => n + estimatePackedBytes(s), 0),
  )

  const allPicked = (): boolean =>
    selectTargets().length > 0 &&
    selectTargets().every((s) => picked().has(s.sessionId))

  const toggleAll = (): void => {
    setPicked(
      allPicked()
        ? new Set<string>()
        : new Set(selectTargets().map((s) => s.sessionId)),
    )
  }

  /**
   * Whether the whole selection would fit over there, checked once.
   *
   * Per song is not enough: a device with room for two of six accepts two
   * and then refuses four, one at a time, each with its own error.
   */
  const selectionTooBig = (): boolean => tooBigForPeer(pickedBytes())

  const sendPicked = (): void => {
    const ids = pickedSessions().map((s) => s.sessionId)
    if (ids.length === 0) return
    enqueueSongs(ids)
    setPicked(new Set<string>())
  }

  const connected = () => syncState() === 'connected'

  /** The other device by the name it gave, or as another device. */
  const peerName = (): string => syncPeerLabel() ?? SYNC_DEVICES.anotherDevice

  const receiveStatus = (): string => {
    if (connected()) return SYNC_DEVICES.connected({ device: peerName() })
    if (syncState() === 'waiting') return SYNC_DEVICES.waiting
    // Idle with no code means the session ended before it started; the
    // reason is already in syncError, so do not claim to be opening one.
    if (syncState() === 'idle') return SYNC_DEVICES.notOpen
    return SYNC_DEVICES.opening
  }

  /** Connected, on the sending device: the other one, and its room when known. */
  const peerRoomLine = (): string => {
    const room = syncPeerRoom()
    return room === null
      ? SYNC_DEVICES.connected({ device: peerName() })
      : SYNC_DEVICES.connectedFree({
          device: peerName(),
          free: formatBytes(room.freeBytes),
        })
  }

  /** Over the song list: all of them, or the ones not over there yet. */
  const selectLabel = (): string => {
    const select =
      selectTargets().length === pickable().length
        ? SYNC_DEVICES.selectAll
        : SYNC_DEVICES.selectMissing
    return groupFilter() === null
      ? select
      : SYNC_DEVICES.selectInGroup({ select })
  }

  return (
    <Portal>
      {/* No click-to-close on the backdrop, deliberately (REQ-SYNC-031):
          a stray tap outside used to end the session and abort whatever
          was in flight. Closing is the X or Escape — and even those only
          hide a connected session. */}
      <div class={styles.overlay}>
        <div
          ref={dialogRef}
          class={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-label={SYNC_DEVICES.title}
          data-testid="sync-modal"
        >
          <div class={styles.header}>
            <h3>{SYNC_DEVICES.title}</h3>
            <div class={styles.headerActions}>
              <Show when={syncState() !== 'idle'}>
                <button
                  type="button"
                  class={styles.headerAction}
                  onClick={disconnect}
                  data-testid="sync-disconnect"
                >
                  {SYNC_DEVICES.disconnect}
                </button>
              </Show>
              <button
                type="button"
                class={styles.close}
                onClick={close}
                aria-label={SYNC_DEVICES.close}
              >
                &times;
              </button>
            </div>
          </div>

          <div class={styles.body}>
            {/* A preview build has no room server, and the mock invents
                peers that no song can actually reach. Saying so is the
                only honest thing to show: a code that can never be
                answered looks exactly like a broken feature. */}
            <Show when={jamSignalingIsMocked()}>
              <p class={styles.hint}>{SYNC_DEVICES.previewBuild}</p>
            </Show>

            <Show when={mode() === 'choose' && !jamSignalingIsMocked()}>
              <div class={styles.choices}>
                <button
                  type="button"
                  class={styles.choice}
                  onClick={enterReceive}
                  data-testid="sync-choose-receive"
                >
                  <span class={styles.choiceIcon}>
                    <DeviceSync size={28} />
                  </span>
                  <span>
                    <strong>{SYNC_DEVICES.receiveName}</strong>
                    <span>{SYNC_DEVICES.receiveLine}</span>
                  </span>
                </button>
                <button
                  type="button"
                  class={styles.choice}
                  onClick={() => setMode('send')}
                  data-testid="sync-choose-send"
                >
                  <span class={styles.choiceIcon}>
                    <DeviceSync size={28} />
                  </span>
                  <span>
                    <strong>{SYNC_DEVICES.sendName}</strong>
                    <span>{SYNC_DEVICES.sendLine}</span>
                  </span>
                </button>
              </div>
              <p class={styles.hint}>{SYNC_DEVICES.sameWifi}</p>
            </Show>

            <Show when={mode() === 'receive' && !jamSignalingIsMocked()}>
              <Show
                when={syncRoomId()}
                fallback={
                  <>
                    <p class={styles.status}>{receiveStatus()}</p>
                    {/* A session that never opened leaves nothing on
                        screen to act on. Without this the only way out is
                        closing the modal, which is not obviously a retry. */}
                    <Show when={syncState() === 'idle'}>
                      <button
                        type="button"
                        class={styles.btn}
                        onClick={enterReceive}
                      >
                        {SYNC_DEVICES.tryAgain}
                      </button>
                    </Show>
                  </>
                }
              >
                {(code) => (
                  <>
                    <div class={styles.pairing}>
                      <code class={styles.code} data-testid="sync-room-code">
                        {code()}
                      </code>
                      {/* The device showing this is the one that cannot
                          type; the phone pointing at it can. Scanning
                          carries the code across without anyone reading
                          eight characters off a screen from the sofa. */}
                      <div class={styles.qr}>
                        <QrCode
                          value={syncLinkFor(code())}
                          size={168}
                          label={SYNC_DEVICES.scanName}
                        />
                        <span class={styles.qrHint}>
                          {SYNC_DEVICES.scanHint}
                        </span>
                      </div>
                    </div>
                    <p
                      class={`${styles.status} ${connected() ? styles.statusConnected : ''}`}
                    >
                      {receiveStatus()}
                    </p>
                    <Show when={!connected()}>
                      <p class={styles.hint}>{SYNC_DEVICES.receiveHint}</p>
                    </Show>
                    {/* This device's own allowance, said plainly on the
                        screen that is about to receive songs. A TV in
                        testing allowed 16 MB in total, and the only sign
                        was a stem that would not save at the very end. */}
                    <Show when={syncOwnRoom()}>
                      {(room) => (
                        <p
                          class={
                            room().freeBytes < 20 * 1024 * 1024
                              ? styles.warn
                              : styles.hint
                          }
                        >
                          {ownRoomLine(room())}
                        </p>
                      )}
                    </Show>
                  </>
                )}
              </Show>
            </Show>

            <Show when={mode() === 'send' && !jamSignalingIsMocked()}>
              <Show
                when={connected()}
                fallback={
                  <>
                    <div class={styles.joinRow}>
                      <input
                        class={styles.joinInput}
                        type="text"
                        data-testid="sync-join-input"
                        placeholder={SYNC_DEVICES.codeHint}
                        value={joinCode()}
                        maxLength={ROOM_CODE_LENGTH}
                        autocapitalize="characters"
                        autocomplete="off"
                        spellcheck={false}
                        onInput={(e) => {
                          // Normalized as it is typed, not at submit: a
                          // room id is a case-sensitive Durable Object
                          // name, so a lowercase code opens a different,
                          // empty room instead of failing. Rewriting the
                          // field also shows the person what will be
                          // sent.
                          const code = normalizeRoomCode(e.currentTarget.value)
                          e.currentTarget.value = code
                          setJoinCode(code)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') join()
                        }}
                      />
                      <button
                        type="button"
                        class={styles.btn}
                        disabled={!isCompleteRoomCode(joinCode()) || joining()}
                        onClick={join}
                        data-testid="sync-join-submit"
                      >
                        {joining() || syncState() === 'starting'
                          ? SYNC_DEVICES.connecting
                          : SYNC_DEVICES.connect}
                      </button>
                    </div>
                    <p class={styles.hint}>{SYNC_DEVICES.sendHint}</p>
                    <Show when={syncState() === 'waiting'}>
                      <p class={styles.status}>
                        {SYNC_DEVICES.connectingOther}
                      </p>
                    </Show>
                  </>
                }
              >
                <p class={`${styles.status} ${styles.statusConnected}`}>
                  {peerRoomLine()}
                </p>
                {/* Said before anything is chosen, because the failure this
                    answers is a song that packs for minutes and then cannot
                    land: a TV in testing allowed 16 MB in total. */}
                <Show when={tooBigForPeer(0) === false && lowOnRoom()}>
                  <p class={styles.warn}>{SYNC_DEVICES.nearlyFull}</p>
                </Show>
                {/* A group IS the playlist. Filtering to one and pressing
                    Select all is "send this playlist", with no new
                    concept and nothing new to store. */}
                <Show when={groupsWithSongs().length > 0}>
                  <div class={styles.groupFilter}>
                    <button
                      type="button"
                      class={styles.groupChip}
                      classList={{
                        [styles.groupChipOn!]: groupFilter() === null,
                      }}
                      onClick={() => setGroupFilter(null)}
                    >
                      {SYNC_DEVICES.allSongs}
                    </button>
                    <For each={groupsWithSongs()}>
                      {(group) => (
                        <button
                          type="button"
                          class={styles.groupChip}
                          classList={{
                            [styles.groupChipOn!]: groupFilter() === group.id,
                          }}
                          onClick={() =>
                            setGroupFilter(
                              groupFilter() === group.id ? null : group.id,
                            )
                          }
                        >
                          {shownGroupName(group.name)}
                        </button>
                      )}
                    </For>
                  </div>
                </Show>

                <Show when={selectTargets().length > 1}>
                  <label class={styles.selectAll}>
                    <input
                      type="checkbox"
                      checked={allPicked()}
                      onChange={toggleAll}
                    />
                    {selectLabel()}
                  </label>
                </Show>

                <Show when={sendable().length === 0}>
                  <p class={styles.hint} data-testid="sync-send-empty">
                    {SYNC_DEVICES.nothingToSend}
                  </p>
                </Show>

                <div class={styles.songList}>
                  <For each={sendable()}>
                    {(session) => (
                      <div
                        class={styles.songRow}
                        classList={{ [styles.songRowOut!]: !canSend(session) }}
                        data-testid="sync-song-row"
                        data-session-id={session.sessionId}
                      >
                        <Show
                          when={canSend(session)}
                          fallback={<span class={styles.songCheckSpacer} />}
                        >
                          <input
                            type="checkbox"
                            class={styles.songCheck}
                            checked={picked().has(session.sessionId)}
                            aria-label={SYNC_DEVICES.sendSong({
                              song: titleOf(session) ?? SYNC_DEVICES.thisSong,
                            })}
                            onChange={() => togglePick(session.sessionId)}
                          />
                        </Show>
                        <span class={styles.songTitle} title={titleOf(session)}>
                          {titleOf(session) ?? SYNC_DEVICES.untitled}
                          <Show when={!named(session)}>
                            <span
                              class={styles.songNote}
                              data-testid="sync-song-unsendable"
                            >
                              {unnamedNote(session)}
                            </span>
                          </Show>
                          <Show when={named(session) && !fits(session)}>
                            <span class={styles.songNote}>
                              {SYNC_DEVICES.tooBig({
                                size: formatBytes(estimatePackedBytes(session)),
                              })}
                            </span>
                          </Show>
                          <Show when={canSend(session) && peerHas(session)}>
                            <span class={styles.songNote}>
                              {SYNC_DEVICES.alreadyThere}
                            </span>
                          </Show>
                        </span>
                        {/* The one-song fast path stays. Ticking a box and
                            pressing a footer button to send a single song
                            would be slower than what this replaced. */}
                        <button
                          type="button"
                          class={styles.songBtn}
                          disabled={syncBusy() || !canSend(session)}
                          onClick={() => void sendSongToPeer(session.sessionId)}
                          data-testid="sync-song-send"
                        >
                          <DeviceSync />
                          {` ${SYNC_DEVICES.send}`}
                        </button>
                      </div>
                    )}
                  </For>
                </div>

                <Show when={pickedSessions().length > 0}>
                  <div class={styles.selectionBar}>
                    <button
                      type="button"
                      class={styles.btn}
                      disabled={selectionTooBig()}
                      onClick={sendPicked}
                      data-testid="sync-send-picked"
                    >
                      <DeviceSync />
                      {` ${SYNC_DEVICES.sendSongs(pickedSessions().length, {
                        size: formatBytes(pickedBytes()),
                      })}`}
                    </button>
                    <Show when={selectionTooBig()}>
                      <p class={styles.warn}>
                        {SYNC_DEVICES.tooMuch({
                          device: syncPeerLabel() ?? SYNC_DEVICES.thatDevice,
                        })}
                      </p>
                    </Show>
                  </div>
                </Show>

                <Show when={syncQueue().length > 0}>
                  <div class={styles.queueBar}>
                    <span>{SYNC_DEVICES.queued(syncQueue().length)}</span>
                    <button
                      type="button"
                      class={styles.queueStop}
                      onClick={stopQueue}
                    >
                      {SYNC_DEVICES.stopAfter}
                    </button>
                  </div>
                </Show>
              </Show>
            </Show>

            <Show when={syncTransfers().length > 0}>
              <div class={styles.transfers}>
                {/* Four sends leave four rows, and on a phone they used to
                    grow the modal right past the bottom of the screen.
                    The list scrolls on its own now, and finished rows can
                    be swept without closing the modal — closing would end
                    the sync session along with the history. */}
                <Show
                  when={syncTransfers().some(
                    (t) =>
                      t.status === 'done' ||
                      t.status === 'already' ||
                      t.status === 'failed',
                  )}
                >
                  <div class={styles.transfersHead}>
                    <button
                      type="button"
                      class={styles.transfersClear}
                      onClick={clearFinishedTransfers}
                      data-testid="sync-clear-transfers"
                    >
                      {SYNC_DEVICES.clearFinished}
                    </button>
                  </div>
                </Show>
                <For each={syncTransfers()}>
                  {(t) => (
                    <div
                      class={styles.transfer}
                      data-testid="sync-transfer"
                      data-status={t.status}
                      data-direction={t.direction}
                    >
                      <div class={styles.transferHead}>
                        <span class={styles.transferTitle} title={syncTitle(t)}>
                          {syncTitle(t)}
                        </span>
                        <span
                          class={`${styles.transferState} ${
                            t.status === 'done' || t.status === 'already'
                              ? styles.transferDone
                              : t.status === 'failed'
                                ? styles.transferFailed
                                : ''
                          }`}
                        >
                          {transferStateLabel(t)}
                        </span>
                      </div>
                      <Show when={isLiveTransfer(t)}>
                        <div class={styles.bar}>
                          <div
                            class={styles.barFill}
                            classList={{
                              [styles.barIndeterminate!]:
                                t.status === 'preparing',
                            }}
                            style={
                              t.status === 'preparing'
                                ? undefined
                                : { width: `${Math.round(t.ratio * 100)}%` }
                            }
                          />
                        </div>
                      </Show>
                      <Show when={transferNumbers(t)}>
                        {(numbers) => (
                          <p class={styles.transferNote}>{numbers()}</p>
                        )}
                      </Show>
                      <Show when={t.status === 'failed' && syncFailureLine(t)}>
                        {(line) => <p class={styles.transferNote}>{line()}</p>}
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            </Show>

            {/* Said exactly when somebody is deciding whether they may
                leave: mid-transfer. The chip it promises is SyncHost's. */}
            <Show when={syncBusy() || syncTransfers().some(isLiveTransfer)}>
              <p class={styles.hint}>{SYNC_DEVICES.closing}</p>
            </Show>

            <Show when={syncError()}>
              {(message) => <p class={styles.error}>{message()}</p>}
            </Show>
          </div>
        </div>
      </div>
    </Portal>
  )
}

export default SyncDevicesModal
