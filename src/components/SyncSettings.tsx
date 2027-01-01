// ── SyncSettings ──────────────────────────────────────────────────────
// Settings → Sync: what this device holds, and what the account knows.
//
// Four jobs. The first is honest reporting — how much storage this
// browser has given us and how much of it the library is using. Every
// quota figure behind the device-sync plan came from a secondary source
// that refused to be fetched; this is where the real number arrives, from
// the phone in somebody's hand.
//
// The second is whether that storage is safe. Capacity turned out not to
// be the constraint on any device measured; eviction is. A browser that
// reclaims space takes the library with it, which is the exact failure
// sync exists to prevent, so persistence gets a state and a button here.
//
// The third is the library list: how many songs are here, how many the
// account knows about, and how many of those this device cannot play.
//
// The fourth is Google Drive — the transport that answers the question
// the other three only describe. A device can be lost; a Drive folder
// survives it.
//
// See docs/plans/device-sync.md.

import type { Component } from 'solid-js'
import { createSignal, For, onMount, Show } from 'solid-js'
import { storageEstimate } from '@/db/durable-write'
import { isStoragePersisted, requestPersistentStorage, } from '@/db/persistent-storage'
import { accountHeld, takeDriveConnectResult } from '@/db/services/auth-service'
import { finishDriveConnect } from '@/db/services/drive-connect-service'
import { refreshSyncedPlaylists } from '@/db/services/playlist-drive-sync'
import { readLibraryManifests, syncLibraryList, } from '@/db/services/song-manifest-service'
import { DRIVE_TROUBLE } from '@/lib/drive/drive-trouble.messages'
import { formatHundredths } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { isStandalone, needsIosInstallHint } from '@/lib/pwa-install'
import { syncTitle } from '@/lib/sync/sync-words'
import type { DriveJob } from '@/stores/drive-sync-store'
import { backUpToDrive, connectDrive, disconnectDriveSync, driveBusy, driveEmail, driveError, driveFolderId, driveJob, driveJobFailures, driveJobStopping, driveScan, driveState, refreshDriveStatus, restoreFromDrive, scanDrive, stopDriveJob, } from '@/stores/drive-sync-store'
import { getAllUvrSessions, whenSessionStoreReady } from '@/stores/uvr-store'
import { LinkChain, RotateCcw } from './icons'
import { InstallAppButton } from './InstallAppButton'
import { SETTINGS_SYNC } from './settings-sync.messages'
import { countInBold, megabytes } from './settings-sync-lines'
import panel from './SettingsPanel.module.css'
import { Spinner } from './shared/Spinner'
import { SyncDrivePlaylists } from './SyncDrivePlaylists'
import styles from './SyncSettings.module.css'

/** Why there is no connection, by the key of its sentence. */
type ConnectRefusal =
  | 'declined'
  | 'notLasting'
  | 'notSaved'
  | 'notConnected'
  | 'notChecked'

/** The same for the words the worker has for an attempt without a grant. */
const CONNECT_REFUSALS: Partial<Record<string, ConnectRefusal>> = {
  declined: 'declined',
  no_refresh_token: 'notLasting',
  store_failed: 'notSaved',
}

