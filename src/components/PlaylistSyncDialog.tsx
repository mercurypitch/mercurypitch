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
import { auditPlaylistReadiness, describeTrackIssues, } from '@/db/services/playlist-readiness-service'
import type { EncodeAbort } from '@/lib/portable/portable-audio'
import { useFocusTrap } from '@/lib/use-focus-trap'
import type { DriveConnectionState } from '@/stores/drive-sync-store'
import { connectDrive, driveBusy, driveError, driveState, refreshDriveStatus, } from '@/stores/drive-sync-store'
import { CheckSmall, ChevronDown, CloudUpload, Download, Loader2, X, XCircle, } from './icons'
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

function auditSubtitle(
  state: DriveConnectionState,
  checking: boolean,
  err: string | null,
): string {
  if (checking) return 'Checking your Google Drive connection…'
  if (state === 'connected') {
    return 'Uploads missing tracks to Drive so you can load this set on TV.'
  }
  if (state === 'unknown') {
    return (
      err ??
      'Could not verify your Google Drive connection. Retry below, or save a .mpplay file locally.'
    )
  }
  return 'Connect Google Drive to sync this set, or save a .mpplay file locally.'
}

function primarySyncLabel(
  state: DriveConnectionState,
  checking: boolean,
  connecting: boolean,
  issueCount: number,
): string {
  if (checking) return 'Checking Drive…'
  if (connecting) return 'Connecting…'
  if (state === 'unknown') return 'Retry Drive check'
  if (state === 'disconnected') return 'Connect Google Drive'
  return issueCount > 0 ? 'Sync anyway' : 'Sync to Drive'
}

function progressHeadline(p: PlaylistSyncProgress | null): string {
  if (p === null || p.phase === 'checking') {
    return 'Checking Google Drive folder…'
  }
  if (p.phase === 'tracks') {
    const idx = Math.min(p.doneTracks + 1, Math.max(p.totalMissing, 1))
    return `Uploading missing track ${idx} of ${p.totalMissing}`
  }
  if (p.phase === 'manifest') return 'Saving playlist manifest to Drive'
  return 'Synced to Google Drive'
}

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
  const [errorText, setErrorText] = createSignal<string | null>(null)
  let abortSignal: EncodeAbort = { aborted: false }

  const isOpen = () => props.playlist !== null

  const runSync = async (current: PlaylistReadinessAudit): Promise<void> => {
    abortSignal = { aborted: false }
    setStep('syncing')
    setErrorText(null)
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
      setErrorText(
        err instanceof Error ? err.message : 'Could not sync this playlist.',
      )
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
    setErrorText(untrack(() => props.initialError ?? null))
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
          setErrorText(
            err instanceof Error
              ? err.message
              : 'Could not inspect this playlist.',
          )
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
      setErrorText(null)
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
      const err = driveError()
      if (err !== null && err !== '') {
        clearPendingPlaylistSync()
        setErrorText(err)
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
                <p class={styles.kicker}>Party TV Playlist</p>
                <h4 id={titleId}>
                  <Show
                    when={step() === 'syncing'}
                    fallback={`Sync “${pl().name}” to Drive`}
                  >
                    Syncing “{pl().name}”
                  </Show>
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
                  aria-label="Close"
                >
                  <X />
                </button>
              </Show>
            </header>

            <div class={styles.body}>
              <Show when={step() === 'audit'}>
                <Show when={errorText() !== null}>
                  <div
                    class={styles.errorBox}
                    role="alert"
                    style={{ 'margin-bottom': '0.85rem' }}
                  >
                    <XCircle />
                    <span>{errorText()}</span>
                  </div>
                </Show>
                <Show
                  when={!auditing() && audit() !== null}
                  fallback={
                    <div class={styles.loading}>
                      <Loader2 /> Checking stems, pitch guides and lyrics…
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
                              ? `All ${a().totalTracks} ${a().totalTracks === 1 ? 'song' : 'songs'} ready`
                              : `${a().readyTracks} of ${a().totalTracks} ready`}
                          </strong>
                          <Show when={a().issueTracks > 0}>
                            <span class={styles.ratioWarn}>
                              {a().issueTracks} to check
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
                            Party queues hold up to 40 songs. The extra{' '}
                            {a().truncatedCount}{' '}
                            {a().truncatedCount === 1 ? 'song is' : 'songs are'}{' '}
                            left out of this sync.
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
                                      title={track.title}
                                    >
                                      {track.title}
                                    </div>
                                    <div class={styles.issueWhy}>
                                      {describeTrackIssues(track.issues)}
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
                                      Open song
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
                              {readyTracks().length}{' '}
                              {readyTracks().length === 1 ? 'song' : 'songs'}{' '}
                              ready with stems, pitch guide and timed lyrics
                            </summary>
                            <ul class={styles.readyList}>
                              <For each={readyTracks()}>
                                {(track) => (
                                  <li>
                                    <span class={styles.readyTitle}>
                                      {track.title}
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
                      {progress()?.percent ?? 0}%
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
                      1. Tracks to Drive
                    </span>
                    <span
                      classList={{
                        [styles.stepOn]: progress()?.phase === 'manifest',
                      }}
                    >
                      2. Save playlist manifest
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
                    <div class={styles.doneTitle}>Synced to Google Drive</div>
                    <div class={styles.doneSub}>
                      {outcome()!.syncedTracks}{' '}
                      {outcome()!.syncedTracks === 1 ? 'track' : 'tracks'} ready
                      for Karaoke Party. Open /party on your phone to load this
                      set on TV.
                      <Show when={outcome()!.failedTracks.length > 0}>
                        {' '}
                        ({outcome()!.failedTracks.length} failed to upload and
                        were skipped.)
                      </Show>
                    </div>
                  </div>
                </div>
              </Show>

              <Show when={step() === 'error'}>
                <div class={styles.errorBox} role="alert">
                  <XCircle />
                  <span>
                    {errorText() ?? 'Could not sync this playlist to Drive.'}
                  </span>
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
                  <Download /> Save .mpplay
                </button>
                <div class={styles.footerRight}>
                  <button
                    type="button"
                    class={styles.btnCancel}
                    onClick={close}
                  >
                    Cancel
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
                    Cancel sync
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
                  Open Karaoke Party
                </a>
                <div class={styles.footerRight}>
                  <button
                    type="button"
                    class={styles.btnPrimary}
                    onClick={close}
                  >
                    Done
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
