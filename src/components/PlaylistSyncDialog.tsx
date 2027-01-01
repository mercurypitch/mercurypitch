// ============================================================
// PlaylistSyncDialog — Pre-sync readiness audit, 2-stage Drive
// sync (.mpsong + .mpplay), and standalone .mpplay download.
// ============================================================

import type { Component } from 'solid-js'
import { createEffect, createSignal, createUniqueId, For, Show, untrack, } from 'solid-js'
import type { KaraokePlaylistRecord } from '@/db'
import type { PlaylistSyncOutcome, PlaylistSyncProgress, } from '@/db/services/playlist-drive-sync'
import { clearPendingPlaylistSync, downloadMpplayFile, stashPendingPlaylistSync, syncPlaylistToDrive, } from '@/db/services/playlist-drive-sync'
import type { PlaylistReadinessAudit } from '@/db/services/playlist-readiness-service'
import { auditPlaylistReadiness } from '@/db/services/playlist-readiness-service'
import { driveFailureLine, unknownFailureLine } from '@/lib/drive/drive-words'
import { percentSign } from '@/lib/i18n/format'
import type { EncodeAbort } from '@/lib/portable/portable-audio'
import { shownSongName } from '@/lib/saved-names'
import { useFocusTrap } from '@/lib/use-focus-trap'
import type { DriveConnectionState } from '@/stores/drive-sync-store'
import { connectDrive, driveBusy, driveError, driveState, refreshDriveStatus, } from '@/stores/drive-sync-store'
import { CONFIRM_DIALOG } from './confirm-dialog.messages'
import { CheckSmall, ChevronDown, CloudUpload, Download, Loader2, X, XCircle, } from './icons'
import { KARAOKE_PLAYLISTS } from './karaoke-playlists.messages'
import { PLAYLIST_SYNC } from './playlist-sync.messages'
import styles from './PlaylistSyncDialog.module.css'

interface PlaylistSyncDialogProps {
  playlist: KaraokePlaylistRecord | null
  onClose: () => void
  onOpenSession?: (sessionId: string) => void
  /** Automatically begin syncing once audit & Drive check confirm connected. */
  autoSyncOnOpen?: boolean
  /** One-shot refusal message when returning from a failed/declined Drive connect. */
  initialError?: string | null
}

type SyncStep = 'audit' | 'syncing' | 'done' | 'error'

/** What the look at a playlist calls a song that is gone, for Drive and the TV
 *  (playlist-readiness-service.ts): data, the same in every language. */
const GONE = 'Unknown song'

const shownTitle = (title: string): string =>
  title === GONE ? KARAOKE_PLAYLISTS.unknownSong : shownSongName(title)

function auditSubtitle(
  state: DriveConnectionState,
  checking: boolean,
  err: string | null,
): string {
  if (checking) return PLAYLIST_SYNC.textChecking
  if (state === 'connected') return PLAYLIST_SYNC.text
  if (state === 'unknown') return err ?? PLAYLIST_SYNC.textUnknown
  return PLAYLIST_SYNC.textDisconnected
}

function primarySyncLabel(
  state: DriveConnectionState,
  checking: boolean,
  connecting: boolean,
  issueCount: number,
): string {
  if (checking) return PLAYLIST_SYNC.checking
  if (connecting) return PLAYLIST_SYNC.connecting
  if (state === 'unknown') return PLAYLIST_SYNC.checkAgain
  if (state === 'disconnected') return PLAYLIST_SYNC.connect
  return issueCount > 0 ? PLAYLIST_SYNC.syncAnyway : PLAYLIST_SYNC.sync
}

function progressHeadline(p: PlaylistSyncProgress | null): string {
  if (p === null || p.phase === 'checking') {
    return PLAYLIST_SYNC.lookingForFolder
  }
  if (p.phase === 'tracks') {
    const n = Math.min(p.doneTracks + 1, Math.max(p.totalMissing, 1))
    return PLAYLIST_SYNC.uploading({ n, total: p.totalMissing })
  }
  if (p.phase === 'manifest') return PLAYLIST_SYNC.savingList
  return PLAYLIST_SYNC.synced
}

/** What a failure says of itself, which is what English draws here. */
const ownWords = (error: unknown, line: string): string =>
  error instanceof Error ? error.message : line