export const SyncSettings: Component = () => {
  const [storage, setStorage] = createSignal<{
    usage: number
    quota: number
  } | null>(null)
  const [here, setHere] = createSignal(0)
  const [known, setKnown] = createSignal(0)
  const [elsewhere, setElsewhere] = createSignal(0)
  const [persisted, setPersisted] = createSignal<boolean | null>(null)
  const [busy, setBusy] = createSignal(false)
  const [asking, setAsking] = createSignal(false)
  const [refused, setRefused] = createSignal(false)
  const [checked, setChecked] = createSignal(false)
  const [connectRefusal, setConnectRefusal] =
    createSignal<ConnectRefusal | null>(null)
  // The restore picker's memory is the songs someone UNticked, so a fresh
  // scan arrives with everything chosen — the common case stays one press.
  const [skippedRestore, setSkippedRestore] = createSignal<ReadonlySet<string>>(
    new Set(),
  )

  const restoreChoices = () => driveScan()?.toRestore ?? []
  const chosenRestore = () =>
    restoreChoices().filter((c) => !skippedRestore().has(c.fileHash))
  const toggleRestorePick = (fileHash: string): void => {
    setSkippedRestore((prev) => {
      const next = new Set(prev)
      if (next.has(fileHash)) next.delete(fileHash)
      else next.add(fileHash)
      return next
    })
  }

  // Check again passes userAction: the person asked, so its first read goes
  // even while the API is out of reach (api-reachability.ts).
  const refresh = async (
    options: { userAction?: boolean } = {},
  ): Promise<void> => {
    setBusy(true)
    try {
      // The session cache fills from IndexedDB asynchronously at app
      // boot. Reloading straight into Settings used to race it and show
      // "0 songs on this device" to somebody whose library was merely
      // still loading — until they happened to visit the Karaoke tab.
      await whenSessionStoreReady()
      const sessions = getAllUvrSessions()
      setHere(sessions.filter((s) => s.status === 'completed').length)
      const missing = await syncLibraryList(sessions, options)
      setElsewhere(missing.length)
      setKnown((await readLibraryManifests()).length)
      setStorage(await storageEstimate())
      setPersisted(await isStoragePersisted())
    } finally {
      setBusy(false)
      setChecked(true)
    }
  }

  onMount(() => {
    void refresh()
    if (!accountHeld()) return
    void resolveConnectReturn()
  })

  /**
   * Finish and report a connect-Drive redirect.
   *
   * The worker now hands the grant back sealed (it cannot store it in the
   * callback — see finishDriveConnect), so a `pending` result is committed
   * here with an authenticated call before its outcome is known. `ok`/`error`
   * cover a callback that answered the old way.
   */
  async function resolveConnectReturn(): Promise<void> {
    let result = takeDriveConnectResult()
    if (result !== null && 'pending' in result) {
      result = await finishDriveConnect(result.pending)
    }
    // A connect attempt that came back refused left its reason in the
    // redirect; without surfacing it the page would simply still say
    // "not connected" and the button would look broken.
    if (result !== null && 'ok' in result && !result.ok) {
      setConnectRefusal(CONNECT_REFUSALS[result.error] ?? 'notConnected')
    }
    // Caught, not merely voided: an unhandled rejection here would leave
    // driveState at 'unknown' forever with nothing on screen saying why.
    try {
      await refreshDriveStatus()
      if (driveState() !== 'connected') return
      // Straight into the comparison whenever Drive is connected: the
      // check is one folder listing, and the section should open with
      // answers, not another button. A scan already held from this
      // session stays — except on the way back from a fresh connect,
      // where the person pressed a button expecting to see their songs.
      const freshConnect = result !== null && 'ok' in result && result.ok
      if (driveScan() === null || freshConnect) {
        void scanDrive()
      }
      if (!IS_NATIVE_BUILD) {
        void refreshSyncedPlaylists()
      }
    } catch {
      setConnectRefusal('notChecked')
    }
  }

  /**
   * Ask the browser to keep the library.
   *
   * Not `ensurePersistentStorage()`: that is the automatic follow-up to a
   * separation and spends a single attempt quietly, so a button wired to
   * it would do nothing the second time it was pressed. This is somebody
   * asking, so it asks.
   */
  const askToKeep = async (): Promise<void> => {
    setAsking(true)
    try {
      const granted = await requestPersistentStorage()
      setPersisted(await isStoragePersisted())
      // A refusal leaves every word on this page unchanged, so without
      // this the button reads as broken rather than as answered.
      setRefused(!granted)
    } finally {
      setAsking(false)
    }
  }

  /** Whether this device is an iPhone or iPad that can only self-install. */
  const iosHint = (): boolean => needsIosInstallHint()

  const percentUsed = (): number | null => {
    const s = storage()
    if (s === null || s.quota <= 0) return null
    return Math.min(100, (s.usage / s.quota) * 100)
  }

  /** How much is used of how much, each in a slot, and the share if any. */
  const storageLine = (): string => {
    const sizes = slots('used', 'quota')
    const percent = percentUsed() ?? 0
    return percent > 0
      ? SETTINGS_SYNC.storageShare({
          ...sizes,
          share: formatHundredths(percent, 1),
        })
      : SETTINGS_SYNC.storageUsed(sizes)
  }

  /** What is on its way, and the song once it has a name. That one is quoted,
   *  so the page's words and the song's never read as one phrase. */
  const jobLine = (job: DriveJob): string => {
    const backup = job.kind === 'backup'
    if (job.title === '') {
      return backup ? SETTINGS_SYNC.backingUp : SETTINGS_SYNC.restoring
    }
    const song = { title: syncTitle(job) }
    return backup
      ? SETTINGS_SYNC.backingUpSong(song)
      : SETTINGS_SYNC.restoringSong(song)
  }

  return (
    <>
      <div class={panel.settingsSection}>
        <h3 class={panel.settingsSectionTitle}>{SETTINGS_SYNC.storage}</h3>
        <div class={panel.settingsDivider} />

        <Show
          when={storage()}
          fallback={
            <p class={styles.stat}>
              <Show when={checked()} fallback={SETTINGS_SYNC.checking}>
                {SETTINGS_SYNC.storageUnknown}
              </Show>
            </p>
          }
        >
          {(s) => (
            <p class={styles.stat}>
              {withSlots(storageLine(), {
                used: () => <strong>{megabytes(s().usage)}</strong>,
                quota: () => <strong>{megabytes(s().quota)}</strong>,
              })}
            </p>
          )}
        </Show>

        <p class={styles.note}>{SETTINGS_SYNC.storageText}</p>

        <p class={styles.stat}>
          <Show
            when={persisted() !== null}
            fallback={SETTINGS_SYNC.keptUnknown}
          >
            {persisted() === true ? SETTINGS_SYNC.kept : SETTINGS_SYNC.notKept}
          </Show>
        </p>

        <Show when={persisted() !== true}>
          <button
            type="button"
            class={`${panel.settingsActionBtn} ${styles.action}`}
            disabled={asking()}
            onClick={() => void askToKeep()}
          >
            {asking() ? SETTINGS_SYNC.asking : SETTINGS_SYNC.keep}
          </button>
          <p class={styles.note}>
            {refused() ? SETTINGS_SYNC.keepRefused : SETTINGS_SYNC.keepText}
          </p>
        </Show>

        {/* The iPhone answer, and it is not a workaround: adding to the
            Home Screen is what makes Safari grant persistence, measured on a
            real device. Safari also purges script-writable storage after
            about a week without a visit, and a home-screen app is the
            documented exemption — so on iOS this is the difference between
            a library that survives and one that quietly does not. */}
        <Show when={!isStandalone() && (persisted() !== true || iosHint())}>
          <div class={styles.install}>
            <p class={styles.note}>
              {iosHint() ? SETTINGS_SYNC.installOnApple : SETTINGS_SYNC.install}
            </p>
            <InstallAppButton variant="panel" />
          </div>
        </Show>
      </div>

      <div class={panel.settingsSection}>
        <div class={styles.sectionHead}>
          <h3 class={panel.settingsSectionTitle}>{SETTINGS_SYNC.library}</h3>
          <button
            type="button"
            class={`${panel.settingsActionBtn} ${styles.iconAction}`}
            disabled={busy()}
            onClick={() => void refresh({ userAction: true })}
            aria-label={SETTINGS_SYNC.checkAgain}
            title={SETTINGS_SYNC.checkAgain}
          >
            {/* The arrow is right as the ACTION; it was only ever wrong as
                the progress indicator, where its arrowhead gave the eye a
                landmark to follow round. */}
            <Show when={busy()} fallback={<RotateCcw size={16} />}>
              <Spinner size={16} />
            </Show>
          </button>
        </div>
        <div class={panel.settingsDivider} />

        <p class={styles.stat}>
          {countInBold(SETTINGS_SYNC.songsHere, here())}
          <Show when={known() > 0}>
            {' · '}
            {countInBold(SETTINGS_SYNC.songsInAccount, known())}
          </Show>
          <Show when={elsewhere() > 0}>
            {' · '}
            {countInBold(SETTINGS_SYNC.songsElsewhere, elsewhere())}
          </Show>
        </p>

        <p class={styles.note}>
          {withSlots(SETTINGS_SYNC.libraryText(slots('list')), {
            list: () => <em>{SETTINGS_SYNC.libraryList}</em>,
          })}
        </p>
      </div>

      <div class={panel.settingsSection} data-settings-anchor="drive-backup">
        <div class={styles.sectionHead}>
          <h3 class={panel.settingsSectionTitle}>{SETTINGS_SYNC.drive}</h3>
          {/* The check is automatic; the arrow is the nudge for forcing
              one. It spins only for a scan — during a backup it would
              otherwise claim a check that is not running. */}
          <Show when={accountHeld() && driveState() === 'connected'}>
            <button
              type="button"
              class={`${panel.settingsActionBtn} ${styles.iconAction}`}
              disabled={driveBusy()}
              onClick={() => {
                void scanDrive({ userAction: true })
                if (!IS_NATIVE_BUILD) {
                  void refreshSyncedPlaylists({ userAction: true })
                }
              }}
              aria-label={SETTINGS_SYNC.checkDrive}
              title={SETTINGS_SYNC.checkDrive}
            >
              <Show
                when={driveBusy() && driveJob() === null}
                fallback={<RotateCcw size={16} />}
              >
                <Spinner size={16} />
              </Show>
            </button>
          </Show>
        </div>
        <div class={panel.settingsDivider} />

        <Show
          when={accountHeld()}
          fallback={<p class={styles.note}>{SETTINGS_SYNC.signInFirst}</p>}
        >
          {/* 'unknown' is not 'disconnected'. Painting the unresolved
              state as a refusal flashes a Connect button on every open,
              and on a slow link it stays live long enough to tap --
              sending somebody out to Google consent for a Drive they
              already connected. */}
          <Show when={driveState() === 'unknown'}>
            <p class={styles.stat}>{SETTINGS_SYNC.checkingConnection}</p>
          </Show>

          <Show when={driveState() === 'disconnected'}>
            <p class={styles.note}>{SETTINGS_SYNC.driveText}</p>
            <div class={styles.actions}>
              <button
                type="button"
                class={panel.settingsActionBtn}
                disabled={driveBusy()}
                onClick={() => void connectDrive()}
              >
                {driveBusy() ? SETTINGS_SYNC.starting : SETTINGS_SYNC.connect}
              </button>
            </div>
            <Show when={connectRefusal()}>
              {(reason) => <p class={styles.warn}>{DRIVE_TROUBLE[reason()]}</p>}
            </Show>
          </Show>

          <Show when={driveState() === 'connected'}>
            <p class={styles.stat}>
              <Show when={driveEmail()} fallback={SETTINGS_SYNC.connected}>
                {(email) => (
                  <>{SETTINGS_SYNC.connectedAs({ email: email() })}</>
                )}
              </Show>
            </p>

            {/* The auto-check in flight. Indeterminate on purpose:
                listing a folder has no honest fraction, and the bar only
                exists so a slow connection reads as checking, not stuck. */}
            <Show when={driveBusy() && driveJob() === null}>
              <div
                class={styles.scanTrack}
                role="progressbar"
                aria-label={SETTINGS_SYNC.checkingDrive}
              >
                <div class={styles.scanFill} />
              </div>
            </Show>

            <Show when={driveScan()}>
              {(scan) => (
                <p class={styles.stat}>
                  {countInBold(SETTINGS_SYNC.songsInDrive, scan().inDrive)}
                  <Show when={scan().toBackUp.length > 0}>
                    {' · '}
                    {countInBold(
                      SETTINGS_SYNC.onlyHere,
                      scan().toBackUp.length,
                    )}
                  </Show>
                  <Show when={scan().toRestore.length > 0}>
                    {' · '}
                    {countInBold(
                      SETTINGS_SYNC.onlyInDrive,
                      scan().toRestore.length,
                    )}
                  </Show>
                  <Show
                    when={
                      scan().toBackUp.length === 0 &&
                      scan().toRestore.length === 0
                    }
                  >
                    {` · ${SETTINGS_SYNC.bothTheSame}`}
                  </Show>
                </p>
              )}
            </Show>

            {/* What Drive holds that this device does not, each row
                choosable — a hundred-song Drive must not mean
                all-or-nothing. Hidden while a job runs; the progress
                block owns that space. */}
            <Show when={restoreChoices().length > 0 && driveJob() === null}>
              <div
                class={styles.pickList}
                role="group"
                aria-label={SETTINGS_SYNC.toRestore}
              >
                <label class={`${styles.pickRow} ${styles.pickHead}`}>
                  <input
                    type="checkbox"
                    checked={chosenRestore().length === restoreChoices().length}
                    onChange={(e) =>
                      setSkippedRestore(
                        e.currentTarget.checked
                          ? new Set()
                          : new Set(restoreChoices().map((c) => c.fileHash)),
                      )
                    }
                  />
                  <span class={styles.pickTitle}>
                    {SETTINGS_SYNC.allToRestore}
                  </span>
                  <span class={styles.pickSize}>
                    {SETTINGS_SYNC.chosen(chosenRestore().length, {
                      total: restoreChoices().length,
                    })}
                  </span>
                </label>
                <For each={restoreChoices()}>
                  {(candidate) => (
                    <label class={styles.pickRow}>
                      <input
                        type="checkbox"
                        checked={!skippedRestore().has(candidate.fileHash)}
                        onChange={() => toggleRestorePick(candidate.fileHash)}
                      />
                      <span class={styles.pickTitle}>
                        {syncTitle(candidate)}
                      </span>
                      <Show when={candidate.bytes !== undefined}>
                        <span class={styles.pickSize}>
                          {megabytes(candidate.bytes ?? 0)}
                        </span>
                      </Show>
                    </label>
                  )}
                </For>
              </div>
            </Show>

            <Show when={driveJob()}>
              {(job) => (
                <div class={styles.progress}>
                  <div class={styles.progressLabel}>
                    <span class={styles.progressTitle}>{jobLine(job())}</span>
                    <span class={styles.progressCount}>
                      {job().done} / {job().total}
                      <Show
                        when={
                          job().movedBytes !== null && job().totalBytes !== null
                        }
                      >
                        {' · '}
                        {SETTINGS_SYNC.moved({
                          moved: megabytes(job().movedBytes ?? 0),
                          total: megabytes(job().totalBytes ?? 0),
                        })}
                      </Show>
                    </span>
                  </div>
                  <div class={styles.progressTrack}>
                    <div
                      class={styles.progressFill}
                      style={{
                        // Whole songs plus the fraction through this one:
                        // a bar that only moved between songs would sit
                        // still for the minutes a song takes to pack.
                        width: `${Math.min(
                          100,
                          ((job().done + job().ratio) /
                            Math.max(1, job().total)) *
                            100,
                        )}%`,
                      }}
                    />
                  </div>
                  <Show when={job().failed > 0}>
                    <p class={styles.warn}>
                      {SETTINGS_SYNC.failedSoFar(job().failed)}
                    </p>
                  </Show>
                  <p class={styles.note}>{SETTINGS_SYNC.keepOpen}</p>
                </div>
              )}
            </Show>

            <Show when={driveJob() === null && driveJobFailures().length > 0}>
              <div class={styles.warn}>
                <p>{SETTINGS_SYNC.failed(driveJobFailures().length)}</p>
                <ul>
                  <For each={driveJobFailures()}>
                    {(failure) => (
                      <li>
                        {SETTINGS_SYNC.failedSong({
                          title: syncTitle(failure),
                          reason: failure.reason,
                        })}
                      </li>
                    )}
                  </For>
                </ul>
              </div>
            </Show>

            <div class={styles.actions}>
              <Show
                when={driveJob() === null}
                fallback={
                  <button
                    type="button"
                    class={panel.settingsActionBtn}
                    disabled={driveJobStopping()}
                    onClick={() => stopDriveJob()}
                  >
                    {driveJobStopping()
                      ? SETTINGS_SYNC.stopping
                      : SETTINGS_SYNC.stop}
                  </button>
                }
              >
                <Show when={(driveScan()?.toBackUp.length ?? 0) > 0}>
                  <button
                    type="button"
                    class={panel.settingsActionBtn}
                    disabled={driveBusy()}
                    onClick={() => void backUpToDrive({ userAction: true })}
                  >
                    {SETTINGS_SYNC.backUp(driveScan()?.toBackUp.length ?? 0)}
                  </button>
                </Show>
                <Show when={restoreChoices().length > 0}>
                  <button
                    type="button"
                    class={panel.settingsActionBtn}
                    disabled={driveBusy() || chosenRestore().length === 0}
                    onClick={() =>
                      void restoreFromDrive(
                        chosenRestore().map((c) => c.fileHash),
                        { userAction: true },
                      )
                    }
                  >
                    {SETTINGS_SYNC.restore(chosenRestore().length)}
                  </button>
                </Show>
                <Show when={driveFolderId()}>
                  {(folderId) => (
                    <a
                      class={panel.settingsActionBtn}
                      href={`https://drive.google.com/drive/folders/${folderId()}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <LinkChain size={14} />
                      {SETTINGS_SYNC.openDrive}
                    </a>
                  )}
                </Show>
                <button
                  type="button"
                  class={panel.settingsActionBtn}
                  disabled={driveBusy()}
                  onClick={() => void disconnectDriveSync()}
                >
                  {SETTINGS_SYNC.disconnect}
                </button>
              </Show>
            </div>

            {IS_NATIVE_BUILD ? null : <SyncDrivePlaylists />}

            <p class={styles.note}>{SETTINGS_SYNC.folderText}</p>
          </Show>

          <Show when={driveError()}>
            {(message) => <p class={styles.warn}>{message()}</p>}
          </Show>
        </Show>
      </div>
    </>
  )
}
