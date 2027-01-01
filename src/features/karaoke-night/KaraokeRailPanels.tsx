// Store-backed rail panels (upload + library) for the Karaoke Night page.
// This module owns every db/store dependency of the rail, so the page shell
// stays in the tiny first-paint chunk and this loads behind it (lazy()).
import { createMemo, createResource, createSignal, For, onMount, Show, } from 'solid-js'
import { LaunchOfferProgress } from '@/components/billing/LaunchOfferProgress'
import { LaunchOfferRewardSheet } from '@/components/billing/LaunchOfferRewardSheet'
import type { GroupDeleteTarget } from '@/components/GroupDeleteConfirmDialog'
import { GroupDeleteConfirmDialog } from '@/components/GroupDeleteConfirmDialog'
import { DeviceSync, Trash2 } from '@/components/icons'
import { listStemTypes } from '@/db/services/uvr-service'
import { ensureSessionHydrated } from '@/features/stem-mixer/karaoke-playlist-runner'
import { AUDIO_UPLOAD_ACCEPT } from '@/lib/audio-upload-contract'
import { FILE_PICKER_UNAVAILABLE_MESSAGE, openFilePicker, } from '@/lib/file-picker'
import { CONTENT_POLICY_URL } from '@/lib/legal-links'
import { CAN_TAKE_PAYMENT } from '@/lib/native-build'
import { failureText } from '@/lib/no-answer-copy'
import { leaveFor } from '@/lib/page-leave'
import { splitsHere } from '@/lib/splits-here'
import { credits, offer, refreshCredits, signedIn, } from '@/lib/standalone-account'
import { getPlaylistsReactive, initKaraokePlaylistStore, isPlaylistActive, startPlaylist, } from '@/stores/karaoke-playlist-store'
import { showNotification } from '@/stores/notifications-store'
// sync-ui only, and never sync-store: this rail's first paint must not
// pull the WebRTC/bundle machinery onto the standalone page. The live
// session reaches the card as a summary sync-store mirrors here — see
// the module header there, and vite.config's `sync-ui` pin.
import { openSyncModal, syncSummary, syncSummaryLabel, } from '@/stores/sync-ui-store'
import type { UvrProcessingMode } from '@/stores/uvr-store'
import { deleteGroupWithSessions, getAllUvrSessionsReactive, getGroupsReactive, getUvrSession, initGroupStore, initSessionStore, setErrorUvrSession, setUvrProcessingMode, uvrProcessingMode, } from '@/stores/uvr-store'
import { isDemoSessionId } from './demo-song'
import { isExampleSession } from './examples-library'
import { trackKaraoke } from './funnel'
import { KaraokeGiftLine } from './KaraokeGiftLine'
import { KaraokePickedSong, keptForServer } from './KaraokePickedSong'
import { groupLibrarySongs } from './library-grouping'
import { pickedSong } from './picked-song'

export interface KaraokeSong {
  sessionId: string
  title: string
  stems: { vocal?: string; instrumental?: string }
  /** Start playback as soon as the stems finish loading — set only for
   *  explicit user stagings (the demo button, a library/sheet pick);
   *  playlists run their own countdown flow and background auto-stagings
   *  must stay silent. */
  autoPlay?: boolean
  /** Start position in seconds — the `t=` half of the launch contract
   *  (Mercury Sing / Shazam open the song where the singer already is). */
  initialSeekSec?: number
  /** Merc asks for the microphone before it plays (MicAsk.tsx): an example
   *  song tapped on this page, or picked from the stage's own list. */
  askMic?: boolean
  /** The page opened it on a wide screen's zen stage itself, so Back leads to
   *  the page rather than to a mixer the visitor has not seen. */
  zenFirst?: boolean
}

interface KaraokeRailPanelsProps {
  onSing: (song: KaraokeSong) => void
  /** True while a song is already on stage — so a background separation that
   *  finishes doesn't yank the visitor off their current performance. */
  stageBusy: () => boolean
  /** Session currently on stage — accents its row in the library list. */
  activeSessionId: () => string | null
  /** One-shot handover of a scanned `#/sync:CODE` — the PAGE catches and
   *  consumes the link (this rail does not mount at all while collapsed,
   *  and the collapsed state is a persisted preference), then expands the
   *  rail and hands the code down here exactly once. Taking, rather than
   *  reading, is what keeps a collapse/expand from re-joining. */
  takeScannedSyncCode?: () => string | null
  /** Starts the page's first example song; left out while there is none. */
  onSingExample?: () => void
}