export const PlaylistSyncDialog: Component<PlaylistSyncDialogProps> = (
  props,
) => {
  let dialogRef: HTMLDivElement | undefined
  const titleId = createUniqueId()

  const [step, setStep] = createSignal<SyncStep>('audit')
  const [auditing, setAuditing] = createSignal(false)
  const [checkingDrive, setCheckingDrive] = createSignal(false)
  const [audit, setAudit] = createSignal<PlaylistReadinessAudit | null>(null)
  const [progress, setProgress] = createSignal<PlaylistSyncProgress | null>(
    null,
  )
  const [outcome, setOutcome] = createSignal<PlaylistSyncOutcome | null>(null)
  /** The line in red, kept as its reader, so it follows a change of language.
   *  One that somebody else holds is read there again, or as it was. */
  const [trouble, setTrouble] = createSignal<(() => string) | null>(null)
  let abortSignal: EncodeAbort = { aborted: false }

  const isOpen = () => props.playlist !== null

  const runSync = async (current: PlaylistReadinessAudit): Promise<void> => {
    abortSignal = { aborted: false }
    setStep('syncing')
    setTrouble(null)
    try {
      const res = await syncPlaylistToDrive(current, {
        signal: abortSignal,
        onProgress: (p) => setProgress(p),
      })
      setOutcome(res)
      setStep('done')
    } catch (err) {
      if (abortSignal.aborted) {
        setStep('audit')
        return
      }
      setTrouble(() => () => {
        const line = PLAYLIST_SYNC.notSynced
        return driveFailureLine(err, ownWords(err, line), line)
      })
      setStep('error')
    }
  }

  createEffect(() => {
    const pl = props.playlist
    if (pl === null) return undefined
    abortSignal = { aborted: false }
    setStep('audit')
    setProgress(null)
    setOutcome(null)
    const refused = untrack(() => props.initialError ?? null)
    setTrouble(() =>
      refused === null ? null : () => props.initialError ?? refused,
    )
    setAuditing(true)
    setAudit(null)
    let cancelled = false

    const needsCheck = untrack(() => driveState() !== 'connected')
    setCheckingDrive(needsCheck)
    const driveCheck = needsCheck
      ? refreshDriveStatus({ userAction: true }).finally(() => {
          if (!cancelled) setCheckingDrive(false)
        })
      : Promise.resolve()

    const auditTask = auditPlaylistReadiness(pl)
      .then((res) => {
        if (!cancelled) setAudit(res)
        return res
      })
      .catch((err) => {
        if (!cancelled) {
          setTrouble(() => () => {
            const line = PLAYLIST_SYNC.notLooked
            return unknownFailureLine(err, ownWords(err, line), line)
          })
          setStep('error')
        }
        return null
      })
      .finally(() => {
        if (!cancelled) setAuditing(false)
      })

    if (untrack(() => props.autoSyncOnOpen === true)) {
      void Promise.all([auditTask, driveCheck]).then(([res]) => {
        if (
          !cancelled &&
          res !== null &&
          res.syncableTracks > 0 &&
          driveState() === 'connected'
        ) {
          void runSync(res)
        }
      })
    }

    return () => {
      cancelled = true
    }
  })

  const close = () => {
    if (step() === 'syncing') {
      abortSignal.aborted = true
    }
    props.onClose()
  }

  useFocusTrap(() => dialogRef, {
    isOpen,
    onClose: close,
    initialFocus: () => dialogRef,
  })

  const handleSync = async () => {
    const current = audit()
    if (current === null || checkingDrive()) return
    if (driveState() === 'unknown') {
      setCheckingDrive(true)
      setTrouble(null)
      try {
        await refreshDriveStatus({ userAction: true })
      } finally {
        setCheckingDrive(false)
      }
      if (driveState() !== 'connected') return
    }
    if (driveState() === 'disconnected') {
      stashPendingPlaylistSync(current.playlistId)
      await connectDrive()
      // Without an error the page is on its way to Google, and this still runs
      // before it is gone. The playlist is what the page goes on with when it
      // comes back, so only a start that failed forgets it.
      const said = driveError()
      if (said !== null && said !== '') {
        clearPendingPlaylistSync()
        setTrouble(() => () => driveError() ?? said)
      }
      return
    }
    await runSync(current)
  }

  const handleDownload = () => {
    const current = audit()
    if (current === null || current.syncableTracks === 0) return
    downloadMpplayFile(current.manifest)
  }

  const issueTracks = () =>
    (audit()?.tracks ?? []).filter((t) => t.issues.length > 0)
  const readyTracks = () =>
    (audit()?.tracks ?? []).filter((t) => t.issues.length === 0)

  const readyPct = () => {
    const a = audit()
    if (a === null || a.totalTracks === 0) return 0
    return Math.round((a.readyTracks / a.totalTracks) * 100)
  }

  const syncPrimaryLabel = () =>
    primarySyncLabel(
      driveState(),
      checkingDrive(),
      driveBusy(),
      audit()?.issueTracks ?? 0,
    )

  return (
    <Show when={props.playlist}>
      {(pl) => (
        <div
          class={styles.overlay}
          data-testid="playlist-sync-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && step() !== 'syncing') close()
          }}
        >
          <div
            ref={dialogRef}
            class={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabindex="-1"
          >
            <header class={styles.header}>
              <div class={styles.headerCopy}>
                <p class={styles.kicker}>{PLAYLIST_SYNC.kicker}</p>
                <h4 id={titleId}>
                  {step() === 'syncing'
                    ? PLAYLIST_SYNC.titleGoing({ playlist: pl().name })
                    : PLAYLIST_SYNC.title({ playlist: pl().name })}
                </h4>
                <Show when={step() === 'audit'}>
                  <p>
                    {auditSubtitle(driveState(), checkingDrive(), driveError())}
                  </p>
                </Show>
              </div>
              <Show when={step() !== 'syncing'}>
                <button
                  type="button"
                  class={styles.closeBtn}
                  onClick={close}
                  aria-label={PLAYLIST_SYNC.close}
                >
                  <X />
                </button>
              </Show>
            </header>

            <div class={styles.body}>
              <Show when={step() === 'audit'}>
                <Show when={trouble()}>
                  {(line) => (
                    <div
                      class={styles.errorBox}
                      role="alert"
                      style={{ 'margin-bottom': '0.85rem' }}
                    >
                      <XCircle />
                      <span>{line()()}</span>
                    </div>
                  )}
                </Show>
                <Show
                  when={!auditing() && audit() !== null}
                  fallback={
                    <div class={styles.loading}>
                      <Loader2 /> {PLAYLIST_SYNC.looking}
                    </div>
                  }
                >
                  {(() => {
                    const a = () => audit() as PlaylistReadinessAudit
                    return (
                      <>
                        <div class={styles.ratioHead}>
                          <strong>
                            {a().readyTracks === a().totalTracks
                              ? PLAYLIST_SYNC.allReady(a().totalTracks)
                              : PLAYLIST_SYNC.someReady(a().readyTracks, {
                                  total: a().totalTracks,
                                })}
                          </strong>
                          <Show when={a().issueTracks > 0}>
                            <span class={styles.ratioWarn}>
                              {PLAYLIST_SYNC.toCheck(a().issueTracks)}
                            </span>
                          </Show>
                        </div>
                        <div class={styles.ratioBar} aria-hidden="true">
                          <Show when={readyPct() > 0}>
                            <span
                              class={styles.ratioOk}
                              style={{ width: `${readyPct()}%` }}
                            />
                          </Show>
                          <Show when={readyPct() < 100}>
                            <span
                              class={styles.ratioGap}
                              style={{ width: `${100 - readyPct()}%` }}
                            />
                          </Show>
                        </div>

                        <Show when={a().truncatedCount > 0}>
                          <p class={styles.noteLine}>
                            {PLAYLIST_SYNC.tooMany(a().truncatedCount)}
                          </p>
                        </Show>

                        <Show when={issueTracks().length > 0}>
                          <ul class={styles.issueList}>
                            <For each={issueTracks()}>
                              {(track) => (
                                <li class={styles.issueRow}>
                                  <div class={styles.issueInfo}>
                                    <div
                                      class={styles.issueSong}
                                      title={shownTitle(track.title)}
                                    >
                                      {shownTitle(track.title)}
                                    </div>
                                    <div class={styles.issueWhy}>
                                      {track.issues
                                        .map((issue) =>
                                          PLAYLIST_SYNC.lacks(issue),
                                        )
                                        .join(' · ')}
                                    </div>
                                  </div>
                                  <Show
                                    when={
                                      props.onOpenSession !== undefined &&
                                      track.hasStems
                                    }
                                  >
                                    <button
                                      type="button"
                                      class={styles.fixBtn}
                                      onClick={() => {
                                        const sid = track.sessionId
                                        close()
                                        props.onOpenSession?.(sid)
                                      }}
                                    >
                                      {PLAYLIST_SYNC.openSong}
                                    </button>
                                  </Show>
                                </li>
                              )}
                            </For>
                          </ul>
                        </Show>

                        <Show when={readyTracks().length > 0}>
                          <details class={styles.readyFold}>
                            <summary>
                              <ChevronDown size={14} />
                              {PLAYLIST_SYNC.readySongs(readyTracks().length)}
                            </summary>
                            <ul class={styles.readyList}>
                              <For each={readyTracks()}>
                                {(track) => (
                                  <li>
                                    <span class={styles.readyTitle}>
                                      {shownTitle(track.title)}
                                    </span>
                                    <span>{track.singerName}</span>
                                  </li>
                                )}
                              </For>
                            </ul>
                          </details>
                        </Show>
                      </>
                    )
                  })()}
                </Show>
              </Show>

              <Show when={step() === 'syncing'}>
                <div class={styles.progressBox}>
                  <div class={styles.progressTop} aria-live="polite">
                    <strong>{progressHeadline(progress())}</strong>
                    <span class={styles.progressPct}>
                      {progress()?.percent ?? 0}
                      {percentSign()}
                    </span>
                  </div>
                  <div
                    class={styles.progressTrack}
                    role="progressbar"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={progress()?.percent ?? 0}
                  >
                    <span
                      class={styles.progressFill}
                      style={{ width: `${progress()?.percent ?? 0}%` }}
                    />
                  </div>
                  <div class={styles.progressSteps}>
                    <span
                      classList={{
                        [styles.stepOn]:
                          progress()?.phase === 'checking' ||
                          progress()?.phase === 'tracks',
                      }}
                    >
                      {PLAYLIST_SYNC.stepTracks}
                    </span>
                    <span
                      classList={{
                        [styles.stepOn]: progress()?.phase === 'manifest',
                      }}
                    >
                      {PLAYLIST_SYNC.stepList}
                    </span>
                  </div>
                </div>
              </Show>

              <Show when={step() === 'done' && outcome() !== null}>
                <div class={styles.doneBanner}>
                  <span class={styles.doneIcon}>
                    <CheckSmall size={16} />
                  </span>
                  <div>
                    <div class={styles.doneTitle}>{PLAYLIST_SYNC.synced}</div>
                    <div class={styles.doneSub}>
                      {PLAYLIST_SYNC.tracksReady(outcome()!.syncedTracks)}
                      <Show when={outcome()!.failedTracks.length > 0}>
                        {' '}
                        {PLAYLIST_SYNC.tracksFailed(
                          outcome()!.failedTracks.length,
                        )}
                      </Show>
                    </div>
                  </div>
                </div>
              </Show>

              <Show when={step() === 'error'}>
                <div class={styles.errorBox} role="alert">
                  <XCircle />
                  <span>{trouble()?.() ?? PLAYLIST_SYNC.notSyncedToDrive}</span>
                </div>
              </Show>
            </div>

            <footer class={styles.footer}>
              <Show when={step() === 'audit' || step() === 'error'}>
                <button
                  type="button"
                  class={styles.btnSecondary}
                  disabled={auditing() || (audit()?.syncableTracks ?? 0) === 0}
                  onClick={handleDownload}
                >
                  <Download /> {PLAYLIST_SYNC.save}
                </button>
                <div class={styles.footerRight}>
                  <button
                    type="button"
                    class={styles.btnCancel}
                    onClick={close}
                  >
                    {CONFIRM_DIALOG.cancel}
                  </button>
                  <button
                    type="button"
                    class={styles.btnPrimary}
                    disabled={
                      auditing() ||
                      checkingDrive() ||
                      driveBusy() ||
                      (audit()?.syncableTracks ?? 0) === 0
                    }
                    onClick={() => void handleSync()}
                  >
                    <CloudUpload size={15} /> {syncPrimaryLabel()}
                  </button>
                </div>
              </Show>

              <Show when={step() === 'syncing'}>
                <div class={styles.footerRight}>
                  <button
                    type="button"
                    class={styles.btnCancel}
                    onClick={() => {
                      abortSignal.aborted = true
                    }}
                  >
                    {PLAYLIST_SYNC.cancelSync}
                  </button>
                </div>
              </Show>

              <Show when={step() === 'done'}>
                <a
                  class={styles.btnSecondary}
                  href="/party"
                  target="_blank"
                  rel="noopener"
                >
                  {PLAYLIST_SYNC.openParty}
                </a>
                <div class={styles.footerRight}>
                  <button
                    type="button"
                    class={styles.btnPrimary}
                    onClick={close}
                  >
                    {PLAYLIST_SYNC.done}
                  </button>
                </div>
              </Show>
            </footer>
          </div>
        </div>
      )}
    </Show>
  )
}
