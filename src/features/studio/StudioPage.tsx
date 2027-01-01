// Studio page — local song entry, save recovery and an integrated arrangement workspace.
import { createSignal, onCleanup, onMount, Show, untrack } from 'solid-js'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { installStudioAudioWorker } from '@/lib/studio/audio/studio-audio-client'
import { nativeDeviceApi } from '@/stores/native-shell-store'
import { showNotification } from '@/stores/notifications-store'
import { lendStudioSongs } from '@/stores/studio-songs-store'
import { createStudioClock, StudioClockContext } from './audio/studio-clock'
import type { StudioBackupTarget } from './backup/backup-target'
import { downloadStudioBackup, openStudioBackupTarget, studioBackupFileName, sweepStudioBackupCopies, } from './backup/backup-target'
import { studioSongHeld, studioSongHold } from './song-hold'
import { createStudioStorageAsk } from './storage/studio-storage-ask'
import { StudioStorageAsk } from './storage/StudioStorageAsk'
import styles from './StudioPage.module.css'
import { StudioProjectList } from './StudioProjectList'
import { StudioWorkspace } from './StudioWorkspace'
import { useStudioController } from './useStudioController'

// A backup reports in the app's notifications, as a save or an export does
// everywhere else. One channel, so a second backup's notice replaces the
// first's rather than stacking under it.
const BACKUP_NOTICE = { channel: 'studio-backup' }