// Module scope on purpose: collapsing the rail unmounts this component, and
// component-local signals would drop a running separation's progress UI (the
// pipeline itself lives in the store and keeps going). Hoisted, the rail
// re-attaches to the in-flight upload when it comes back.
const [uploadSessionId, setUploadSessionId] = createSignal<string | null>(null)
const [uploadError, setUploadError] = createSignal('')
// True while a picked file is hashed and checked against the library, before
// its session exists; the card shows it as busy from the moment of the pick.
const [uploadChecking, setUploadChecking] = createSignal(false)
let uploadAbort: AbortController | null = null
// Session currently being staged from a library pick (hydration can take a
// second or two) — shows a spinner on its row and locks out further picks.
// Module scope so a rail collapse mid-stage can't strand the lock UI state.
const [stagingSessionId, setStagingSessionId] = createSignal<string | null>(
  null,
)

export function KaraokeRailPanels(props: KaraokeRailPanelsProps) {
  // The SHARED preference, read reactively — not a local copy of it. A copy
  // seeded once from localStorage went stale the moment the in-app studio or
  // Settings changed the mode, so the rail kept showing (and separating with)
  // a mode the rest of the app had moved off. Coming back from the studio
  // then looked like the toggle had stopped working.
  const mode = uvrProcessingMode
  const [groupToDelete, setGroupToDelete] =
    createSignal<GroupDeleteTarget | null>(null)
  const [deletingGroup, setDeletingGroup] = createSignal(false)

  const confirmDeleteGroup = (): void => {
    const target = groupToDelete()
    if (target === null || deletingGroup()) return
    setDeletingGroup(true)
    void deleteGroupWithSessions(target.id)
      .then(() => setGroupToDelete(null))
      .catch(() => {
        showNotification(
          'Could not delete the group. Your songs are still available.',
          'error',
        )
      })
      .finally(() => setDeletingGroup(false))
  }

  // Server mode is only usable with a signed-in account (billing) and credits.
  const serverReady = () => signedIn() && (credits() ?? 0) > 0
  const effectiveMode = (): UvrProcessingMode =>
    !splitsHere() || (mode() === 'server' && serverReady()) ? 'server' : 'local'

  const toggleMode = () => {
    const next: UvrProcessingMode = mode() === 'server' ? 'local' : 'server'
    // Going back to on-device is always allowed — it is the escape hatch out
    // of a mode this account cannot run, and refusing it is what left people
    // stuck on "Studio quality" with nothing to click. Only the way IN needs
    // an account, and it says so instead of swallowing the tap.
    if (next === 'server' && !signedIn()) {
      showNotification('Sign in to use studio-quality separation.', 'info')
      return
    }
    setUvrProcessingMode(next) // shared pref — stays in sync with the studio
  }

  let fileInputRef: HTMLInputElement | undefined

  onMount(() => {
    void initSessionStore()
    void initGroupStore()
    // The stage's playlist sidebar reads this store; warm it here so it's
    // ready by the time a song opens.
    void initKaraokePlaylistStore()
    // A QR scanned off THIS page's receive screen links back to this page
    // (#/sync:CODE). The PAGE parses and consumes the link (see
    // takeScannedSyncCode on the props); this end stashes the code and
    // opens the modal, which takes it on mount and joins by itself. The
    // store is imported dynamically for the same reason the modal is
    // lazy — a rail first paint must not pay for the WebRTC machinery,
    // and a scan is the moment that machinery is genuinely wanted.
    const scanned = props.takeScannedSyncCode?.() ?? null
    if (scanned !== null) {
      void import('@/stores/sync-store').then((store) => {
        store.setSyncCodeToJoin(scanned)
        openSyncModal()
      })
    }
  })

  /**
   * How far the song on the wire has got, or null when there is nothing
   * to show a bar for — nothing moving, or a `preparing` row that has no
   * honest number behind it. Read as "is there a number", never as
   * truthiness: a transfer that has moved nothing yet is at 0%.
   */
  const syncPct = (): number | null => syncSummary()?.transfer?.pct ?? null

  const sessions = () => getAllUvrSessionsReactive()

  const librarySongs = createMemo(() =>
    sessions()
      .filter(
        (s) =>
          s.status === 'completed' &&
          !isDemoSessionId(s.sessionId) &&
          (s.outputs !== undefined || s.stemMeta !== undefined),
      )
      .sort((a, b) => b.createdAt - a.createdAt),
  )

  // Once songs are organised into groups, fold the flat list into a
  // group -> song hierarchy; with no non-empty group it stays a flat list.
  const groupedLibrary = createMemo(() =>
    groupLibrarySongs(librarySongs(), getGroupsReactive()),
  )

  const uploadSession = createMemo(() => {
    const id = uploadSessionId()
    if (id !== null) return sessions().find((s) => s.sessionId === id) ?? null
    // After a reload / full-page nav our in-memory id is gone, but a server job
    // the auto-resume re-attached to may still be in flight. Surface the most
    // recent one so the rail shows its progress instead of looking idle while a
    // separation is quietly finishing in the background.
    return (
      sessions()
        .filter(
          (s) =>
            !isDemoSessionId(s.sessionId) &&
            s.processingMode === 'server' &&
            (s.status === 'processing' || s.status === 'finalizing'),
        )
        .sort((a, b) => b.createdAt - a.createdAt)[0] ?? null
    )
  })

  // Local runs never leave status 'idle' until they finalize (the studio's
  // processing screen is view-state-driven, not status-driven) — so "busy"
  // here means "our session exists and hasn't reached a terminal state".
  const uploadBusy = () => {
    if (uploadChecking()) return true
    const s = uploadSession()
    return (
      s !== null &&
      s.status !== 'completed' &&
      s.status !== 'error' &&
      s.status !== 'cancelled' &&
      s.status !== 'interrupted'
    )
  }

  const cancelUpload = async () => {
    // An upload this page started stops through its workflow, which cancels
    // the right pipeline and marks the song cancelled.
    if (uploadAbort !== null) {
      uploadAbort.abort()
      setUploadSessionId(null)
      return
    }
    const id = uploadSessionId()
    if (id === null) return
    const pipeline = await import('@/lib/uvr-processing-pipeline')
    pipeline.cancelUvrPipeline('local')
    setErrorUvrSession(id, 'Cancelled')
    setUploadSessionId(null)
  }

  // autoPlay only for explicit picks (library click) — the auto-open after a
  // background separation must never start blasting audio unannounced.
  const singSession = async (sessionId: string, autoPlay = false) => {
    // One stage at a time: hydration takes a moment and rapid re-clicks
    // would race each other onto the stage.
    if (stagingSessionId() !== null) return
    setStagingSessionId(sessionId)
    try {
      const s = getUvrSession(sessionId)
      if (s === undefined) {
        showNotification('That song is no longer in your library.', 'warning')
        return
      }
      // Local sessions persist stems as db blobs; the stored object URLs die
      // with the page that minted them, so verify + re-mint before staging.
      const hydrated = await ensureSessionHydrated(s)
      const outputs = hydrated.outputs
      if (
        (outputs?.vocal ?? '') === '' &&
        (outputs?.instrumental ?? '') === ''
      ) {
        // A silent no-op here reads as a dead button — say why.
        showNotification(
          "This song's audio isn't on this device anymore. Process it again to sing it.",
          'warning',
        )
        return
      }
      // A seeded example is not "their own song" — see examples-library.
      trackKaraoke(
        isExampleSession(s) ? 'karaoke_example_staged' : 'karaoke_song_staged',
      )
      props.onSing({
        sessionId,
        title: s.originalFile?.name ?? 'Your song',
        stems: { vocal: outputs?.vocal, instrumental: outputs?.instrumental },
        autoPlay,
      })
    } finally {
      setStagingSessionId(null)
    }
  }

  const playPlaylist = (id: string) => {
    startPlaylist(id)
    if (isPlaylistActive()) {
      trackKaraoke('karaoke_playlist_start')
    } else {
      // startPlaylist no-ops when nothing in the playlist resolves to a
      // playable session on this device.
      showNotification('That playlist has no playable songs yet.', 'warning')
    }
  }

  // Through the shared file-to-session workflow (uvr-song-preparation.ts),
  // like every other upload surface: it hashes the file, so the song can be
  // sent to another device and backed up, reuses a song already separated,
  // and keeps the original for a retry. Loaded on the first upload, as the
  // pipeline it carries always was: never on page load.
  const handleFile = async (file: File | undefined, asked = false) => {
    if (file === undefined || (!asked && uploadBusy())) return
    setUploadError('')
    const runMode = effectiveMode()
    const abort = new AbortController()
    uploadAbort = abort
    setUploadChecking(true)
    const failed = (message: string) => {
      trackKaraoke('karaoke_upload_error')
      setUploadError(message)
      if (runMode === 'server') void refreshCredits()
    }
    try {
      if (!asked && (await keptForServer(file, abort.signal))) return
      trackKaraoke('karaoke_upload_start')
      const { prepareUvrSong } = await import('@/lib/uvr-song-preparation')
      const result = await prepareUvrSong(file, {
        mode: runMode,
        signal: abort.signal,
        onSessionCreated: (sessionId) => {
          setUploadSessionId(sessionId)
          setUploadChecking(false)
        },
        onCompleted: () => {
          trackKaraoke('karaoke_upload_done')
          // Server separations debit credits server-side: refresh the balance.
          if (runMode === 'server') void refreshCredits()
        },
      })
      if (result.status === 'error') failed(result.message)
      else if (result.status === 'in-flight') {
        setUploadSessionId(result.sessionId)
      } else if (
        result.status === 'completed' ||
        result.status === 'existing'
      ) {
        if (result.status === 'existing') {
          showNotification('That song is already in your library.', 'info')
        }
        // Auto-open the finished song only when the stage is idle. If the
        // visitor is mid-performance (demo or another song), it just lands
        // in "Your library" for them to pick when they're ready: never
        // interrupts a take.
        if (!props.stageBusy()) void singSession(result.sessionId)
      }
    } catch (err) {
      if (import.meta.env.DEV)
        console.warn('[KaraokeNight] separation failed:', err)
      failed(failureText(err, 'Separation failed. Try again.'))
    } finally {
      setUploadChecking(false)
      if (uploadAbort === abort) uploadAbort = null
    }
  }

  // One library row — shared by the flat list and the grouped hierarchy so a
  // song looks and behaves identically wherever it is nested.
  type LibrarySong = ReturnType<typeof librarySongs>[number]

  // Full-band parts beyond vocal/instrumental already on this device.
  // Counted from the stem BLOB table, not the session's stemMeta: a
  // full-band split writes its part blobs and never touches stemMeta
  // (which describes the original separation only), so the metadata
  // read always said zero and the chip never appeared. Metadata-only
  // query — the blobs themselves are not loaded.
  const CORE_STEMS = new Set(['vocal', 'instrumental'])
  // The source is a joined KEY, not the id array: an array literal is a fresh
  // reference every time the source re-runs, so Solid's !== check saw a change
  // on every session-store tick and refetched a result identical to the one it
  // already had. Staging a song touches the store (hydration, orphan pruning),
  // so every song load re-ran one IndexedDB query per library song. Session
  // ids never contain a newline, so joining them round-trips safely.
  const [partCounts] = createResource(
    () =>
      librarySongs()
        .map((s) => s.sessionId)
        .join('\n'),
    async (key) => {
      const ids = key === '' ? [] : key.split('\n')
      const entries = await Promise.all(
        ids.map(async (id) => {
          const types = await listStemTypes(id)
          return [id, types.filter((t) => !CORE_STEMS.has(t)).length] as const
        }),
      )
      return new Map(entries)
    },
  )
  // `.latest`, never partCounts(): this panel is lazy-loaded inside a
  // <Suspense>, and reading a loading resource inside that boundary
  // re-suspends the whole rail — the library and the upload card vanished
  // together and came back seconds later, which is the "sidebar reloads on
  // every song" the owner saw. `.latest` keeps the counts already on screen
  // while a genuinely new id set is counted. Same trap, and same fix, as
  // AnalysisDashboard's note resource.
  const partStemCount = (s: LibrarySong): number =>
    partCounts.latest?.get(s.sessionId) ?? 0

  const songRow = (s: LibrarySong) => (
    <li>
      <button
        class="kn-library-song"
        classList={{
          'kn-library-song--active': props.activeSessionId() === s.sessionId,
          'kn-library-song--staging': stagingSessionId() === s.sessionId,
        }}
        disabled={stagingSessionId() !== null}
        onClick={() => void singSession(s.sessionId, true)}
        title={
          stagingSessionId() === s.sessionId
            ? 'Loading this song…'
            : props.activeSessionId() === s.sessionId
              ? 'On stage now'
              : 'Sing this song'
        }
      >
        <Show when={stagingSessionId() === s.sessionId}>
          <span class="kn-song-spinner" aria-hidden="true" />
        </Show>
        <Show
          when={
            props.activeSessionId() === s.sessionId &&
            stagingSessionId() !== s.sessionId
          }
        >
          <span class="kn-eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </Show>
        <span class="kn-library-title">
          {s.originalFile?.name ?? s.sessionId}
        </span>
        <Show when={partStemCount(s) > 0}>
          <span
            class="kn-chip kn-chip--stems"
            title={`${partStemCount(s)} more stems from the full-band split (drums, bass, ...) are on this device`}
          >
            +{partStemCount(s)}
          </span>
        </Show>
      </button>
    </li>
  )

  // The launch offer, where a build can sell the packs it points at.
  const launchOffer = () => (CAN_TAKE_PAYMENT && signedIn() ? offer() : null)
  const seePacks = (): void => leaveFor('/#/settings/credits')

  return (
    <>
      <LaunchOfferRewardSheet offer={launchOffer()} onSeePacks={seePacks} />
      {/* Merc's tour ends here: where your own song goes in, and what it
          costs (karaoke-tour.ts). */}
      <section class="kn-card" data-tour="karaoke.own-song">
        <p class="kn-card-kicker">
          Your song
          <Show
            when={splitsHere() && signedIn()}
            fallback={
              <span class="kn-chip">
                {splitsHere() ? 'On this device' : 'Studio quality'}
              </span>
            }
          >
            {/* Label + styling follow the STORED choice, and the chip stays
                clickable in every state — out of credits used to both show
                the effective fallback ("On this device") AND disable the
                chip, trapping the user the warning told to "switch back". */}
            <button
              class="kn-chip kn-chip--toggle"
              classList={{ 'kn-chip--server': mode() === 'server' }}
              onClick={toggleMode}
              title="Switch between on-device and studio-quality separation"
            >
              {mode() === 'server' ? 'Studio quality' : 'On this device'}
            </button>
          </Show>
        </p>
        <h3>Add a song</h3>
        <Show
          when={effectiveMode() === 'server' && signedIn()}
          fallback={
            <Show when={signedIn()} fallback={<KaraokeGiftLine />}>
              <p class="kn-card-sub">
                All data stays on your device. Higher-quality separation is
                available as a paid option.
              </p>
            </Show>
          }
        >
          <p class="kn-card-sub">
            Studio-quality separation, the cleanest vocal lift.
            <Show when={credits() !== null}>
              {' '}
              <span
                class="kn-credits-pill"
                classList={{ 'kn-credits-pill--low': (credits() ?? 0) < 1 }}
                title={`${credits()} credits left`}
              >
                {credits()} cr
              </span>{' '}
              left ·{' '}
              {/* ?open=costs: the app opens the cost guide and scrolls to
                  it, instead of landing at the top of Credits. */}
              <a
                class="kn-credits-link"
                href="/#/settings/credits?open=costs"
                data-testid="kn-credit-costs-link"
              >
                what a song costs
              </a>
            </Show>
          </p>
        </Show>
        <Show
          when={
            splitsHere() && mode() === 'server' && signedIn() && !serverReady()
          }
        >
          <p class="kn-progress-warn">
            <Show
              when={CAN_TAKE_PAYMENT}
              fallback={
                <>
                  You're out of credits. Switch back to on-device to carry on.
                </>
              }
            >
              You're out of credits.{' '}
              <a href="/#/settings/credits">Get credits</a> to use studio
              separation, or switch back to on-device.
            </Show>
          </p>
        </Show>
        <LaunchOfferProgress offer={launchOffer()} onSeePacks={seePacks} />
        <input
          ref={fileInputRef}
          type="file"
          accept={AUDIO_UPLOAD_ACCEPT}
          class="kn-file-input"
          onChange={(e) => {
            void handleFile(e.currentTarget.files?.[0])
            e.currentTarget.value = ''
          }}
        />
        <KaraokePickedSong
          onSeparate={(file) => void handleFile(file, true)}
          onExample={props.onSingExample}
        />
        <button
          class="kn-btn"
          hidden={pickedSong() !== null}
          onClick={() =>
            openFilePicker(fileInputRef, {
              // Android TV resolves no file-picker intent, so the click returns
              // silently and the button reads as broken. Say what happened.
              onUnavailable: () =>
                showNotification(FILE_PICKER_UNAVAILABLE_MESSAGE, 'warning', {
                  durationMs: 12_000,
                }),
            })
          }
          disabled={uploadBusy()}
        >
          {uploadBusy() ? 'Separating…' : 'Choose a song'}
        </button>
        <Show when={uploadBusy()}>
          <div
            class="kn-progress"
            classList={{
              'kn-progress--indeterminate':
                (uploadSession()?.progress ?? 0) === 0,
            }}
          >
            <div
              class="kn-progress-bar"
              style={{
                width: `${Math.max(4, uploadSession()?.progress ?? 0)}%`,
              }}
            />
          </div>
          <p class="kn-progress-note">
            <Show
              when={effectiveMode() === 'server'}
              fallback={
                <Show
                  when={(uploadSession()?.progress ?? 0) > 0}
                  fallback="Warming up the separator. The first run downloads its model…"
                >
                  {Math.round(uploadSession()?.progress ?? 0)}% done, separating
                  on this device.
                </Show>
              }
            >
              <Show
                when={uploadSession()?.phase === 'queued'}
                fallback={`${Math.round(uploadSession()?.progress ?? 0)}% done, separating in studio quality.`}
              >
                Warming up the studio. Your song starts in a moment…
              </Show>
            </Show>
          </p>
          <Show when={effectiveMode() !== 'server'}>
            <p class="kn-progress-warn">
              Separation is an intensive workload. For smooth karaoke, let it
              finish before you sing.
            </p>
          </Show>
          <button class="kn-cancel" onClick={() => void cancelUpload()}>
            Cancel
          </button>
        </Show>
        <Show when={uploadError() !== ''}>
          <p class="kn-error">{uploadError()}</p>
        </Show>
        {/* The line under the app's own upload box (UvrUploadControl). Written
            here again, not shared from LegalLinks: the Mirror's pages load
            that file before their first paint and never draw this. */}
        <Show when={!uploadBusy()}>
          <p class="kn-upload-legal">
            By uploading, you accept our{' '}
            <a
              href={CONTENT_POLICY_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              terms
            </a>
            .
          </p>
        </Show>
      </section>

      <Show when={librarySongs().length > 0}>
        <section class="kn-card">
          <p class="kn-card-kicker">
            Your library
            <span class="kn-count-pill">{librarySongs().length}</span>
          </p>
          <Show
            when={groupedLibrary().groups.length > 0}
            fallback={
              <ul class="kn-library">
                <For each={librarySongs()}>{(s) => songRow(s)}</For>
              </ul>
            }
          >
            {/* Grouped view: a group header with its songs nested/indented
                under it, then any loose songs under "Ungrouped". */}
            <ul class="kn-library kn-library--grouped">
              <For each={groupedLibrary().groups}>
                {(g) => (
                  <li class="kn-library-group">
                    <p class="kn-library-group-head">
                      <span class="kn-library-group-name" title={g.name}>
                        {g.name}
                      </span>
                      <span class="kn-library-group-count">
                        {g.songs.length}
                      </span>
                      <button
                        type="button"
                        class="kn-group-delete-btn"
                        title={`Delete group ${g.name}`}
                        aria-label={`Delete group ${g.name}`}
                        data-testid={`group-delete-${g.id}`}
                        onClick={() =>
                          setGroupToDelete({
                            id: g.id,
                            name: g.name,
                            songCount: g.songs.length,
                          })
                        }
                      >
                        <Trash2 />
                      </button>
                    </p>
                    <ul class="kn-library-group-songs">
                      <For each={g.songs}>{(s) => songRow(s)}</For>
                    </ul>
                  </li>
                )}
              </For>
              <Show when={groupedLibrary().ungrouped.length > 0}>
                <li class="kn-library-group kn-library-group--loose">
                  <p class="kn-library-group-head">
                    <span class="kn-library-group-name">Ungrouped</span>
                    <span class="kn-library-group-count">
                      {groupedLibrary().ungrouped.length}
                    </span>
                  </p>
                  <ul class="kn-library-group-songs">
                    <For each={groupedLibrary().ungrouped}>
                      {(s) => songRow(s)}
                    </For>
                  </ul>
                </li>
              </Show>
            </ul>
          </Show>

          <GroupDeleteConfirmDialog
            target={groupToDelete()}
            busy={deletingGroup()}
            onConfirm={confirmDeleteGroup}
            onCancel={() => setGroupToDelete(null)}
          />
        </section>
      </Show>

      <Show when={getPlaylistsReactive().length > 0}>
        <section class="kn-card">
          <p class="kn-card-kicker">Your playlists</p>
          <ul class="kn-library">
            <For each={getPlaylistsReactive()}>
              {(p) => (
                <li>
                  <button
                    class="kn-library-song kn-playlist-row"
                    onClick={() => playPlaylist(p.id)}
                    title={`Start "${p.name}"`}
                  >
                    <svg
                      class="kn-playlist-play"
                      viewBox="0 0 24 24"
                      width="13"
                      height="13"
                      aria-hidden="true"
                    >
                      <path fill="currentColor" d="M8 5v14l11-7z" />
                    </svg>
                    <span class="kn-playlist-name">{p.name}</span>
                    <span class="kn-playlist-count">
                      {p.items.length}{' '}
                      {p.items.some((i) => i.kind === 'group')
                        ? 'entries'
                        : p.items.length === 1
                          ? 'song'
                          : 'songs'}
                    </span>
                  </button>
                </li>
              )}
            </For>
          </ul>
        </section>
      </Show>

      {/* Deliberately outside the `librarySongs().length > 0` guard that wraps
          the library card: the device most in need of this panel is the one
          with nothing on it yet. Receiving is the whole point on a fresh
          phone, and gating the door on already having songs would hide it from
          exactly that case. */}
      <section class="kn-card">
        <p class="kn-card-kicker">Other devices</p>
        {/* A live session says what it is doing here, in the corner
            chip's own words (REQ-SYNC-036). Without this the card was
            the one place on the page that could not tell you a device
            was connected or a song was arriving — and on a page whose
            rail is often the only thing on screen, "nothing here" read
            as "sync is not running". */}
        <Show
          when={syncSummary()}
          fallback={
            /* Where the stems go, not where they do not: the owner's rule is
               that the UI never names the thing that does not happen (device
               round 2, R6). "Your own devices" and "the local network" already
               say it; this says where they stay. */
            <p class="kn-card-sub">
              Move a song between two of your own devices over the local
              network. The stems stay on the two of them.
            </p>
          }
        >
          {(summary) => (
            <>
              <p class="kn-card-sub kn-sync-line" data-testid="kn-sync-status">
                {syncSummaryLabel(summary())}
              </p>
              <Show when={syncPct() !== null}>
                <span class="kn-sync-bar" data-testid="kn-sync-bar">
                  <span
                    class="kn-sync-bar-fill"
                    style={{ width: `${syncPct() ?? 0}%` }}
                  />
                </span>
              </Show>
            </>
          )}
        </Show>
        <button class="kn-btn" onClick={() => openSyncModal()}>
          <DeviceSync />
          <Show when={syncSummary()} fallback="Send or receive a song">
            Open sync
          </Show>
        </button>
      </section>

      {/* The dialog itself mounts at page scope (KaraokeNightApp →
          SyncHost), behind lazy() there, so a session and its transfers
          survive this rail collapsing — REQ-SYNC-030. */}
    </>
  )
}