export function StudioPage() {
  // Takes are read, checked and turned into waveform peaks off the page's
  // thread while the Studio is open; leaving it ends the worker.
  onCleanup(installStudioAudioWorker())
  // One clock for the visit: each song opened plays on it, and the next
  // song's graph is built before its first Play (studio-clock.ts). The
  // native app lends its own.
  const clock = untrack(nativeDeviceApi) ? null : createStudioClock()
  onCleanup(() => clock?.close())
  // The first import on a device asks how its audio is kept.
  const storageAsk = createStudioStorageAsk()
  const studio = useStudioController({ askStorage: storageAsk.request })
  /** Work a reload would lose: unsaved edits, an import or a save in flight. */
  const workAtStake = (): boolean =>
    studio.hasUnsavedChanges() ||
    studio.importing() ||
    studio.saveState() === 'saving'
  const [library, setLibrary] = createSignal(true)
  // The panel a song opens with: Export when the list asks for it. A new
  // song opens with none, its empty state showing the ways to start.
  const [startPanel, setStartPanel] = createSignal<'export' | null>(null)
  const [confirmation, setConfirmation] = createSignal<
    'delete' | 'discard' | null
  >(null)
  let backupInput!: HTMLInputElement
  const blocked = () => studio.busy() || studio.hasUnsavedChanges()
  onMount(() => void sweepStudioBackupCopies())

  async function create(): Promise<void> {
    if (await studio.create()) {
      setStartPanel(null)
      setLibrary(false)
    }
  }

  async function open(
    id: string,
    panel: 'export' | null = null,
  ): Promise<void> {
    await studio.open(id)
    if (studio.project()?.id === id) {
      setStartPanel(panel)
      setLibrary(false)
    }
  }

  // The sidebar's song list switches songs here (studio-songs-store), on
  // the page's terms. A take holds the switch, as it holds leaving the tab,
  // and so does an Export, Compare or Auto-balance, which the switch would
  // end (song-hold.ts); so do an import, a song task, and changes a save
  // cannot keep. A save in flight does not: openForBackup lets it land
  // first, as a backup from the list does, then opens through the same
  // checks as the list's own rows, which refuse a take that started during
  // the wait.
  const switchHold = (): string | null => {
    const held = studioSongHold('Stop the take to switch songs.')
    if (held !== null) return held
    if (studio.importing())
      return 'Studio is adding audio to this song. Switch once it is in.'
    if (studio.editBlocked() && !studio.loading())
      return 'Studio is busy with this song. Switch once it finishes.'
    if (studio.hasUnsavedChanges() && studio.saveState() !== 'saving')
      return 'Keep or discard this song’s unsaved changes first.'
    return null
  }

  // From a pick until its switch settles, the rail holds every other row:
  // a second pick would otherwise queue silently behind the first's wait.
  const [switching, setSwitching] = createSignal(false)

  async function switchSong(id: string): Promise<void> {
    if (studio.project()?.id !== id) {
      if (switching() || switchHold() !== null || studio.loading()) return
      if (!studio.canBackup(id)) return
      setSwitching(true)
      // The picked song's workspace mounts inside the switch and reads the
      // start panel only then: an Export asked for another song is not for it.
      setStartPanel(null)
      try {
        // The controller asks again once the save has landed, take included.
        if (!(await studio.openForBackup(id))) return
      } finally {
        setSwitching(false)
      }
    }
    // The song is open now, or was already, behind the library: show it.
    if (studio.project()?.id === id) {
      setStartPanel(null)
      setLibrary(false)
    }
  }

  // The rail's New song is the page's own New song, held by the switch's
  // checks too, and it holds the rail like a pick until the song opens.
  // The new song's workspace mounts before the create returns, so no start
  // panel is left asked for it.
  async function createFromRail(): Promise<void> {
    if (switching() || switchHold() !== null || blocked()) return
    setSwitching(true)
    setStartPanel(null)
    try {
      await create()
    } finally {
      setSwitching(false)
    }
  }

  onCleanup(
    lendStudioSongs({
      songs: studio.projects,
      openId: () => studio.project()?.id ?? null,
      hold: switchHold,
      opening: () => studio.loading() || switching(),
      open: switchSong,
      canCreate: () => !blocked(),
      create: createFromRail,
    }),
  )

  // A backup asks where it goes first, while the click still counts as the
  // person's: Chromium refuses a save picker opened seconds later. Chromium
  // also empties the file picked at once, so the song is asked first whether
  // its backup can start, and the name suggested is a new one each minute.
  function chooseBackupTarget(
    title: string | undefined,
  ): Promise<StudioBackupTarget | null> {
    return openStudioBackupTarget(studioBackupFileName(title, new Date()))
  }

  // A backup from the list loads the song behind the list, once a save in
  // flight lands, and saves its file.
  async function backupFromList(id: string): Promise<void> {
    if (!studio.canBackup(id)) return
    const title = studio.projects().find((song) => song.id === id)?.title
    const target = await chooseBackupTarget(title)
    if (!target) return
    if (await studio.openForBackup(id)) await saveBackup(target)
    else await target.discard()
  }

  async function downloadBackup(): Promise<void> {
    if (!studio.canBackup()) return
    const target = await chooseBackupTarget(studio.project()?.title)
    if (target) await saveBackup(target)
  }

  async function saveBackup(target: StudioBackupTarget): Promise<void> {
    if (!(await studio.backup(target))) {
      await target.discard()
      return
    }
    try {
      const file = await target.close()
      if (file) downloadStudioBackup(target, file)
      showNotification(
        file
          ? `Backup downloading as "${target.name}".`
          : `Backup saved as "${target.name}".`,
        'success',
        BACKUP_NOTICE,
      )
    } catch {
      await target.discard()
      showNotification(
        target.kind === 'file'
          ? 'The backup could not be saved. Try Save project backup again.'
          : 'The backup could not download. Try Save project backup again.',
        'error',
        BACKUP_NOTICE,
      )
    }
  }

  return (
    // `data-voice-pill-in-sidebar`: the lanes' headers fill the corner
    // beside the sidebar from top to foot, so the floating voice pill keeps
    // to the sidebar's empty foot (VoiceControlHud.module.css).
    <section class={styles.page} aria-label="Studio" data-voice-pill-in-sidebar>
      <input
        ref={backupInput}
        hidden
        type="file"
        aria-label="Open project backup"
        accept=".mpstudio"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (!file) return
          void studio.restore(file).then((restored) => {
            if (restored) {
              setStartPanel(null)
              setLibrary(false)
            }
          })
        }}
      />
      <Show when={studio.problem()}>
        {(problem) => (
          <div class={styles.notice} role="alert">
            <p>{problem()}</p>
            <div class={styles.actions}>
              <Show when={studio.saveState() === 'error' && studio.writable()}>
                <button
                  type="button"
                  class={styles.button}
                  disabled={studio.busy()}
                  onClick={() => void studio.retrySave()}
                >
                  Retry save
                </button>
              </Show>
              <Show when={studio.project()}>
                {/* Editing went to another tab: the way back is here, as the
                    workspace's own notice stands aside for this banner. */}
                <Show when={!studio.writable()}>
                  <button
                    type="button"
                    class={styles.button}
                    disabled={studio.busy() || studioSongHeld()}
                    onClick={() => void studio.takeOver()}
                  >
                    Edit in this tab
                  </button>
                </Show>
                <button
                  type="button"
                  class={styles.button}
                  disabled={studio.busy() || studioSongHeld()}
                  onClick={() => void studio.fork()}
                >
                  Make a copy
                </button>
                <button
                  type="button"
                  class={styles.button}
                  disabled={studio.busy()}
                  onClick={() => void downloadBackup()}
                >
                  Save project backup
                </button>
                {/* Nothing unsaved, importing or saving: a reload has nothing
                    to discard or ask. */}
                <button
                  type="button"
                  class={styles.button}
                  disabled={studio.busy() || studioSongHeld()}
                  onClick={() =>
                    workAtStake()
                      ? setConfirmation('discard')
                      : void studio.discardAndReload()
                  }
                >
                  {workAtStake() ? 'Discard changes and reload' : 'Reload'}
                </button>
              </Show>
            </div>
            {/* The copy, the takeover and the reload each open a song, which
                would cut off a take or end a render: they wait for it. */}
            <Show
              when={
                studio.project() &&
                studioSongHold('Stop the take to copy or reload this song.')
              }
            >
              {(line) => (
                <p class={styles.help} role="status" data-studio-song-hold="">
                  {line()}
                </p>
              )}
            </Show>
          </div>
        )}
      </Show>
      <Show
        when={!studio.loading()}
        fallback={
          <p class={styles.loading} role="status">
            Opening project…
          </p>
        }
      >
        <Show
          when={!library() && studio.project()}
          fallback={
            <StudioProjectList
              projects={studio.projects()}
              activeId={studio.project()?.id}
              protection={studio.protection()}
              blocked={blocked()}
              onCreate={() => void create()}
              onOpen={(id) => void open(id)}
              onExport={(id) => void open(id, 'export')}
              onBackup={(id) => void backupFromList(id)}
              onRestore={() => backupInput.click()}
            />
          }
        >
          <Show when={studio.project()?.id} keyed>
            {(_id) => (
              <StudioClockContext.Provider value={clock}>
                <StudioWorkspace
                  studio={studio}
                  startPanel={startPanel()}
                  onLibrary={() => {
                    setLibrary(true)
                    void studio.refreshProjects()
                  }}
                  onBackup={() => void downloadBackup()}
                  onDelete={() => setConfirmation('delete')}
                />
              </StudioClockContext.Provider>
            )}
          </Show>
        </Show>
      </Show>
      <ConfirmDialog
        open={confirmation() !== null}
        title={
          confirmation() === 'delete' ? (
            <>
              Delete “
              <strong>{studio.project()?.title ?? 'this project'}</strong>
              ”?
            </>
          ) : (
            'Discard changes?'
          )
        }
        message={
          confirmation() === 'delete'
            ? 'This removes the project and its audio copies from this browser. Your original takes stay in the app.'
            : 'Your unsaved changes will be lost. Save a backup or make a copy first if you want to keep them.'
        }
        confirmLabel={
          confirmation() === 'delete' ? 'Delete project' : 'Discard and reload'
        }
        tone="danger"
        onCancel={() => setConfirmation(null)}
        onConfirm={() => {
          const action = confirmation()
          setConfirmation(null)
          if (action === 'delete')
            void studio.deleteProject().then(() => {
              if (!studio.project()) setLibrary(true)
            })
          else void studio.discardAndReload()
        }}
      />
      <StudioStorageAsk ask={storageAsk} />
    </section>
  )
}
