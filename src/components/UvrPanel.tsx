// ============================================================
// UVR Panel - Unified Vocal Separation Interface
// ============================================================

import type { Component } from 'solid-js'
import { batch, createEffect, createMemo, createResource, createSignal, For, lazy, on, onCleanup, Show, Suspense, untrack, } from 'solid-js'
import { OptionsSheet } from '@/components/mobile/OptionsSheet'
import { BusyLink, FancyDivider } from '@/components/shared'
import { oursFor, PickSongAgain, SongNeedsServer, } from '@/components/SongNeedsServer'
import { hasRoomFor } from '@/db/durable-write'
import { accountHeld } from '@/db/services/auth-service'
import { fetchBillingMe, fetchPricing } from '@/db/services/billing-service'
import type { SessionExportStemType, SessionZipInspection, } from '@/db/services/session-export-service'
import { exportAllSessions, exportGroup, importSessionsFromZip, inspectSessionLibraryExport, inspectSessionZip, isZipFile, } from '@/db/services/session-export-service'
import { deletePitchAnalysisFromDb } from '@/db/services/session-pitch-analysis-service'
import { authVersion, getAuthToken } from '@/db/services/user-service'
import { getOriginalFileBlob, getStemBlobUrl, hydrateStemUrls, saveStemBlobDurable, saveStemFingerprintData, } from '@/db/services/uvr-service'
import { ensureSessionHydrated, useKaraokePlaylistRunner, } from '@/features/stem-mixer/karaoke-playlist-runner'
import type { PlayAlongPreset, PlayAlongStemKey, } from '@/features/stem-mixer/play-along'
import { offerTourOnce } from '@/features/tours/offerTourOnce'
import { formatFileSize } from '@/lib/audio-accept'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { IS_DIAGNOSTIC_BUILD } from '@/lib/defaults'
import { deviceNoun } from '@/lib/device-noun'
import { isTvDevice } from '@/lib/device-tier'
import { fuzzyScore } from '@/lib/fuzzy-match'
import { KARAOKE_NIGHT_PATH, KARAOKE_VERSE_HREF, karaokeNightSessionUrl, } from '@/lib/karaoke-night-link'
import { extractTitle } from '@/lib/lyrics-service'
import { generateVocalMidi } from '@/lib/midi-generator'
import { CAN_TAKE_PAYMENT, IS_NATIVE_BUILD } from '@/lib/native-build'
import { failureText, NO_ANSWER_TEXT } from '@/lib/no-answer-copy'
import { leaveFor } from '@/lib/page-leave'
import { addStemFingerprint } from '@/lib/shazam/melody-fingerprints'
import { extractStemFingerprint } from '@/lib/shazam/stem-fingerprinter'
import type { LivePitchContour, MatchCandidate } from '@/lib/shazam/types'
import { creditsForSong } from '@/lib/song-credits'
import { SONG_NEEDS_SERVER } from '@/lib/song-needs-server.messages'
import { nothingToPickAgain, pickSongAgain } from '@/lib/song-to-pick-again'
import { splitsHere } from '@/lib/splits-here'
import { createPersistedSignal } from '@/lib/storage'
import { isE2ETestMode } from '@/lib/test-utils'
import { isNarrow, isPhoneStage } from '@/lib/use-viewport'
import { getProcessStatus, LOCAL_MAX_UPLOAD_BYTES, offlineCloudSeparationMessage, SERVER_MAX_UPLOAD_BYTES, UVR_DEFAULT_MULTI_STEM_MODEL, uvrLengthFactor, } from '@/lib/uvr-api'
import { startManagedStemSplit } from '@/lib/uvr-auto-resume'
import { deleteUvrSessionWithWarning } from '@/lib/uvr-delete'
import { cancelSong, songLeftByCancel, startCollecting, stopCollecting, } from '@/lib/uvr-paid-song'
import type { ProcessingCallbacks } from '@/lib/uvr-processing-pipeline'
import { destroyPipeline, getActiveProvider, isServerPollActive, preInitModel, resumeServerSession, runUvrPipeline, } from '@/lib/uvr-processing-pipeline'
import { claimSong, RunReplaced } from '@/lib/uvr-run-replaced'
import { prepareUvrSong, songIsHere } from '@/lib/uvr-song-preparation'
import type { StemSplitPart } from '@/lib/uvr-stem-split'
import { PART_STEM_DISPLAY, StemSplitError } from '@/lib/uvr-stem-split'
import type { UvrUploadQueueWorkerContext } from '@/lib/uvr-upload-queue'
import { isTerminalUploadQueueStatus, MAX_UVR_UPLOAD_QUEUE_ITEMS, } from '@/lib/uvr-upload-queue'
import type { UvrProcessingMode, UvrSession } from '@/stores/app-store'
import { addSessionToGroup, cancelUvrSession, clearUvrProcessingMode, collectableJob, completeUvrSession, createGroup, currentUvrSession, deleteAllUvrSessions, getAllUvrSessions, getAllUvrSessionsReactive, getGroupsReactive, getUvrProcessingMode, getUvrSession, isSessionStoreReady, karaokeActiveGroupId, resumableServerSessions, retryUvrSession, saveAllUvrSessions, sessionLostOnLeave, setCurrentUvrSession, setErrorUvrSession, setKaraokeActiveGroupId, setUvrForceWebGpu, setUvrProcessingMode, setUvrSessionResuming, startTour, startUvrSession, STEM_MIXER_TOUR_STEPS, stemMixerTourRunning, updateUvrSessionOutputs, uvrForceWebGpu, uvrModelError, uvrModelStatus, uvrProcessingMode, uvrProcessingModeChoice, uvrProcessingModeKnown, } from '@/stores/app-store'
import { balanceVersion, refreshBalance } from '@/stores/billing-store'
import { currentIndex, goesWithStage, isPlaylistActive, jumpTo, madeOnStage, stopPlaylist, } from '@/stores/karaoke-playlist-store'
import { karaokeAutoIndexShazam, karaokeStemDenoise, } from '@/stores/karaoke-settings-store'
import { showActionNotification, showNotification, } from '@/stores/notifications-store'
import { syncCodeToJoin } from '@/stores/sync-store'
import { openSyncModal, syncModalOpen } from '@/stores/sync-ui-store'
import { openAuthModal, openSettingsSection } from '@/stores/ui-store'
import { karaokeFocus } from '@/stores/ui-store'
import { activeUvrUploadQueueMode, setActiveUvrUploadQueueMode, uvrUploadQueue, } from '@/stores/uvr-upload-queue-store'
import { KaraokePlaylistGallery, SessionGroupTabs, StemMixer, UvrGuide, UvrLibraryElsewhere, UvrProcessControl, UvrResultViewer, UvrSessionResult, UvrStemUploadControl, UvrUploadControl, UvrUploadQueue, } from '.'
import type { LaunchOfferProgressProps } from './billing/LaunchOfferProgress'
import type { LaunchOfferRewardSheetProps } from './billing/LaunchOfferRewardSheet'
import { CheckCircle, ChevronDown, ChevronLeft, ChevronUp, Cpu, DeviceSync, ExportFile, ExportGroup, FilePlus, ImportFile, Loader2, Music, Plus, Search, Settings, SingMic, StageCurtains, Trash2, X, XCircle, Zap, } from './icons'
import { KARAOKE_STUDIO } from './karaoke-studio.messages'
import { deleteAllLine, foundLine } from './karaoke-studio-lines'
import type { SessionExportPreset } from './SessionExportDialog'
import { SessionExportDialog } from './SessionExportDialog'
import type { ExtraStemInput } from './StemMixer'
import { Tonight } from './tonight/Tonight'
import { askToEndList } from './tonight/tonight-stage'
import type { UvrStudioHosting } from './uvr-studio-hosting'
import type { UvrView } from './uvr-view'
import { isSongPage } from './uvr-view'
import type { UvrQueueWait } from './UvrUploadQueue'

const ShazamListen = lazy(async () =>
  import('@/components/ShazamListen').then((m) => ({
    default: m.ShazamListen,
  })),
)
const ShazamResults = lazy(async () =>
  import('@/components/ShazamResults').then((m) => ({
    default: m.ShazamResults,
  })),
)
// The launch offer points at the packs, so a build that cannot take payment
// carries none of it: the constant folds, the imports sit in a dead branch,
// and no chunk is emitted (see PricingPanel in SettingsPanel.tsx).
const LaunchOfferProgress: Component<LaunchOfferProgressProps> =
  CAN_TAKE_PAYMENT
    ? lazy(async () =>
        import('./billing/LaunchOfferProgress').then((m) => ({
          default: m.LaunchOfferProgress,
        })),
      )
    : () => null
const LaunchOfferRewardSheet: Component<LaunchOfferRewardSheetProps> =
  CAN_TAKE_PAYMENT
    ? lazy(async () =>
        import('./billing/LaunchOfferRewardSheet').then((m) => ({
          default: m.LaunchOfferRewardSheet,
        })),
      )
    : () => null

export type { UvrView } from './uvr-view'

/**
 * The view a panel opens on, asked for `asked`. The mixer waits for its
 * stems (handleSessionView sets it), and a native build has no song pages
 * (setCurrentView in the panel).
 */
function openingView(asked: UvrView | undefined): UvrView {
  const view = asked || 'upload'
  return view === 'mixer' || (IS_NATIVE_BUILD && isSongPage(view))
    ? 'upload'
    : view
}

const CORE_LIBRARY_EXPORT_STEMS: readonly SessionExportStemType[] = [
  'vocal',
  'instrumental',
]

interface MixerPreparationState {
  token: number
  songTitle: string
  actionLabel: string
  completed: number
  total: number
}

interface UvrPanelProps {
  /** Initial view from hash route — only used on first mount */
  initialView?: UvrView
  /** Initial session ID from hash route — loads session and navigates to results on mount */
  initialSessionId?: string
  /** Called when the active UVR session changes — used to sync URL hash */
  onSessionChange?: (sessionId: string | null) => void
  /** Called when the current view changes — used to sync URL hash */
  onViewChange?: (view: UvrView) => void
  /** Callback when practice is started */
  onPracticeStart?: (mode: 'vocal' | 'instrumental' | 'midi' | 'full') => void
  /** Callback when a session is exported */
  onExport?: (
    type: 'vocal' | 'instrumental' | 'vocal-midi' | 'instrumental-midi',
  ) => void
  /** Callback when session is viewed */
  onSessionView?: (sessionId: string) => void
  /** Callback to close panel */
  onClose?: () => void
  /** Callback when a melody is selected from Shazam results */
  onSelectMelody?: (melodyId: string) => void
  /** Callback when a stem match auto-jumps to Stem Mixer */
  onOpenStemMixer?: (sessionId: string) => void
  /** Auto-jump confidence threshold for stem matches (default 85) */
  autoJumpThreshold?: number
  /**
   * The native app's studio around the panel (plan S8 §11): it draws the
   * header and the group row, and a song chosen to sing goes back to the
   * Karaoke room. Never passed on the web.
   */
  studio?: UvrStudioHosting
}

/** The song whose "Separate again" waits for the server's word. Kept while the
 *  Studio is closed and opened again, so a second press is no second job. */
const [asking, setAsking] = createSignal<string>()

export const UvrPanel: Component<UvrPanelProps> = (props) => {
  // Note: 'mixer' is excluded from the initial value because it requires stems
  // to be populated first (async hydration). handleSessionView sets 'mixer'
  // after the stems are ready.
  const [currentView, setView] = createSignal<UvrView>(
    openingView(props.initialView),
  )
  /**
   * Every change of view goes through here. A native build has no song
   * pages: the processing and results pages show the server's GPU, signing
   * in, a share link and downloads, none of it true on a phone, and both are
   * folded out of its bundle below. The studio stays where it is, the song's
   * card says how far it is, and the room plays it.
   */
  const setCurrentView = (view: UvrView): void => {
    if (IS_NATIVE_BUILD && isSongPage(view)) return
    setView(view)
  }
  const [matchCandidates, setMatchCandidates] = createSignal<MatchCandidate[]>(
    [],
  )
  const [lastContour, setLastContour] = createSignal<LivePitchContour | null>(
    null,
  )
  const [hummingNormalized, setHummingNormalized] = createSignal(false)
  const [_onError, setOnError] = createSignal('')
  const uploadQueue = uvrUploadQueue

  // Error handling
  const showError = (message: string) => {
    console.error(message)
    setOnError(message)
    showNotification(message, 'error')
  }

  // Extract and index stem fingerprint from vocal stem audio
  const indexStemFingerprint = async (
    sessionId: string,
    originalFileName: string,
  ) => {
    // Settings > Karaoke > Shazam & Sing. Off means a finished song is never
    // fingerprinted, which is the second of work per song this costs.
    if (!karaokeAutoIndexShazam()) return
    setFingerprintingSession(sessionId)
    // getStemBlobUrl mints an object URL, which pins the whole vocal WAV until
    // it is revoked. This runs on every completed separation, so leaving it
    // unrevoked held a full-length stem per indexed song for the life of the
    // tab. Tracked here and released in the finally below, on every exit path.
    let vocalUrl: string | null = null
    try {
      vocalUrl = await getStemBlobUrl(sessionId, 'vocal')
      if (vocalUrl === null) {
        setFingerprintingSession('')
        return
      }

      const response = await fetch(vocalUrl)
      const arrayBuffer = await response.arrayBuffer()
      let audioCtx: AudioContext | null = null
      let audioBuffer: AudioBuffer
      try {
        audioCtx = new AudioContext()
        audioBuffer = await audioCtx.decodeAudioData(arrayBuffer)
      } finally {
        if (audioCtx) {
          try {
            await audioCtx.close()
          } catch {
            /* ignore */
          }
        }
      }

      const denoise = karaokeStemDenoise()
      const fp = await extractStemFingerprint(
        audioBuffer,
        { sessionId, originalFileName },
        denoise ? undefined : { maxGapSec: 0.3, minDurationSec: 0.04 },
      )

      if ('reason' in fp) {
        console.warn('[shazam] stem fingerprint skipped:', fp.reason)
        setFingerprintingSession('')
        return
      }

      await saveStemFingerprintData(sessionId, fp)
      addStemFingerprint(fp)
    } catch (err) {
      console.warn('[shazam] stem fingerprint extraction failed:', err)
    } finally {
      if (vocalUrl !== null) URL.revokeObjectURL(vocalUrl)
      setFingerprintingSession('')
    }
  }
  const [showGuide, setShowGuide] = createSignal(false)

  // The native studio around the panel draws the one options button and the
  // Group row in place of this panel's header and group tabs (plan S8 §11),
  // and drives the view and the guide through these.
  if (IS_NATIVE_BUILD) {
    untrack(() => props.studio)?.attach({
      view: currentView,
      showView: (view) => {
        setCurrentView(view)
        props.onViewChange?.(view)
        props.onSessionChange?.(null)
      },
      openGuide: () => setShowGuide(true),
    })
  }

  /**
   * Native: a song chosen to sing goes back to the Karaoke room, which hosts
   * the one zen stage, rather than onto a second one here (plan S8 §11),
   * from `seekSec` for a song found by singing. True when the room was
   * handed it.
   */
  const handToRoom = (sessionId: string, seekSec?: number): boolean => {
    const studio = props.studio
    if (studio === undefined) return false
    if (seekSec === undefined) studio.onSing(sessionId)
    else studio.onSing(sessionId, seekSec)
    return true
  }
  /** The phone's options sheet, holding what the header cannot fit. */
  const [optionsOpen, setOptionsOpen] = createSignal(false)
  const [showClearStorageConfirm, setShowClearStorageConfirm] =
    createSignal(false)

  // Close modals on Escape key
  createEffect(() => {
    if (showGuide() || showClearStorageConfirm()) {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          if (showGuide()) setShowGuide(false)
          if (showClearStorageConfirm()) setShowClearStorageConfirm(false)
        }
      }
      window.addEventListener('keydown', handleKeyDown)
      onCleanup(() => window.removeEventListener('keydown', handleKeyDown))
    }
  })

  const [deleteAllToast, setDeleteAllToast] = createSignal(false)
  const [fingerprintingSession, setFingerprintingSession] = createSignal('')
  const [midiExporting, setMidiExporting] = createSignal(false)
  const [midiExportProgress, setMidiExportProgress] = createSignal(0)
  const [prevView, setPrevView] = createSignal<UvrView>('upload')
  const [isExporting, setIsExporting] = createSignal(false)
  const [exportProgress, setExportProgress] = createSignal(0)
  const [libraryExportInspecting, setLibraryExportInspecting] =
    createSignal(false)
  const [libraryExportDialogOpen, setLibraryExportDialogOpen] =
    createSignal(false)
  const [libraryExportAvailable, setLibraryExportAvailable] = createSignal<
    SessionExportStemType[]
  >([])
  const [libraryExportSelected, setLibraryExportSelected] = createSignal<
    SessionExportStemType[]
  >([])
  const [libraryExportPreset, setLibraryExportPreset] =
    createSignal<SessionExportPreset>('all')
  const [libraryExportError, setLibraryExportError] = createSignal('')
  const [libraryExportSessionCount, setLibraryExportSessionCount] =
    createSignal(0)
  const [libraryExportSkippedCount, setLibraryExportSkippedCount] =
    createSignal(0)
  const [isImporting, setIsImporting] = createSignal(false)
  // Shared with the sidebar's Song-groups rail panel (uvr-store): on a
  // desktop the rail owns this filter, on a phone the inline tabs below do.
  const activeGroupId = karaokeActiveGroupId
  const setActiveGroupId = setKaraokeActiveGroupId
  const [sessionSearch, setSessionSearch] = createSignal('')
  // A scanned QR link (#/sync:CODE) lands on this tab with the code
  // stashed. Opening the modal is the only thing the code is FOR — the
  // modal takes it on mount, skips the chooser and joins by itself, so
  // leaving it stashed until somebody happens to press the sync button
  // strands the scan halfway. One-shot by construction: the modal's
  // takeSyncCodeToJoin() clears the signal this effect watches.
  createEffect(() => {
    if (syncCodeToJoin() !== null && !untrack(syncModalOpen)) {
      openSyncModal()
    }
  })
  const [sessionGalleryOpen, setSessionGalleryOpen] = createPersistedSignal(
    'uvr-session-gallery-open',
    true,
  )
  const [importFiles, setImportFiles] = createSignal<File[]>([])
  const [importInspections, setImportInspections] = createSignal<
    { file: File; inspection: SessionZipInspection }[]
  >([])
  const [importInspecting, setImportInspecting] = createSignal(false)
  const [showImportGroupSelect, setShowImportGroupSelect] = createSignal(false)
  const [importTargetGroupId, setImportTargetGroupId] = createSignal<
    string | null
  >(null)
  const [newImportGroupName, setNewImportGroupName] = createSignal('')
  const [importGroupCreating, setImportGroupCreating] = createSignal(false)
  let importInspectionGeneration = 0

  const importSessionCount = () =>
    importInspections().reduce(
      (sum, item) => sum + item.inspection.sessionCount,
      0,
    )
  const importPlaylistCount = () =>
    importInspections().reduce(
      (sum, item) => sum + item.inspection.playlistCount,
      0,
    )
  const importGroupCount = () =>
    importInspections().reduce(
      (sum, item) => sum + item.inspection.groupCount,
      0,
    )
  const importInvalidCount = () =>
    importInspections().filter((item) => !item.inspection.valid).length
  const importHasKaraokeManifest = () =>
    importInspections().some((item) => item.inspection.hasKaraokeManifest)

  const closeImportModal = () => {
    importInspectionGeneration++
    setShowImportGroupSelect(false)
    setImportFiles([])
    setImportInspections([])
    setImportInspecting(false)
    setNewImportGroupName('')
  }

  createEffect(() => {
    if (!showImportGroupSelect()) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isImporting()) closeImportModal()
    }
    window.addEventListener('keydown', onKeyDown)
    onCleanup(() => window.removeEventListener('keydown', onKeyDown))
  })

  const libraryExportHasCoreStem = (): boolean =>
    libraryExportSelected().some((stem) =>
      CORE_LIBRARY_EXPORT_STEMS.includes(stem),
    )

  const closeLibraryExportDialog = (): void => {
    if (isExporting()) return
    setLibraryExportDialogOpen(false)
    setLibraryExportError('')
  }

  const setLibraryPreset = (preset: SessionExportPreset): void => {
    const available = libraryExportAvailable()
    setLibraryExportPreset(preset)
    if (preset === 'all') setLibraryExportSelected([...available])
    if (preset === 'core') {
      setLibraryExportSelected(
        CORE_LIBRARY_EXPORT_STEMS.filter((stem) => available.includes(stem)),
      )
    }
  }

  const toggleLibraryExportStem = (stem: SessionExportStemType): void => {
    setLibraryExportPreset('custom')
    setLibraryExportSelected((current) =>
      current.includes(stem)
        ? current.filter((candidate) => candidate !== stem)
        : libraryExportAvailable().filter(
            (candidate) => current.includes(candidate) || candidate === stem,
          ),
    )
  }

  const archiveExportFailureMessage = (error: unknown): string =>
    error instanceof Error && error.name === 'ArchiveExportBusyError'
      ? 'Another archive is already being prepared. Try again when it finishes.'
      : error instanceof Error && error.name === 'NoRestorableSessionsError'
        ? 'No completed sessions with Vocal or Instrumental audio are ready to export.'
        : 'The session archive could not be created. Please try again.'

  const notifyArchiveExportFailure = (error: unknown): string => {
    console.error('[UvrPanel] archive export failed:', error)
    const message = archiveExportFailureMessage(error)
    showNotification(message, 'error')
    return message
  }

  const openLibraryExportDialog = async (): Promise<void> => {
    if (isExporting() || libraryExportInspecting()) return
    setLibraryExportInspecting(true)
    try {
      const inspection = await inspectSessionLibraryExport()
      if (inspection.restorableSessions === 0) {
        showNotification(
          'No completed sessions with Vocal or Instrumental audio are ready to export.',
          'warning',
        )
        return
      }
      batch(() => {
        setLibraryExportAvailable(inspection.availableStems)
        setLibraryExportSelected([...inspection.availableStems])
        setLibraryExportPreset('all')
        setLibraryExportError('')
        setExportProgress(0)
        setLibraryExportSessionCount(inspection.restorableSessions)
        setLibraryExportSkippedCount(inspection.skippedSessions)
        setLibraryExportDialogOpen(true)
      })
    } catch (error) {
      console.error('[UvrPanel] library export inspection failed:', error)
      showNotification('Stored session stems could not be read.', 'error')
    } finally {
      setLibraryExportInspecting(false)
    }
  }

  const handleExportAll = async (
    selectedStemTypes: readonly SessionExportStemType[],
  ) => {
    if (isExporting()) return
    const selected = [...selectedStemTypes]
    setIsExporting(true)
    setExportProgress(0)
    setLibraryExportError('')
    try {
      const summary = await exportAllSessions(
        (pct) => setExportProgress(Math.round(pct)),
        selected,
      )
      setExportProgress(100)
      setLibraryExportDialogOpen(false)
      showNotification(
        summary.skippedSessions > 0
          ? `Exported ${summary.exportedSessions} completed ${summary.exportedSessions === 1 ? 'session' : 'sessions'}; skipped ${summary.skippedSessions} unfinished or incomplete ${summary.skippedSessions === 1 ? 'session' : 'sessions'}.`
          : `Exported all ${summary.exportedSessions} completed ${summary.exportedSessions === 1 ? 'session' : 'sessions'}.`,
        summary.skippedSessions > 0 ? 'warning' : 'success',
      )
    } catch (error) {
      setLibraryExportError(notifyArchiveExportFailure(error))
    } finally {
      setIsExporting(false)
    }
  }

  const submitLibraryExport = (): void => {
    const selected = libraryExportSelected()
    if (selected.length === 0 || !libraryExportHasCoreStem()) return
    void handleExportAll(selected)
  }

  const handleExportGroup = async (groupId: string): Promise<void> => {
    if (isExporting()) return
    setIsExporting(true)
    setExportProgress(0)
    try {
      const summary = await exportGroup(groupId, (pct) =>
        setExportProgress(pct),
      )
      showNotification(
        summary.skippedSessions > 0
          ? `Exported ${summary.exportedSessions} completed group ${summary.exportedSessions === 1 ? 'session' : 'sessions'}; skipped ${summary.skippedSessions} unfinished or incomplete ${summary.skippedSessions === 1 ? 'session' : 'sessions'}.`
          : `Exported ${summary.exportedSessions} completed group ${summary.exportedSessions === 1 ? 'session' : 'sessions'}.`,
        summary.skippedSessions > 0 ? 'warning' : 'success',
      )
    } catch (error) {
      notifyArchiveExportFailure(error)
    } finally {
      setIsExporting(false)
    }
  }

  /** Store the ZIP(s) and show the group selection dialog. Entry point for
   *  the import button, the upload drop zone, and whole-view drops. */
  const startZipImport = (files: File[]) => {
    if (isImporting()) return
    const zips = files.filter(isZipFile)
    if (zips.length === 0) return
    const generation = ++importInspectionGeneration
    setImportFiles(zips)
    setImportInspections([])
    setImportInspecting(true)
    setImportTargetGroupId(null)
    setNewImportGroupName('')
    setShowImportGroupSelect(true)
    void (async () => {
      const previews: { file: File; inspection: SessionZipInspection }[] = []
      for (const file of zips) {
        const inspection = await inspectSessionZip(file)
        if (generation !== importInspectionGeneration) return
        previews.push({ file, inspection })
        setImportInspections([...previews])
      }
      if (generation === importInspectionGeneration) setImportInspecting(false)
    })()
  }

  const handleImportZip = (e: Event) => {
    const input = e.target as HTMLInputElement
    const files = input.files ? [...input.files] : []
    input.value = ''
    startZipImport(files)
  }

  const handleConfirmImport = async () => {
    const files = importInspections()
      .filter((item) => item.inspection.valid)
      .map((item) => item.file)
    if (files.length === 0 || importInspecting() || importSessionCount() === 0)
      return

    setShowImportGroupSelect(false)
    setIsImporting(true)
    showNotification(
      files.length === 1
        ? 'Extracting sessions from ZIP...'
        : `Extracting sessions from ${files.length} ZIP files...`,
      'info',
    )
    try {
      let imported = 0
      let failed = importInvalidCount()
      for (const file of files) {
        try {
          imported += await importSessionsFromZip(
            file,
            importTargetGroupId() ?? undefined,
          )
        } catch (_err) {
          failed++
        }
      }
      if (imported === 0) {
        showNotification('Failed to import sessions.', 'error')
      } else if (failed > 0) {
        showNotification(
          `Imported ${imported} session(s); ${failed} ZIP file(s) failed.`,
          'warning',
        )
      } else {
        showNotification(
          `Successfully imported ${imported} session(s).`,
          'success',
        )
      }
    } finally {
      setIsImporting(false)
      setImportFiles([])
      setImportInspections([])
    }
  }

  // Whole-view ZIP drop: exported sessions can be dropped on the session list
  // too, not just the upload zone. Depth-counted like the upload zone since
  // dragenter/dragleave fire for every child crossed.
  let zipDragDepth = 0
  const [zipDragActive, setZipDragActive] = createSignal(false)

  const dragMayContainZip = (e: DragEvent): boolean => {
    const items = e.dataTransfer?.items
    if (!items) return false
    // MIME is empty on some platforms mid-drag — treat unknown as a candidate.
    return Array.from(items).some(
      (it) => it.kind === 'file' && (it.type === '' || it.type.includes('zip')),
    )
  }

  const handleZipDragEnter = (e: DragEvent) => {
    if (isImporting() || !dragMayContainZip(e)) return
    zipDragDepth++
    setZipDragActive(true)
  }

  const handleZipDragOver = (e: DragEvent) => {
    // Allow dropping any files so a stray audio drop on the list doesn't
    // navigate the whole app away to the file.
    if (e.dataTransfer?.types.includes('Files') === true) e.preventDefault()
  }

  const handleZipDragLeave = () => {
    zipDragDepth = Math.max(0, zipDragDepth - 1)
    if (zipDragDepth === 0) setZipDragActive(false)
  }

  const handleZipDrop = (e: DragEvent) => {
    zipDragDepth = 0
    setZipDragActive(false)
    if (e.defaultPrevented) return // upload zone already handled this drop
    e.preventDefault()
    const files = e.dataTransfer?.files
    if (!files || files.length === 0) return
    startZipImport([...files])
  }

  const handleCreateImportGroup = async () => {
    const name = newImportGroupName().trim()
    if (name === '' || importInspecting() || importSessionCount() === 0) return
    setImportGroupCreating(true)
    try {
      const group = await createGroup(name)
      setImportTargetGroupId(group.id)
      setNewImportGroupName('')
      // Trigger the import immediately after creating the group
      await handleConfirmImport()
    } finally {
      setImportGroupCreating(false)
    }
  }

  const [mixerStems, setMixerStems] = createSignal<{
    vocal?: string
    vocalMidi?: string
    instrumental?: string
  }>({})
  // Instrument-part tracks (drums/bass/…) selected into the mix. Only
  // handleMixStart sets these; every other mixer entry clears them.
  const [mixerExtraStems, setMixerExtraStems] = createSignal<ExtraStemInput[]>(
    [],
  )
  const [mixerSessionId, setMixerSessionId] = createSignal('')
  // Bumped once per successful playlist-song load to key the StemMixer remount.
  const [mixerLoadToken, setMixerLoadToken] = createSignal(0)
  // Bumped per Mix request so re-mixing the SAME session with a different
  // stem combination still remounts the mixer (it loads stems on mount).
  const [mixerMixToken, setMixerMixToken] = createSignal(0)
  // Each new key is a fresh StemMixer: it loads its stems on mount only. In
  // playlist mode the key is mixerLoadToken, which flips only after the new
  // song's stems are in place. Tonight's list is made around a song that is
  // on already, and that song keeps its mixer until the next one is loaded.
  let keptAt: number | null = null
  const mixerKey = createMemo<string>((current) => {
    if (!isPlaylistActive()) {
      keptAt = null
      return `${mixerSessionId()}-${mixerMixToken()}`
    }
    if (madeOnStage()) keptAt = mixerLoadToken()
    return keptAt === mixerLoadToken() ? current : `pl-${mixerLoadToken()}`
  }, '')
  const [mixerPracticeMode, setMixerPracticeMode] = createSignal<
    'vocal' | 'instrumental' | 'full' | 'midi'
  >('full')
  const [mixerRequestedStems, setMixerRequestedStems] = createSignal<{
    vocal?: boolean
    instrumental?: boolean
    midi?: boolean
  }>()
  const [mixerInitialSeekSec, setMixerInitialSeekSec] = createSignal<
    number | undefined
  >(undefined)
  const [mixerAutoPlay, setMixerAutoPlay] = createSignal(false)
  const [mixerInitialMutedStems, setMixerInitialMutedStems] = createSignal<
    readonly PlayAlongStemKey[]
  >([])
  const [mixerPreparation, setMixerPreparation] =
    createSignal<MixerPreparationState | null>(null)
  let mixerSelectionToken = 0
  // Counted apart from mixerSelectionToken on purpose. Only a NEWER song
  // choice may discard this one; a Back press, a cancelled play-along or a
  // playlist handover must not. Those all bump mixerSelectionToken, and
  // sharing it meant an abandoned open left the deep-link memo below
  // pointing at a session that was never shown — the row then did nothing
  // when tapped, because neither the memo nor the route signal ever changed
  // again.
  let sessionViewToken = 0

  const supersedeMixerSelection = (): number => {
    mixerSelectionToken++
    setMixerPreparation(null)
    return mixerSelectionToken
  }

  const advanceMixerPreparation = (token: number): void => {
    setMixerPreparation((current) =>
      current?.token === token
        ? {
            ...current,
            completed: Math.min(current.total, current.completed + 1),
          }
        : current,
    )
  }

  const cancelMixerPreparation = (): void => {
    if (mixerPreparation() === null) return
    supersedeMixerSelection()
  }

  // Deterministic gate for the real-browser regression. It is inert outside
  // E2E mode and lets the test hold a large-stem transition mid-flight long
  // enough to verify the blocking progress UI.
  const waitForMixerPreparationTestGate = async (): Promise<void> => {
    if (!isE2ETestMode()) return
    const gate = (window as unknown as Record<string, unknown>)[
      'E2E_MIXER_PREPARATION_GATE'
    ]
    if (gate instanceof Promise) await gate
  }

  createEffect(() => {
    if (mixerPreparation() === null) return
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') cancelMixerPreparation()
    }
    window.addEventListener('keydown', handleKeyDown)
    onCleanup(() => window.removeEventListener('keydown', handleKeyDown))
  })

  /** The group the list is narrowed to. One deleted since names nothing, and
   *  the list shows every song, as the studio's bar says. */
  const shownGroupId = (): string | null => {
    const id = activeGroupId()
    return getGroupsReactive().some((group) => group.id === id) ? id : null
  }

  // Computed session state
  const session = () => currentUvrSession()
  const allSessions = () => getAllUvrSessionsReactive()
  const filteredSessions = () => {
    const sessions = allSessions()
    const query = sessionSearch().trim()
    if (query !== '') {
      // While searching, look across all groups so a song is findable
      // regardless of which group it's in; rank best matches first.
      return sessions
        .map((s) => ({
          s,
          score: fuzzyScore(query, s.originalFile?.name ?? ''),
        }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.s)
    }
    const groupId = shownGroupId()
    if (groupId === null) return sessions
    return sessions.filter((s) => s.groupId === groupId)
  }
  /** One group is shown, there are songs, and it has none of them. */
  const emptyGroupShown = (): boolean =>
    shownGroupId() !== null &&
    sessionSearch().trim() === '' &&
    allSessions().length > 0 &&
    filteredSessions().length === 0

  const handleForceWebGpuToggle = (force: boolean) => {
    setUvrForceWebGpu(force)
    // Destroy pipeline and re-init immediately
    destroyPipeline()
    void preInitModel()
      .then(() => {
        const activeProvider = getActiveProvider()
        if (force && activeProvider === 'wasm') {
          // WebGPU failed to initialize, fallback to WASM
          setUvrForceWebGpu(false)
          showNotification(
            'WebGPU initialization failed. Falling back to CPU processing.',
            'warning',
          )
        }
      })
      .catch((err) => {
        console.error('[UvrPanel] failed to re-init model:', err)
      })
  }

  // Pre-initialize ONNX model when switching to browser mode
  // Skip in E2E test mode — model files are unavailable in test environments
  createEffect(() => {
    if (
      (window as unknown as Record<string, unknown>)['E2E_TEST_MODE'] === true
    )
      return
    // Wait for the account's default: a singer with credits starts on Cloud
    // and never needs the on-device model downloaded.
    if (!uvrProcessingModeKnown()) return
    const mode = uvrProcessingMode()
    if (mode === 'local' && uvrModelStatus() === 'unloaded') {
      void preInitModel()
        .then(() => {
          const activeProvider = getActiveProvider()
          if (uvrForceWebGpu() && activeProvider === 'wasm') {
            setUvrForceWebGpu(false)
            showNotification(
              'WebGPU initialization failed. Falling back to CPU processing.',
              'warning',
            )
          }
        })
        .catch((err) => {
          console.error('[UvrPanel] preInitModel failed:', err)
        })
    }
  })

  // Clean up separator when switching away from local mode. Track ONLY the mode
  // (via on()) and read the status untracked: otherwise a status write from an
  // in-flight local separation — e.g. getSeparator() setting 'loading' while
  // retrying a local/WebGPU session with the global mode on 'server' — re-runs
  // this effect mid-init and destroys the separator out from under the pipeline
  // (the "can't access property initialize, X is null" crash).
  createEffect(
    on(uvrProcessingMode, (mode) => {
      if (mode === 'server' && untrack(uvrModelStatus) !== 'unloaded') {
        destroyPipeline()
      }
    }),
  )

  // A saved "server" choice this browser cannot act on is a lie the header
  // repeats at every visit: the Server pill reads active, Browser reads off,
  // and clicking Server only raises a sign-in toast — so the mode looks
  // auto-selected and un-switchable at the same time. Signing out (or
  // arriving with the choice inherited from another surface) forgets it, so
  // the mode follows the account again: Local while signed out, Cloud after
  // signing back in to an account that holds credits.
  createEffect(() => {
    authVersion()
    const token = getAuthToken()
    const signedOut = token === null || token === ''
    if (signedOut && untrack(uvrProcessingModeChoice) === 'server') {
      clearUvrProcessingMode()
    }
  })

  // React to initialView prop changes (from hash navigation)
  // Note: 'mixer' is excluded here because the mixer view requires stems
  // to be populated first (async hydration). handleSessionView handles
  // setting both the stems AND the view together.
  let lastInitialView: UvrView | null = null
  createEffect(() => {
    const v = props.initialView
    if (v && v !== lastInitialView && v !== 'mixer') {
      lastInitialView = v
      untrack(() => {
        // The browser's Back asks nobody, and a list has no stage without the
        // mixer. Who stays gets the song back, with its card.
        const listGoes = currentView() === 'mixer' && isPlaylistActive()
        setCurrentView(v)
        if (listGoes) askToEndList(stopPlaylist, () => jumpTo(currentIndex()))
      })
    }
  })

  // The song being separated here was deleted in another tab: there is
  // nothing left to wait for.
  createEffect(
    on(session, (now, before) => {
      if (
        now == null &&
        before != null &&
        untrack(currentView) === 'processing'
      )
        setCurrentView('upload')
    }),
  )

  // Sync active session and view to parent (for URL hash)
  createEffect(() => {
    const view = currentView()
    props.onViewChange?.(view)
    if (view === 'results' || view === 'mixer') {
      const s = currentUvrSession()
      if (s?.sessionId !== undefined) {
        props.onSessionChange?.(s.sessionId)
        return
      }
    }
    props.onSessionChange?.(null)
  })

  // Deep-link: navigate to session from hash route (reactive to URL changes)
  let lastLoadedSessionId: string | null = null
  createEffect(() => {
    const sid = props.initialSessionId
    const ready = isSessionStoreReady()
    if (!ready) return
    // While a karaoke playlist drives the mixer it owns the session + view.
    // Each song updates the URL hash (via onSessionChange), which feeds back
    // here as initialSessionId — don't let that re-trigger handleSessionView,
    // which would re-hydrate the session and flip the view to 'results'.
    if (isPlaylistActive()) {
      lastLoadedSessionId = sid ?? lastLoadedSessionId
      return
    }
    if (sid !== undefined && sid !== lastLoadedSessionId) {
      lastLoadedSessionId = sid
      // Only the route may ask for the mixer; a row's View button never does.
      handleSessionView(
        sid,
        props.initialView === 'mixer' ? 'mixer' : 'results',
      )
    }
  })

  // Cache to avoid pulling 30MB+ blobs from IndexedDB multiple times per page load

  // Re-hydrate stem URLs from IndexedDB for any completed session. Both local
  // and server separations persist their stems as durable blobs; the in-memory
  // object URLs die on reload and server URLs expire, so on every load we point
  // outputs back at fresh object URLs built from the local blobs. (Previously
  // this was gated to local-mode, so reopened server sessions kept dead server
  // URLs and failed to load — the "processed but can't open / retry" bug.)
  const ensureHydrated = ensureSessionHydrated

  // ── Karaoke playlist runner (shared with Karaoke Night) ──────────
  // The runner hydrates each armed song and hands it over; the StemMixer
  // remounts per song via mixerLoadToken, which is bumped only once the
  // correct stems are in place — so the mixer never reuses a previous
  // (already-ended) instance or loads stale stems.
  // Somebody left this page with a list from its stage. As they come back, the
  // songs that wait are asked about, over the page that was asked for.
  if (goesWithStage()) askToEndList(stopPlaylist, () => jumpTo(currentIndex()))
  useKaraokePlaylistRunner((hydrated) => {
    if (IS_NATIVE_BUILD && handToRoom(hydrated.sessionId)) {
      // The room has no playlists in V1 (plan S8 §3; the studio keeps
      // them): its song goes on the room's stage, and the playlist ends.
      stopPlaylist()
      return
    }
    supersedeMixerSelection()
    batch(() => {
      setCurrentUvrSession(hydrated)
      setPrevView('results')
      setMixerPracticeMode('full')
      setMixerStems({
        vocal: hydrated.outputs?.vocal,
        instrumental: hydrated.outputs?.instrumental,
      })
      setMixerExtraStems([])
      setMixerRequestedStems({ vocal: true, instrumental: true })
      setMixerSessionId(hydrated.sessionId)
      setMixerInitialSeekSec(undefined)
      setMixerAutoPlay(false)
      setMixerInitialMutedStems([])
      setCurrentView('mixer')
      // Bump last so the remount happens with everything already in place.
      setMixerLoadToken((t) => t + 1)
    })
  })

  // Live credit balance for the karaoke header pill; re-fetches whenever
  // billing-store's balanceVersion bumps (checkout returns, finished jobs).
  const [billingMe] = createResource(
    () => balanceVersion() + 1,
    () => fetchBillingMe(),
  )
  // Per-song cost of the model server jobs run (the single server quality,
  // BS-RoFormer) — served by the pricing endpoint, never hardcoded.
  const [pricing] = createResource(() => fetchPricing().catch(() => null))
  const songCost = (): number | undefined => {
    const cost = pricing()?.uvrModelCredits?.roformer
    return cost !== undefined && cost > 0 ? cost : undefined
  }
  /** Credit cost of the instrumental-split second pass (demucs-6s). */
  const splitCost = (): number | undefined => {
    const cost = pricing()?.uvrModelCredits?.[UVR_DEFAULT_MULTI_STEM_MODEL]
    return cost !== undefined && cost > 0 ? cost : undefined
  }
  /** Combined cost of a "Full band" upload (separation + split chain). */
  const bandCost = (): number | undefined => {
    const base = songCost()
    const split = splitCost()
    return base !== undefined && split !== undefined ? base + split : undefined
  }
  const retryCost = (s: UvrSession): number | undefined =>
    s.bandSplit === true ? bandCost() : songCost()

  // Upload-time stem choice: plain vocal/instrumental, or the full band
  // (server chains a demucs-6s split of the instrumental after separation).
  const BAND_SPLIT_KEY = 'pitchperfect_uvr_band_split'
  const [bandSplitChoice, setBandSplitChoice] = createSignal(
    (() => {
      try {
        return localStorage.getItem(BAND_SPLIT_KEY) === '1'
      } catch {
        return false
      }
    })(),
  )
  const chooseBandSplit = (on: boolean) => {
    setBandSplitChoice(on)
    try {
      localStorage.setItem(BAND_SPLIT_KEY, on ? '1' : '0')
    } catch {
      /* private mode */
    }
  }

  /** Second stage of a "Full band" upload: split the freshly separated
   *  instrumental into parts. Skips (never double-charges) when the
   *  session already has parts — e.g. an HQ re-run completing again. */
  const runBandSplitChain = async (sessionId: string) => {
    const existing = await getStemBlobUrl(sessionId, 'drums')
    if (existing !== null) {
      URL.revokeObjectURL(existing)
      return
    }
    showNotification('Splitting the band: drums, bass, guitar, piano…', 'info')
    try {
      const chainSession = getUvrSession(sessionId)
      // Lifecycle bookkeeping (resume marker, split time, parts-updated
      // event) is owned by startManagedStemSplit.
      await startManagedStemSplit(sessionId, {
        reuseApiSessionId: chainSession?.apiSessionId,
        durationSeconds: chainSession?.stemMeta?.instrumental?.duration,
      })
      refreshBalance()
      showNotification('Instrumental split into parts', 'success')
    } catch (err) {
      refreshBalance()
      showNotification(
        err instanceof StemSplitError
          ? err.message
          : 'Splitting the instrumental failed.',
        'error',
      )
    }
  }
  const creditBalanceLabel = (): string => {
    // `.latest`, not the resource call: this renders inside the Karaoke tab's
    // single Suspense boundary, whose fallback is a full-tab skeleton. Keyed
    // on balanceVersion, the resource re-enters its pending state on every
    // finished job, checkout return and poll — and reading it there took the
    // whole room down to the skeleton and back, which is what "the app
    // crashed and reloaded" looked like. The pill holds the balance it has
    // until the new one lands.
    const balance = billingMe.latest?.creditBalance
    const cost = songCost()
    // "from": the full band and long songs cost more (Settings › Credits).
    const suffix = cost !== undefined ? ` · from ${cost} per song` : ''
    return balance !== undefined
      ? `${balance} credit${balance === 1 ? '' : 's'}${suffix}`
      : cost !== undefined
        ? `from ${cost} credit${cost === 1 ? '' : 's'} / song`
        : 'Credits'
  }

  const nextQueued = () =>
    uploadQueue.items().find((item) => item.status === 'queued')
  /** A song that is paid for needs no credit, whatever the balance. No
   *  resource: its first value would put the whole tab behind its skeleton. */
  const [paidFile, setPaidFile] = createSignal<File>()
  createEffect(() => {
    const file =
      IS_NATIVE_BUILD || splitsHere() ? undefined : nextQueued()?.file
    if (file !== undefined)
      void songIsHere(file).then((here) => here && setPaidFile(() => file))
  })
  /** An iPhone's browser can't separate a song, and our servers can't yet
   *  either: nobody is signed in, or the account can't pay for the next song. */
  const songsNeedServer = (): boolean => {
    if (splitsHere()) return false
    if (!accountHeld()) return true
    const balance = billingMe.latest?.creditBalance
    const next = nextQueued()
    if (next !== undefined && next.file === paidFile()) return false
    const cost =
      ((bandSplitChoice() ? bandCost() : songCost()) ?? 1) *
      uvrLengthFactor(next?.durationSeconds)
    return balance !== undefined && balance < cost
  }

  const needsServer = createMemo(() => !IS_NATIVE_BUILD && songsNeedServer())
  /** What the queue shows then. One object, so its card is built once. */
  const serverWays: UvrQueueWait | undefined = IS_NATIVE_BUILD
    ? undefined
    : {
        notYet: SONG_NEEDS_SERVER.notYet,
        view: (price) => (
          <SongNeedsServer
            signedIn={accountHeld()}
            balance={billingMe.latest?.creditBalance ?? null}
            cost={price()}
            onSignIn={() => openAuthModal('login')}
            onGetCredits={seeThePacks}
            onSeparate={() => void startUploadQueue()}
            onExample={() => leaveFor(KARAOKE_VERSE_HREF)}
            mainClass="uvr-queue-button uvr-queue-button--primary"
            buttonClass="uvr-queue-button"
          />
        ),
      }

  /** Why the stored original of a session can't go to our servers; null when
   *  it can. */
  const serverRefusal = (original: File | null): string | null =>
    original === null
      ? "The original file isn't stored for this session, so it can't be re-processed."
      : original.size > SERVER_MAX_UPLOAD_BYTES
        ? 'This file is over the cloud GPU upload limit, so an HQ re-run is not available for it.'
        : null

  /** Sessions whose offer below is being taken: a second one starts nothing. */
  const offersTaken = new Set<string>()

  /** Trying again what a browser began, where this one can't: offers our
   *  servers instead, by their price. False where it can go on as it was. */
  const offeredServer = (s: UvrSession | undefined): boolean => {
    if (IS_NATIVE_BUILD || splitsHere() || s?.processingMode !== 'local')
      return false
    const why = SONG_NEEDS_SERVER.why(deviceNoun())
    void (async () => {
      const original = await getOriginalFileBlob(s.sessionId)
      const refusal = serverRefusal(original)
      // Nobody spends credits before the price stands there.
      const price =
        original !== null && refusal === null
          ? await creditsForSong(original)
          : null
      if (price === null) {
        showNotification(refusal ?? NO_ANSWER_TEXT, 'warning')
        return
      }
      showActionNotification(`${why} ${oursFor(price)}`, 'info', {
        label: SONG_NEEDS_SERVER.separate,
        onClick: () => {
          if (
            offersTaken.has(s.sessionId) ||
            getUvrSession(s.sessionId)?.processingMode !== 'local'
          )
            return
          offersTaken.add(s.sessionId)
          void handleRerunHq(
            s.sessionId,
            'same',
            hasActiveSeparation(),
          ).finally(() => offersTaken.delete(s.sessionId))
        },
      })
    })()
    return true
  }

  /** Server processing needs a signed-in account (the worker's JWT gate
   *  rejects anonymous requests with a bare 401). Gate it client-side with
   *  a friendly action toast instead of letting the upload fail. */
  const requireServerAuth = (): boolean => {
    const token = getAuthToken()
    if (token !== null && token !== '') return true
    showActionNotification('Sign in to use cloud GPU processing.', 'info', {
      label: 'Open Account',
      onClick: () => openSettingsSection('account'),
    })
    return false
  }

  /** Turn billing/auth failures from the server path into action toasts
   *  that link to Settings -> Account; other errors keep the plain toast. */
  const notifyServerBillingError = (message: string): boolean => {
    if (message.includes('Not enough credits')) {
      // Nothing in a build that cannot take payment tops a balance up, so
      // the shortcut would open a Credits tab explaining its own absence.
      // The sentence is the whole message there.
      if (CAN_TAKE_PAYMENT) {
        showActionNotification(message, 'error', {
          label: 'Get credits',
          onClick: () => openSettingsSection('credits'),
        })
      } else {
        showNotification(message, 'error')
      }
      return true
    }
    if (message.includes('Sign in to use cloud')) {
      showActionNotification(message, 'info', {
        label: 'Open Account',
        onClick: () => openSettingsSection('account'),
      })
      return true
    }
    if (
      !IS_NATIVE_BUILD &&
      splitsHere() &&
      /temporarily offline|no GPU workers|not available right now|appear to be offline|Couldn't reach/i.test(
        message,
      )
    ) {
      showActionNotification(message, 'error', {
        label: 'Use Browser mode',
        onClick: () => setUvrProcessingMode('local'),
      })
      return true
    }
    return false
  }

  /** A session card should never show a raw JS crash (a TypeError, a null
   *  dereference). Already-legible messages (the server 503, billing, storage)
   *  pass through untouched; an internal-looking one is replaced with guidance
   *  the user can act on. */
  const humanizeProcessingError = (
    message: string,
    mode: UvrProcessingMode,
  ): string => {
    const internal =
      /is null|is undefined|is not a function|can(?:no|')t (?:read|access)|reading '|undefined is not|TypeError/i.test(
        message,
      )
    if (!internal) return message
    return mode === 'server'
      ? 'Cloud processing hit an unexpected error. Please try again in a moment.'
      : 'Browser processing hit an unexpected error. Reload the page and try again, or switch to Cloud Server mode.'
  }

  interface PipelineUiOptions {
    focus?: boolean
    /** MONEY. Behind a button that says "free", nothing that costs follows. */
    free?: boolean
    onProgress?: (progress: number) => void
    onComplete?: () => void
    onError?: (message: string) => void
    cancelled?: () => boolean
    signal?: AbortSignal
  }

  /** Shared completion/error glue for a UVR pipeline run — used by both a fresh
   *  separation (handleProcessStart) and a reload/foreground re-attach
   *  (handleResumeServer). The view only jumps to results / raises a toast when
   *  THIS session is the one on screen, so a background auto-resume updates its
   *  card silently. */
  const buildPipelineCallbacks = (
    sessionId: string,
    fileName: string,
    processingMode: UvrProcessingMode,
    options: PipelineUiOptions = {},
  ): ProcessingCallbacks => ({
    onProgress: (progress) => {
      // Progress is written inside the pipeline via updateUvrSessionProgress.
      options.onProgress?.(progress)
    },
    onComplete: async (result) => {
      const persisted = await completeUvrSession(
        sessionId,
        result.outputs,
        result.stemMeta,
      )
      if (!persisted) {
        showNotification(
          'Finalizing hit a storage issue. Your stems are saved. Reload if the session looks off.',
          'warning',
        )
      }
      if (processingMode === 'server') refreshBalance()
      // "Full band" uploads: chain the instrumental split now that the
      // stems are persisted. Server-only by construction (the flag is only
      // ever set on server sessions).
      if (
        processingMode === 'server' &&
        options.free !== true &&
        getUvrSession(sessionId)?.bandSplit === true
      ) {
        void runBandSplitChain(sessionId)
      }
      // Auto-extract stem fingerprint for Shazam matching; delay so the heavy
      // WebGPU/WASM thread yields before the AudioContext work.
      setTimeout(() => {
        void indexStemFingerprint(sessionId, fileName)
      }, 500)
      options.onComplete?.()
      if (
        (options.focus ?? true) &&
        currentUvrSession()?.sessionId === sessionId
      )
        setCurrentView('results')
    },
    onError: (rawMessage) => {
      if (options.cancelled?.() === true) {
        cancelUvrSession(sessionId, options.focus ?? true)
        if (processingMode === 'server') refreshBalance()
        return
      }
      const message = humanizeProcessingError(rawMessage, processingMode)
      setErrorUvrSession(sessionId, message)
      options.onError?.(message)
      if (
        (options.focus ?? true) &&
        currentUvrSession()?.sessionId === sessionId
      ) {
        if (!notifyServerBillingError(message)) showError(message)
      }
      if (processingMode === 'server') refreshBalance()
    },
  })

  /** Re-attach to an in-flight / just-finished RunPod job by its persisted
   *  apiSessionId — no new job, no new debit. `focus` brings the processing
   *  view forward (a user-initiated fetch / re-run); omitted for the silent
   *  background auto-resume on load. */
  const handleResumeServer = async (
    sessionId: string,
    opts?: { focus?: boolean },
  ): Promise<void> => {
    const session = getUvrSession(sessionId)
    if (!session || session.processingMode !== 'server') return
    const apiId = session.apiSessionId
    if (apiId === undefined || apiId === '') return
    if (isServerPollActive(apiId)) return
    if (opts?.focus ?? false) {
      setCurrentUvrSession(session)
      setCurrentView('processing')
    }
    // A cancel must not lose a song that is paid for.
    const byHand = opts?.focus === true
    const signal = startCollecting(session, byHand)
    setUvrSessionResuming(sessionId)
    let answered = true
    try {
      await resumeServerSession(
        sessionId,
        apiId,
        buildPipelineCallbacks(
          sessionId,
          session.originalFile?.name ?? 'audio',
          'server',
          { free: byHand && collectableJob(session) !== null },
        ),
        signal,
      )
    } catch (err) {
      answered = false
      // pollForCompletion already routed a terminal failure through onError
      // (the card reflects it); just don't leave the rejection unhandled.
      console.warn('[UvrPanel] resume server session failed:', err)
    }
    stopCollecting(sessionId, answered)
  }

  /** On load / foreground / reconnect, re-attach to every server job we can
   *  still recover (see resumableServerSessions), in the background. Guarded so
   *  a job already being polled is never double-polled. */
  const autoResumeServerSessions = async (): Promise<void> => {
    const list = await resumableServerSessions()
    for (const s of list) {
      const apiId = s.apiSessionId
      if (apiId !== undefined && apiId !== '' && !isServerPollActive(apiId)) {
        void handleResumeServer(s.sessionId)
      }
    }
  }

  // Recover server separations whose client polling was lost to an iOS
  // app-switch or a page reload: once the store is ready, and again whenever the
  // tab returns to the foreground or the network reconnects, re-attach to any
  // still-recoverable RunPod job and re-fetch its stems — for free — instead of
  // leaving it orphaned and paying for a fresh separation.
  let autoResumeStarted = false
  createEffect(() => {
    if (!isSessionStoreReady() || autoResumeStarted) return
    autoResumeStarted = true
    void autoResumeServerSessions()
  })

  createEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void autoResumeServerSessions()
      }
    }
    const onOnline = () => void autoResumeServerSessions()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onOnline)
    onCleanup(() => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', onOnline)
    })
  })

  const handleProcessStart = async (
    sessionId: string,
    mode?: UvrProcessingMode,
    fileOverride?: File,
    options: PipelineUiOptions = {},
  ): Promise<{
    status: 'completed' | 'error' | 'cancelled'
    message?: string
  }> => {
    claimSong(sessionId)
    let file: File | null = fileOverride ?? null
    if (!file) {
      // Retry path: original file is no longer in memory, load from IndexedDB
      file = await getOriginalFileBlob(sessionId)
    } else {
      // Initial path: file is in memory — persist it durably before processing
      // so a retry (which reads it back from IndexedDB) can't fail silently.
      const origSave = await saveStemBlobDurable(
        sessionId,
        'original',
        file,
        file.name,
      )
      if (!origSave.ok) {
        console.warn('[UvrPanel] original-file save failed:', origSave.error)
      }
    }
    if (!file) {
      const msg = 'File lost from memory. Please start a new session.'
      console.error(msg)
      setErrorUvrSession(sessionId, msg)
      if (options.focus ?? true) showNotification(msg, 'warning')
      options.onError?.(msg)
      return { status: 'error', message: msg }
    }

    const processingMode = mode ?? getUvrProcessingMode()
    if (
      processingMode === 'server' &&
      typeof navigator !== 'undefined' &&
      navigator.onLine === false
    ) {
      const msg = offlineCloudSeparationMessage()
      setErrorUvrSession(sessionId, msg)
      if (options.focus ?? true) {
        if (!notifyServerBillingError(msg)) showError(msg)
      }
      options.onError?.(msg)
      return { status: 'error', message: msg }
    }

    // Storage pre-flight: WARN (don't block) if the disk is likely too full to
    // hold the separated stems, so a paid job doesn't run only to fail to save
    // at the end. Stems decode to WAV (~10-12x an MP3), plus the stored original.
    if (!(await hasRoomFor(file.size * 12))) {
      if (options.focus ?? true) {
        showNotification(
          'Low on storage: the separated stems may not save. Free up space to be safe.',
          'warning',
        )
      }
    }

    // Set session to processing status (immutable update via store API)
    const session = getUvrSession(sessionId)
    if (session) {
      const updated = { ...session, status: 'processing' as const }
      saveAllUvrSessions(
        getAllUvrSessions().map((s) =>
          s.sessionId === sessionId ? updated : s,
        ),
      )
      if (options.focus ?? true) setCurrentUvrSession(updated)
    }

    let outcome: {
      status: 'completed' | 'error' | 'cancelled'
      message?: string
    } | null = null
    try {
      await runUvrPipeline(
        file,
        sessionId,
        processingMode,
        buildPipelineCallbacks(sessionId, file.name, processingMode, {
          ...options,
          onComplete: () => {
            outcome = { status: 'completed' }
            options.onComplete?.()
          },
          onError: (message) => {
            outcome = { status: 'error', message }
            options.onError?.(message)
          },
        }),
        // Server jobs always run the single server quality (the pipeline's
        // default model, BS-RoFormer).
        { signal: options.signal },
      )
    } catch (error) {
      if (outcome !== null) return outcome
      if (error instanceof RunReplaced) return { status: 'cancelled' }
      if (options.cancelled?.() === true) {
        cancelUvrSession(sessionId, options.focus ?? true)
        return { status: 'cancelled' }
      }
      // Cancelled by its own button, which has put the song where it belongs.
      // One that still looks busy was ended by something else, as when the
      // device is switched: nobody would ever end it.
      const now = getUvrSession(sessionId)?.status
      if (
        error instanceof DOMException &&
        error.name === 'AbortError' &&
        now !== 'processing' &&
        now !== 'finalizing'
      )
        return { status: 'cancelled' }
      console.error('Processing error:', error)
      const message = humanizeProcessingError(
        failureText(error, 'Processing failed'),
        processingMode,
      )
      setErrorUvrSession(sessionId, message)
      options.onError?.(message)
      if ((options.focus ?? true) && !notifyServerBillingError(message)) {
        showNotification(message, 'error')
      }
      return { status: 'error', message }
    }
    return outcome ?? { status: 'completed' }
  }

  let uploadQueueAnchor: HTMLDivElement | undefined

  /** The upload zone above the queue is tall, so on a laptop-height screen a
   *  freshly added song lands below the fold — the queue never scrolls into
   *  sight and the upload looks like it did nothing. Bring the queue into view
   *  and put focus on its primary action, so Enter starts the batch. */
  const revealUploadQueue = (): void => {
    // Next frame: the queue's <Show> has to mount before it can be measured.
    requestAnimationFrame(() => {
      const anchor = uploadQueueAnchor
      if (!anchor) return
      // Optional call: jsdom has no scrollIntoView.
      anchor.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
      anchor
        .querySelector<HTMLButtonElement>('.uvr-queue-button--primary')
        ?.focus({ preventScroll: true })
    })
  }

  const enqueueAudioFiles = (files: File[]) => {
    if (
      uploadQueue.items().length > 0 &&
      uploadQueue
        .items()
        .every((item) => isTerminalUploadQueueStatus(item.status))
    ) {
      uploadQueue.clear()
    }
    const { added, overflow } = uploadQueue.enqueue(files)
    if (overflow > 0) {
      showNotification(
        `The setlist holds ${MAX_UVR_UPLOAD_QUEUE_ITEMS} songs. ${overflow} ${overflow === 1 ? 'file was' : 'files were'} left out.`,
        'warning',
      )
    } else if (added > 1) {
      showNotification(
        `${added} songs added. Review the setlist, then start the batch.`,
        'success',
      )
    }
    if (added > 0) revealUploadQueue()
  }

  const processQueuedFile = async (
    item: ReturnType<typeof uploadQueue.items>[number],
    context: UvrUploadQueueWorkerContext,
    processingMode: UvrProcessingMode,
  ) => {
    const cancelController = new AbortController()
    context.onCancel(() => cancelController.abort())
    // As it stands now, also for a song that was paid for with another choice.
    const fullBand = processingMode === 'server' && bandSplitChoice()

    const result = await prepareUvrSong(item.file, {
      mode: processingMode,
      bandSplit: fullBand,
      focus: false,
      signal: cancelController.signal,
      onSessionCreated: (sessionId) => {
        const groupId = activeGroupId()
        if (groupId !== null && groupId !== '') {
          void addSessionToGroup(sessionId, groupId)
        }
        context.update({
          status: 'processing',
          sessionId,
          message:
            processingMode === 'server'
              ? 'Studio separation starting…'
              : 'Preparing on-device model…',
        })
      },
      onUpdate: (update) => {
        if (context.cancelled()) return
        const message =
          update.phase === 'checking-library'
            ? 'Checking your library…'
            : update.phase === 'saving-original'
              ? 'Keeping a retry copy…'
              : update.phase === 'finalizing'
                ? 'Saving stems…'
                : update.progress !== null && update.progress > 0
                  ? `${Math.round(update.progress)}% separated`
                  : processingMode === 'server'
                    ? 'Waiting for a studio worker…'
                    : 'Loading the separator…'
        context.update({
          ...(update.progress !== null ? { progress: update.progress } : {}),
          message,
        })
      },
      onWarning: (warning) => {
        showNotification(warning.message, 'warning')
      },
      onCompleted: (sessionId) => {
        if (fullBand) void runBandSplitChain(sessionId)
        setTimeout(() => {
          void indexStemFingerprint(sessionId, item.file.name)
        }, 500)
      },
    })

    if (
      processingMode === 'server' &&
      result.status !== 'existing' &&
      result.status !== 'in-flight'
    ) {
      refreshBalance()
    }

    if (context.cancelled()) {
      return {
        status: 'cancelled' as const,
        ...(result.sessionId !== undefined
          ? { sessionId: result.sessionId }
          : {}),
      }
    }
    if (result.status === 'existing' || result.status === 'in-flight') {
      return {
        status: 'skipped' as const,
        sessionId: result.sessionId,
        message:
          result.status === 'existing'
            ? 'Existing stems kept'
            : 'Already separating',
      }
    }
    if (result.status === 'cancelled') {
      return {
        status: 'cancelled' as const,
        ...(result.sessionId !== undefined
          ? { sessionId: result.sessionId }
          : {}),
      }
    }
    if (result.status === 'error') {
      return {
        status: 'error' as const,
        ...(result.sessionId !== undefined
          ? { sessionId: result.sessionId }
          : {}),
        message: result.message,
      }
    }
    return {
      status: 'completed' as const,
      sessionId: result.sessionId,
      message: 'Stems saved',
    }
  }

  const startUploadQueue = async () => {
    const processingMode = uvrProcessingMode()
    if (processingMode === 'server' && !requireServerAuth()) return

    const activeSession = allSessions().some(
      (item) =>
        item.status === 'uploading' ||
        item.status === 'processing' ||
        item.status === 'finalizing',
    )
    if (activeSession) {
      showNotification(
        'Another separation is still active. Let it finish before starting this setlist.',
        'info',
      )
      return
    }

    if (processingMode === 'server') {
      const balance = billingMe()?.creditBalance
      const cost = songCost()
      const queued = uploadQueue
        .items()
        .filter((item) => item.status === 'queued')
      let songs = queued.length
      const tooFew = () =>
        balance !== undefined && cost !== undefined && songs * cost > balance
      if (tooFew()) {
        // Songs that are paid for are only collected.
        const here = await Promise.all(
          queued.map(async (item) => songIsHere(item.file)),
        )
        songs -= here.filter(Boolean).length
      }
      if (balance !== undefined && cost !== undefined && tooFew()) {
        const shortfall = `This setlist may use ${songs * cost} credits, but your balance is ${balance}.`
        if (CAN_TAKE_PAYMENT) {
          showActionNotification(
            `${shortfall} Remove songs or add credits before starting.`,
            'warning',
            {
              label: 'Get credits',
              onClick: () => openSettingsSection('credits'),
            },
          )
        } else {
          showNotification(
            `${shortfall} Remove songs, or separate them on this device.`,
            'warning',
          )
        }
        return
      }
    }

    setActiveUvrUploadQueueMode(processingMode)
    await uploadQueue.run((item, context) =>
      untrack(() => processQueuedFile(item, context, processingMode)),
    )
  }

  /** Re-run a completed browser separation on the cloud GPU, feeding it the
   *  original upload we keep in IndexedDB. 'same' upgrades the session in
   *  place (stems are replaced when the job lands); 'new' spawns a sibling
   *  session so the browser and HQ results can be compared side by side. */
  const handleRerunHq = async (
    sessionId: string,
    target: 'same' | 'new',
    isAnotherSessionProcessing: boolean,
  ): Promise<void> => {
    const s = getUvrSession(sessionId)
    if (!s) return
    if (isAnotherSessionProcessing) {
      showNotification(
        'A separation is already running. Wait for it to finish first.',
        'info',
      )
      return
    }
    if (!requireServerAuth()) return
    const orig = await getOriginalFileBlob(sessionId)
    const refusal = serverRefusal(orig)
    if (refusal !== null) showNotification(refusal, 'warning')
    if (orig === null || refusal !== null) return

    if (target === 'same') {
      // Stamp server mode BEFORE starting: a mid-run reload re-attaches only
      // to sessions with processingMode 'server' (see handleResumeServer).
      saveAllUvrSessions(
        getAllUvrSessions().map((x) =>
          x.sessionId === sessionId
            ? { ...x, processingMode: 'server' as const }
            : x,
        ),
      )
      // Reset progress/error/apiSessionId from the previous run.
      retryUvrSession(sessionId)
      // The HQ stems will differ from the browser stems — a cached pitch
      // analysis would silently mismatch, so drop it now (cheap to re-run).
      void deletePitchAnalysisFromDb(sessionId)
      setCurrentView('processing')
      await handleProcessStart(sessionId, 'server')
    } else {
      const newId = startUvrSession(
        orig.name,
        orig.size,
        orig.type,
        'separate',
        'server',
        s.fileHash,
      )
      setCurrentView('processing')
      await handleProcessStart(newId, 'server', orig)
    }
  }

  const hasActiveSeparation = (): boolean =>
    allSessions().some((candidate) => candidate.status === 'processing')

  const handleExport = async (
    type: 'vocal' | 'instrumental' | 'vocal-midi' | 'instrumental-midi',
  ) => {
    const s = session()
    if (!s?.outputs) return

    const url =
      type === 'vocal'
        ? s.outputs.vocal
        : type === 'instrumental'
          ? s.outputs.instrumental
          : type === 'vocal-midi'
            ? s.outputs.vocalMidi
            : s.outputs.instrumentalMidi

    if (url === undefined) return

    try {
      let blob: Blob
      const ext = type.includes('midi') ? '.mid' : '.wav'

      if (
        type === 'vocal-midi' &&
        (url === '' || url === undefined) &&
        s.outputs.vocal !== undefined
      ) {
        // Generate MIDI on-the-fly from vocal stem
        setMidiExporting(true)
        setMidiExportProgress(0)
        const midiBlob = await generateVocalMidi(s.outputs.vocal, (pct) =>
          setMidiExportProgress(pct),
        )
        setMidiExporting(false)
        if (!midiBlob) {
          console.error('MIDI generation produced no notes')
          return
        }
        blob = midiBlob
      } else {
        const resp = await fetch(url)
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        blob = await resp.blob()
      }

      const blobUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = blobUrl
      const base = stripAudioExtension(s.originalFile?.name ?? 'audio')
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9_-]/g, '')
      a.download = `${base}_${type.replace('-', '_')}${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
    } catch (err) {
      setMidiExporting(false)
      console.error('Download failed:', err)
    }
    props.onExport?.(type)
  }

  /**
   * Open one session.
   *
   * The destination is passed in rather than read off `props.initialView`,
   * which latches: it is written only by a hash dispatch, and in-app
   * navigation rewrites the URL through replaceState, which fires no
   * hashchange. After any one mixer deep-link it therefore stayed 'mixer'
   * for the rest of the session, and every later View on a session row
   * opened the mixer instead of that session's results.
   */
  const handleSessionView = async (
    sessionId: string,
    requestedView: 'results' | 'mixer' = 'results',
  ) => {
    if (props.onSessionView) {
      props.onSessionView(sessionId)
    }
    const session = getUvrSession(sessionId)
    if (!session) {
      // A deep-link to a session that isn't here (deleted, another device, or
      // the Karaoke Night demo, which is never a real session). Land on the
      // upload home — an empty 'results' view just looks broken.
      setCurrentView('upload')
      return
    }
    // Refresh outputs from API if we have an API session ID
    if (session.apiSessionId !== undefined && session.status === 'completed') {
      refreshSessionOutputs(session)
    }
    // A song row can be tapped again before the last tap's hydration lands.
    // The token makes the newest choice the only one allowed to stage the
    // mixer — without it, whichever hydration finished last won, which is how
    // rapid sidebar picks ended up one song behind.
    const token = ++sessionViewToken
    // Any pending play-along preparation belongs to the song being left.
    supersedeMixerSelection()
    // Hydrate blob URLs from IndexedDB before showing results
    // (blob: URLs from localStorage are dead after page reload)
    const hydrated = await ensureHydrated(session)
    // Only a newer song choice stands this one down, and that one owns the
    // deep-link memo from here on — so a superseded open can never strand it.
    if (token !== sessionViewToken) return
    setCurrentUvrSession(hydrated)
    // Persist the hydrated URLs to localStorage
    if (hydrated !== session) {
      const all = getAllUvrSessions()
      const idx = all.findIndex((s) => s.sessionId === sessionId)
      if (idx !== -1) {
        all[idx] = {
          ...all[idx],
          outputs: { ...all[idx].outputs, ...hydrated.outputs },
        }
        saveAllUvrSessions(all)
      }
    }

    if (hydrated.status === 'processing') {
      setCurrentView('processing')
    } else {
      // When opening the mixer, populate its state just like
      // handlePracticeStart does for 'full' mode. Unconditionally: this used
      // to be skipped when hydration produced no outputs, which left the
      // mixer keyed to the PREVIOUS session — its audio kept playing under
      // the new song's chrome. Empty stems for the RIGHT session are fine,
      // because the load reports "nothing arrived" for an empty stem set as
      // well as for a failed one, so that room offers its error and Retry
      // rather than coming up silent.
      if (requestedView === 'mixer') {
        // One batch, because the session id is the mixer's remount key and
        // the mixer reads `stems` once, at mount. Setting the id on its own
        // line remounts immediately against the stems still sitting in the
        // signal — the previous song's audio under the new song's chrome.
        batch(() => {
          setPrevView('results')
          setMixerPracticeMode('full')
          setMixerStems({
            vocal: hydrated.outputs?.vocal,
            instrumental: hydrated.outputs?.instrumental,
          })
          setMixerExtraStems([])
          setMixerRequestedStems({ vocal: true, instrumental: true })
          setMixerInitialMutedStems([])
          setMixerInitialSeekSec(undefined)
          setMixerAutoPlay(false)
          setMixerSessionId(hydrated.sessionId)
        })
      }

      setCurrentView(requestedView)
    }
  }

  const handlePracticeStart = async (
    mode: 'vocal' | 'instrumental' | 'midi' | 'full',
  ) => {
    const token = supersedeMixerSelection()
    const current = currentUvrSession()
    if (!current?.outputs && !current?.stemMeta) return
    if (IS_NATIVE_BUILD && current !== null && handToRoom(current.sessionId))
      return
    const s = await ensureHydrated(current)
    if (token !== mixerSelectionToken) return

    // One batch, and the session id last: it is the mixer's remount key, and
    // the mixer reads `stems` once, at mount. Setting it before the stems
    // remounted against the stems still sitting in the signal, which is how a
    // new song arrived with the previous song's audio still playing.
    batch(() => {
      setCurrentUvrSession(s)
      setPrevView(currentView())
      setMixerPracticeMode(mode)
      setMixerExtraStems([])
      setMixerInitialMutedStems([])

      // Set stems and requestedStems based on mode
      if (mode === 'vocal') {
        setMixerStems({ vocal: s.outputs?.vocal })
        setMixerRequestedStems({ vocal: true })
      } else if (mode === 'instrumental') {
        setMixerStems({ instrumental: s.outputs?.instrumental })
        setMixerRequestedStems({ instrumental: true })
      } else if (mode === 'midi') {
        // MIDI generation needs vocal audio — always include vocal URL
        setMixerStems({ vocal: s.outputs?.vocal })
        setMixerRequestedStems({ midi: true })
      } else {
        // full: vocal + instrumental
        setMixerStems({
          vocal: s.outputs?.vocal,
          instrumental: s.outputs?.instrumental,
        })
        setMixerRequestedStems({ vocal: true, instrumental: true })
      }
      setMixerSessionId(s.sessionId)
      setCurrentView('mixer')
    })

    if (props.onPracticeStart) {
      props.onPracticeStart(mode)
    }
  }

  const openMixerWithStems = async (
    sessionId: string,
    selectedStems: readonly string[],
    options: {
      mutedStems?: readonly PlayAlongStemKey[]
      autoPlay?: boolean
      preparationLabel?: string
    } = {},
  ): Promise<void> => {
    if (IS_NATIVE_BUILD && handToRoom(sessionId)) return
    const token = supersedeMixerSelection()
    const raw = getUvrSession(sessionId)
    if (!raw?.outputs && !raw?.stemMeta) {
      showNotification(
        'That song is no longer available on this device.',
        'warning',
      )
      return
    }
    const selected = new Set(selectedStems)
    const partKeys = [...selected].filter(
      (key): key is StemSplitPart => key in PART_STEM_DISPLAY,
    )
    // The other half of the stem-mixer memory trace. This is the sidebar's
    // way into the mixer, and the count it prints here is what the mixer
    // then has to hold decoded — a part preset selects vocal plus EVERY
    // isolated band stem, which is where a phone runs out. Pair it with the
    // `[stem-mixer] … projected` line in the same console.
    if (IS_DIAGNOSTIC_BUILD) {
      console.info(
        `[uvr-panel] open mixer ${sessionId} · stems ${[...selected].join(',') || 'none'} · ${partKeys.length} part blob(s)`,
      )
    }
    setMixerPreparation({
      token,
      songTitle: extractTitle(raw.originalFile?.name ?? 'this song'),
      actionLabel: options.preparationLabel ?? 'Opening mix',
      completed: 0,
      total: 1 + partKeys.length,
    })

    let loadedParts: Array<{ part: StemSplitPart; url: string | null }> = []
    const revokeLoadedParts = (): void => {
      for (const entry of loadedParts) {
        if (entry.url?.startsWith('blob:') === true) {
          URL.revokeObjectURL(entry.url)
        }
      }
      loadedParts = []
    }

    try {
      await waitForMixerPreparationTestGate()
      const s = await ensureHydrated(raw)
      if (token !== mixerSelectionToken) return
      advanceMixerPreparation(token)

      const stemUrls: { vocal?: string; instrumental?: string } = {}
      const requested: {
        vocal?: boolean
        instrumental?: boolean
        midi?: boolean
      } = {}
      if (selected.has('vocal') && (s.outputs?.vocal ?? '') !== '') {
        stemUrls.vocal = s.outputs?.vocal
        requested.vocal = true
      }
      if (
        selected.has('instrumental') &&
        (s.outputs?.instrumental ?? '') !== ''
      ) {
        stemUrls.instrumental = s.outputs?.instrumental
        requested.instrumental = true
      }
      if (selected.has('vocalMidi') && (s.outputs?.vocal ?? '') !== '') {
        stemUrls.vocal = s.outputs?.vocal
        requested.midi = true
      }

      loadedParts = await Promise.all(
        partKeys.map(async (part) => {
          const url = await getStemBlobUrl(s.sessionId, part)
          advanceMixerPreparation(token)
          return { part, url }
        }),
      )
      if (token !== mixerSelectionToken) {
        revokeLoadedParts()
        return
      }
      const extras: ExtraStemInput[] = loadedParts.flatMap(({ part, url }) =>
        url === null
          ? []
          : [
              {
                key: part,
                label: PART_STEM_DISPLAY[part].label,
                color: PART_STEM_DISPLAY[part].color,
                url,
              },
            ],
      )

      const loadedKeys = new Set<string>([
        ...(stemUrls.vocal !== undefined ? ['vocal'] : []),
        ...(stemUrls.instrumental !== undefined ? ['instrumental'] : []),
        ...extras.map((extra) => extra.key),
      ])
      const mutedStems = options.mutedStems ?? []
      if (
        loadedKeys.size === 0 ||
        mutedStems.some((key) => !loadedKeys.has(key))
      ) {
        revokeLoadedParts()
        showNotification(
          'That play-along mix is missing a stem on this device.',
          'warning',
        )
        return
      }

      batch(() => {
        // Picked by hand, and not the running list's: the list ends, and the
        // song gets a mixer of its own (mixerKey).
        if (isPlaylistActive()) stopPlaylist()
        setCurrentUvrSession(s)
        if (currentView() !== 'mixer') setPrevView(currentView())
        setMixerSessionId(s.sessionId)
        setMixerStems(stemUrls)
        setMixerExtraStems(extras)
        setMixerRequestedStems(requested)
        setMixerPracticeMode('full')
        setMixerInitialMutedStems([...mutedStems])
        setMixerInitialSeekSec(undefined)
        setMixerAutoPlay(options.autoPlay === true)
        setMixerMixToken((value) => value + 1)
        setCurrentView('mixer')
      })
      // The new StemMixer now owns these blob URLs.
      loadedParts = []
    } catch (error) {
      revokeLoadedParts()
      if (token === mixerSelectionToken) {
        console.error('[UvrPanel] failed to prepare mixer stems:', error)
        showNotification(
          'This mix could not be prepared. Your current song was left unchanged.',
          'warning',
        )
      }
    } finally {
      if (token === mixerSelectionToken) setMixerPreparation(null)
    }
  }

  const handleMixStart = async (selectedStems: string[]) => {
    const current = currentUvrSession()
    if (current === null) return
    await openMixerWithStems(current.sessionId, selectedStems, {
      preparationLabel: 'Opening selected stems',
    })
  }

  const handlePlayAlongStart = async (
    sessionId: string,
    preset: PlayAlongPreset,
  ): Promise<void> => {
    await openMixerWithStems(sessionId, preset.selectedStemKeys, {
      mutedStems: preset.mutedStemKeys,
      autoPlay: true,
      preparationLabel: preset.label,
    })
  }

  /** Back from the mixer. A running list has no stage without it, and ends. */
  const leaveMixer = (): void => {
    supersedeMixerSelection()
    batch(() => {
      // The view first: a list that ends gives the mixer another key.
      setCurrentView(prevView())
      if (isPlaylistActive()) stopPlaylist()
      setMixerAutoPlay(false)
      setMixerInitialSeekSec(undefined)
    })
  }

  const handleMixerSongPick = async (sessionId: string): Promise<void> => {
    const target = getUvrSession(sessionId)
    if (target === undefined) return
    const selected: PlayAlongStemKey[] = [
      ...(target.outputs?.vocal !== undefined ||
      target.stemMeta?.vocal !== undefined
        ? (['vocal'] as const)
        : []),
      ...(target.outputs?.instrumental !== undefined ||
      target.stemMeta?.instrumental !== undefined
        ? (['instrumental'] as const)
        : []),
    ]
    await openMixerWithStems(sessionId, selected, {
      autoPlay: true,
      preparationLabel: 'Open and play',
    })
  }

  const handleOpenMixerFromHistory = async (
    sessionId: string,
    stems?: { vocal?: boolean; instrumental?: boolean; midi?: boolean },
  ) => {
    if (IS_NATIVE_BUILD && handToRoom(sessionId)) return
    const token = supersedeMixerSelection()
    const raw = getUvrSession(sessionId)
    if (!raw?.outputs && !raw?.stemMeta) return
    const s = await ensureHydrated(raw)
    if (token !== mixerSelectionToken) return
    if (!s.outputs) return

    const filter = stems || {}
    const wantsMidi = filter.midi === true
    const wantsVocal = filter.vocal !== false
    const wantsInst = filter.instrumental !== false
    const outputs = s.outputs

    // One batch, and the session id last -- see handlePracticeStart. This
    // path already happened to write the stems first; batching says so
    // rather than leaving the mixer's audio resting on statement order.
    batch(() => {
      setCurrentUvrSession(s)
      setPrevView(currentView())

      // Determine practice mode
      if (Object.keys(filter).length === 0) {
        setMixerPracticeMode('full')
      } else if (wantsMidi && !wantsVocal && !wantsInst) {
        setMixerPracticeMode('midi')
      } else if (wantsMidi) {
        setMixerPracticeMode('midi')
      } else if (wantsVocal && !wantsInst) {
        setMixerPracticeMode('vocal')
      } else if (!wantsVocal && wantsInst) {
        setMixerPracticeMode('instrumental')
      } else {
        setMixerPracticeMode('full')
      }

      // MIDI generation requires vocal audio — always include vocal URL when MIDI is wanted
      setMixerStems({
        vocal: wantsVocal || wantsMidi ? outputs.vocal : undefined,
        instrumental: wantsInst ? outputs.instrumental : undefined,
      })
      setMixerExtraStems([])
      setMixerInitialMutedStems([])
      setMixerRequestedStems(
        Object.keys(filter).length > 0
          ? { vocal: wantsVocal, instrumental: wantsInst, midi: wantsMidi }
          : undefined,
      )
      setMixerSessionId(s.sessionId)
    })
    // Reset auto-play unless explicitly set by Shazam match flow
    // (caller should set mixerAutoPlay/mixerInitialSeekSec before calling this)
    setCurrentView('mixer')
  }

  const handleClearStorage = () => {
    deleteAllUvrSessions()
    setShowClearStorageConfirm(false)
    setDeleteAllToast(true)
    setTimeout(() => setDeleteAllToast(false), 2500)
    if (IS_NATIVE_BUILD) props.studio?.onAllDeleted?.()
  }

  /** A song's card asks for it again: the web's way. The app's goes through
   *  the Karaoke room's queue (uvr-studio-hosting.ts, onRetry). */
  const handleRetry = (sessionId: string): void => {
    // MONEY. The server may be asked first, and one press is one job.
    if (asking() !== undefined) return
    const s = getUvrSession(sessionId)
    // A paid job that is still there is re-attached to for free, whether it
    // runs or its song did not arrive. Only one that is gone starts over.
    const running = s?.status === 'processing' || s?.status === 'finalizing'
    const job = running ? s.apiSessionId : collectableJob(s)
    if (s?.processingMode === 'server' && (job ?? '') !== '') {
      void handleResumeServer(sessionId, { focus: true })
      return
    }
    if (offeredServer(s)) return
    setAsking(sessionId)
    void songLeftByCancel(s === undefined ? [] : [s])
      .finally(() => setAsking(undefined))
      .then(
        (left) => {
          if (left !== null) {
            void handleResumeServer(sessionId, { focus: true })
            return
          }
          retryUvrSession(sessionId)
          setCurrentView('processing')
          void handleProcessStart(sessionId, s?.processingMode)
        },
        (error: unknown) =>
          showNotification(failureText(error, 'Try again.'), 'error'),
      )
  }

  // Refresh session outputs from API
  const refreshSessionOutputs = async (sessionToRefresh?: UvrSession) => {
    const sessions = sessionToRefresh
      ? [sessionToRefresh]
      : getAllUvrSessions().filter(
          (s) => s.apiSessionId !== undefined && s.status === 'completed',
        )

    for (const s of sessions) {
      if (s.apiSessionId === undefined || s.apiSessionId === '') continue
      try {
        const status = await getProcessStatus(s.apiSessionId)
        if (status.status === 'completed' && status.files.length > 0) {
          updateUvrSessionOutputs(s.sessionId, status.files)
        }
      } catch {
        // API unavailable — keep stored data
      }
    }

    // Hydrate local-mode sessions from IndexedDB (blob URLs stale after reload)
    const localSessions = sessionToRefresh
      ? [sessionToRefresh].filter(
          (s) => s.processingMode === 'local' && s.status === 'completed',
        )
      : getAllUvrSessions().filter(
          (s) => s.processingMode === 'local' && s.status === 'completed',
        )
    for (const s of localSessions) {
      void hydrateStemUrls(s.sessionId).then((urls) => {
        if (urls) {
          const all = getAllUvrSessions()
          const idx = all.findIndex((x) => x.sessionId === s.sessionId)
          if (idx !== -1) {
            all[idx] = {
              ...all[idx],
              outputs: { ...all[idx].outputs, ...urls },
            }
            saveAllUvrSessions(all)
          }
        }
      })
    }
  }

  /** The launch offer's way to the packs: Settings › Credits. */
  const seeThePacks = (): void => {
    setOptionsOpen(false)
    openSettingsSection('credits')
  }

  /** The header's processing controls: in the header on a desk, in the
   *  options sheet on a phone. One list, two containers. */
  const headerExtras = (place: 'header' | 'sheet') => (
    <>
      <div class="uvr-mode-stack">
        {/* Radiogroups, like the app's own segmented controls: which mode,
            which stem count and which device are chosen was carried by a
            tint alone, so the ARIA snapshot read the same before and after
            a change. */}
        <div class="uvr-mode-toggle" role="radiogroup" aria-label="Processing">
          {/* No choice where the browser can't separate a song. */}
          <Show when={IS_NATIVE_BUILD || splitsHere()}>
            <button
              role="radio"
              aria-checked={uvrProcessingMode() === 'server'}
              class={`mode-toggle-btn${uvrProcessingMode() === 'server' ? ' active' : ''}`}
              title={`Processing: Cloud GPU, studio quality (BS-RoFormer)${songCost() !== undefined ? `, from ${songCost()} credit${songCost() === 1 ? '' : 's'} per song` : ''}`}
              onClick={() => {
                if (requireServerAuth()) setUvrProcessingMode('server')
              }}
              disabled={uploadQueue.isRunning()}
              data-testid="uvr-mode-server"
            >
              Server
              <span class="mode-hq-pill">HQ</span>
            </button>
            <button
              role="radio"
              aria-checked={uvrProcessingMode() === 'local'}
              class={`mode-toggle-btn${uvrProcessingMode() === 'local' ? ' active' : ''}`}
              title="Processing: Browser"
              onClick={() => setUvrProcessingMode('local')}
              disabled={uploadQueue.isRunning()}
            >
              Browser
            </button>
          </Show>
          <Show when={uvrProcessingMode() === 'server'}>
            <div
              class="uvr-device-toggle"
              data-testid="uvr-stem-choice"
              role="radiogroup"
              aria-label="Stems"
            >
              <button
                role="radio"
                aria-checked={!bandSplitChoice()}
                class="device-toggle-btn"
                classList={{ active: !bandSplitChoice() }}
                onClick={() => chooseBandSplit(false)}
                title="Vocal + instrumental"
                disabled={uploadQueue.isRunning()}
                data-testid="uvr-stems-two"
              >
                <span>2 stems</span>
                <Show when={songCost() !== undefined}>
                  <span class="mode-hq-pill">{songCost()}cr</span>
                </Show>
              </button>
              <button
                role="radio"
                aria-checked={bandSplitChoice()}
                class="device-toggle-btn"
                classList={{ active: bandSplitChoice() }}
                onClick={() => chooseBandSplit(true)}
                title="Vocal, drums, bass, guitar, piano & other: separation plus a band split"
                disabled={uploadQueue.isRunning()}
                data-testid="uvr-stems-band"
              >
                <span>Full band</span>
                <Show when={bandCost() !== undefined}>
                  <span class="mode-hq-pill">{bandCost()}cr</span>
                </Show>
              </button>
            </div>
          </Show>
          <Show when={uvrProcessingMode() === 'local'}>
            <div
              class="uvr-device-toggle"
              role="radiogroup"
              aria-label="Device"
            >
              <button
                role="radio"
                aria-checked={!uvrForceWebGpu()}
                class="device-toggle-btn"
                classList={{ active: !uvrForceWebGpu() }}
                onClick={() => handleForceWebGpuToggle(false)}
                title="Use CPU (WASM) for vocal separation"
                disabled={uploadQueue.isRunning()}
                data-testid="uvr-device-cpu"
              >
                <Cpu />
                <span>CPU</span>
              </button>
              <button
                role="radio"
                aria-checked={uvrForceWebGpu()}
                class="device-toggle-btn"
                classList={{ active: uvrForceWebGpu() }}
                onClick={() => handleForceWebGpuToggle(true)}
                title="Use GPU (WebGPU) for vocal separation"
                disabled={uploadQueue.isRunning()}
                data-testid="uvr-device-gpu"
              >
                <Zap />
                <span>GPU</span>
              </button>
            </div>
          </Show>
          <Show
            when={
              uvrProcessingMode() === 'local' && uvrModelStatus() !== 'ready'
            }
          >
            <span
              class={`model-status-badge model-status-${uvrModelStatus()}`}
              title={
                uvrModelStatus() === 'error'
                  ? uvrModelError()
                  : uvrModelStatus() === 'loading'
                    ? 'Loading ONNX model...'
                    : ''
              }
            >
              <Show when={uvrModelStatus() === 'loading'}>
                <span class="model-loading-dot" />
              </Show>
              <Show when={uvrModelStatus() === 'error'}>
                <span class="model-error-icon">!</span>
              </Show>
            </span>
          </Show>
        </div>
        <Show when={uvrProcessingMode() === 'server'}>
          <button
            class="server-cost-hint"
            title="Studio-quality separation runs on a cloud GPU and uses credits from your account. Click to manage credits."
            data-testid="uvr-server-cost-hint"
            onClick={() => {
              setOptionsOpen(false)
              openSettingsSection('credits')
            }}
          >
            {creditBalanceLabel()}
          </button>
          {/* One row in the desk header; the block, smaller, in the
              phone's options sheet, which has the room for its line. */}
          <LaunchOfferProgress
            offer={billingMe.latest?.offer}
            inline={place === 'header'}
            compact={place === 'sheet'}
            onSeePacks={seeThePacks}
          />
        </Show>
      </div>
      <div class="uvr-view-tabs">
        <BusyLink
          class="view-tab"
          href={
            mixerSessionId() !== ''
              ? karaokeNightSessionUrl(mixerSessionId())
              : currentUvrSession()?.sessionId !== undefined &&
                  getUvrSession(currentUvrSession()!.sessionId) !== undefined
                ? karaokeNightSessionUrl(currentUvrSession()!.sessionId)
                : KARAOKE_NIGHT_PATH
          }
          title="Open Karaoke Night, the theatre stage for singing your songs and playlists"
          busyLabel="Opening Karaoke Night…"
        >
          <StageCurtains />
          <span>Karaoke Night</span>
        </BusyLink>
        <button
          class="view-tab"
          classList={{ active: showGuide() }}
          onClick={() => {
            // These open a full modal; leaving the sheet up behind it
            // would stack two dismissible layers on a phone.
            setOptionsOpen(false)
            setShowGuide(!showGuide())
          }}
        >
          <Music />
          <span>Guide</span>
        </button>
        <button
          class="view-tab"
          onClick={() => {
            setOptionsOpen(false)
            // Karaoke preferences live with every other persisted preference.
            // This used to open a modal of four controls wired to nothing.
            openSettingsSection('karaoke')
          }}
          data-testid="uvr-open-settings"
        >
          <Settings />
          <span>Settings</span>
        </button>
      </div>
    </>
  )

  return (
    <div class="uvr-panel">
      <LaunchOfferRewardSheet
        offer={billingMe.latest?.offer}
        onSeePacks={seeThePacks}
      />
      <div
        class={`uvr-panel-inner ${currentView() !== 'mixer' ? 'bounded' : ''}`}
      >
        {/* Header — hidden while the inline mixer is up: the mixer brings its
            own full toolbar and back button, and on a laptop-height screen
            these two rows (title + view tabs, then the separation pills) push
            the stage below the fold. The separation controls still exist in
            the Upload view and under Settings > Karaoke. */}
        {/* Not in the native app: the studio around the panel draws the one
            options button there, beside its Group row (plan S8 §11). */}
        <Show
          when={
            !IS_NATIVE_BUILD && !karaokeFocus() && currentView() !== 'mixer'
          }
        >
          <div class="panel-header">
            <div class="uvr-header-left">
              <div
                class="header-title-group"
                style="display: flex; align-items: center; gap: 0.5rem;"
              >
                {/* The PAGE's name, not the active view's. This header sits
                    directly above the Sing/Upload tabs, which already say
                    which view is open — and it is shown for Processing and
                    Results too, which have no tab of their own. It read
                    "Shazam Sing" at every one of them, so the Upload view
                    announced itself as the feature it is not. */}
                <h3>Karaoke</h3>
              </div>
              <div class="uvr-view-tabs" style="margin-left: 0.5rem;">
                <button
                  class="view-tab view-tab-sing"
                  classList={{
                    active: currentView() === 'shazam-listen',
                  }}
                  onClick={() => {
                    setCurrentView('shazam-listen')
                    props.onViewChange?.('shazam-listen')
                    props.onSessionChange?.(null)
                  }}
                  data-testid="uvr-tab-sing"
                >
                  <SingMic />
                  <span>Sing</span>
                </button>
                <button
                  class="view-tab"
                  classList={{
                    active: currentView() === 'upload',
                  }}
                  onClick={() => {
                    setCurrentView('upload')
                    props.onViewChange?.('upload')
                    props.onSessionChange?.(null)
                  }}
                  data-testid="uvr-tab-upload"
                >
                  <ImportFile />
                  <span>Upload</span>
                </button>
              </div>
            </div>
            {/* Everything that decides HOW a song is separated — mode,
                stem choice, device, credits — plus Guide, Settings and the
                way through to Karaoke Night. That is nine controls, and on
                a phone they wrapped into four rows above a view that has
                not started yet. On a phone's layout they move into the
                mobile kit's options sheet behind one button, which is the
                pattern every other mobile stage already uses: below the
                breakpoint, and on a phone on its side (isPhoneStage), whose
                row ran 61 px past an 844 px window and cut off Settings. */}
            <div class="header-actions">
              <Show when={!isPhoneStage()}>{headerExtras('header')}</Show>
              <Show when={isPhoneStage()}>
                <button
                  class="view-tab uvr-more-btn"
                  onClick={() => setOptionsOpen(true)}
                  aria-label="Separation options"
                  data-testid="uvr-mobile-options"
                >
                  <Settings />
                  <span>Options</span>
                </button>
              </Show>
            </div>
            <OptionsSheet
              isOpen={isPhoneStage() && optionsOpen()}
              close={() => setOptionsOpen(false)}
              ariaLabel="Separation options"
            >
              <div class="uvr-options-sheet">{headerExtras('sheet')}</div>
            </OptionsSheet>
          </div>

          <FancyDivider class="uvr-header-divider" />
        </Show>

        {/* Main Content */}
        <div class="panel-content">
          {showGuide() && (
            <div class="guide-modal">
              <div class="guide-container">
                <div class="guide-header">
                  {/* Named as what opens it: the header's Guide on the web,
                      the studio options' Guide in the native app. It names
                      no separation, which a native build without Cloud
                      does not do. */}
                  <h3>{KARAOKE_STUDIO.guide}</h3>
                  <button
                    class="guide-close"
                    onClick={() => setShowGuide(false)}
                  >
                    <X />
                  </button>
                </div>
                <UvrGuide onClose={() => setShowGuide(false)} />
              </div>
            </div>
          )}

          <Show when={currentView() === 'upload'}>
            <div
              class="view-section upload-section"
              classList={{ 'zip-drop-target': zipDragActive() }}
              data-testid="uvr-upload"
              onDragEnter={handleZipDragEnter}
              onDragOver={handleZipDragOver}
              onDragLeave={handleZipDragLeave}
              onDrop={handleZipDrop}
            >
              {/* The native app imports its own way, in Stage 2 of the room
                  (plan S8 §6): a durable queue and files on the phone, behind
                  a switch that is off in store builds. This panel's upload
                  box, its queue, the stems upload and the phone signpost to
                  Karaoke Night (a link out of the app's one document, audit
                  K4) are the web's. */}
              <Show when={!IS_NATIVE_BUILD}>
                <div class="section-header">
                  <h4>Upload Audio</h4>
                </div>

                {/* A television has no file manager, so the upload box below is
                  a dead end there. Say so before the user discovers it by
                  clicking, and point at the two paths that work. */}
                <Show when={isTvDevice()}>
                  <div class="uvr-tv-upload-note" data-testid="uvr-tv-lead">
                    <strong>Adding songs on a TV</strong>
                    <p>
                      This TV's browser cannot open files. Prepare songs on a
                      phone or computer while signed in, then play them from
                      your library below, or try a demo song right away.
                    </p>
                  </div>
                </Show>

                {/* Karaoke Night links here, but nothing here said Karaoke Night
                  existed unless you first found the Options sheet — so a phone
                  arriving in the studio met the widest surface in the app with
                  no hint that a stage built for it was one tap away. Named for
                  the difference between them rather than "also try...", so the
                  choice is answerable without opening both. */}
                <Show when={isNarrow() && !isTvDevice()}>
                  <div
                    class="uvr-tv-upload-note uvr-stage-note"
                    data-testid="uvr-stage-lead"
                  >
                    <strong>You're in the studio</strong>
                    <p>
                      This is where songs are separated into stems and analyzed.
                      To actually sing one, Karaoke Night is the full-screen
                      stage, and it is the surface built for a phone.
                    </p>
                    <BusyLink
                      class="uvr-stage-note-link"
                      href={KARAOKE_NIGHT_PATH}
                      busyLabel="Opening Karaoke Night…"
                    >
                      <StageCurtains />
                      Open Karaoke Night
                    </BusyLink>
                  </div>
                </Show>

                <UvrUploadControl
                  onFilesSelect={enqueueAudioFiles}
                  onImportZips={startZipImport}
                  disabled={
                    uploadQueue.isRunning() ||
                    allSessions().some(
                      (item) =>
                        item.status === 'uploading' ||
                        item.status === 'processing' ||
                        item.status === 'finalizing',
                    )
                  }
                  maxSize={
                    uvrProcessingMode() === 'server'
                      ? SERVER_MAX_UPLOAD_BYTES
                      : LOCAL_MAX_UPLOAD_BYTES
                  }
                  maxSizeNote={
                    uvrProcessingMode() === 'server'
                      ? splitsHere()
                        ? 'Cloud GPU upload limit: for larger files use Browser mode'
                        : 'Cloud GPU upload limit'
                      : undefined
                  }
                />

                <Show
                  when={uploadQueue.items().length > 0}
                  fallback={
                    // Not a condition of the Show: the app's build has to
                    // leave its words out.
                    IS_NATIVE_BUILD ? null : (
                      <Show when={pickSongAgain() && accountHeld()}>
                        <PickSongAgain
                          balance={billingMe.latest?.creditBalance ?? null}
                          onGetCredits={seeThePacks}
                          textClass="uvr-pick-again"
                          mainClass="uvr-queue-button uvr-queue-button--primary"
                        />
                      </Show>
                    )
                  }
                >
                  <div ref={uploadQueueAnchor} data-testid="uvr-upload-queue">
                    <UvrUploadQueue
                      items={uploadQueue.items}
                      running={uploadQueue.isRunning}
                      mode={() =>
                        uploadQueue.isRunning()
                          ? activeUvrUploadQueueMode()
                          : uvrProcessingMode()
                      }
                      costPerSong={() =>
                        bandSplitChoice() ? bandCost() : songCost()
                      }
                      onStart={() => void startUploadQueue()}
                      insteadOfStart={needsServer() ? serverWays : undefined}
                      onRemove={(id) => {
                        uploadQueue.remove(id)
                        if (uploadQueue.items().length === 0)
                          nothingToPickAgain()
                      }}
                      onSkip={uploadQueue.skipQueued}
                      onSkipRemaining={uploadQueue.skipRemaining}
                      onCancel={uploadQueue.cancelActive}
                      onRetryFailed={uploadQueue.requeueFailed}
                      onClear={() => {
                        uploadQueue.clear()
                        nothingToPickAgain()
                      }}
                    />
                  </div>
                </Show>

                <UvrStemUploadControl
                  disabled={
                    uploadQueue.isRunning() ||
                    allSessions().some(
                      (item) =>
                        item.status === 'uploading' ||
                        item.status === 'processing' ||
                        item.status === 'finalizing',
                    )
                  }
                />

                <div class="upload-divider">
                  <span class="upload-divider-text">
                    <Show
                      when={allSessions().length > 0}
                      fallback="or import existing sessions"
                    >
                      or continue from existing session
                    </Show>
                  </span>
                </div>
              </Show>

              {/* Karaoke playlists gallery (above the session list) */}
              <KaraokePlaylistGallery
                onOpenSession={(sessionId) => {
                  void handleOpenMixerFromHistory(sessionId, { vocal: true })
                }}
              />

              <div class="section-header">
                <button
                  class="uvr-collapse-toggle"
                  onClick={() => setSessionGalleryOpen((v) => !v)}
                  title={
                    sessionGalleryOpen()
                      ? KARAOKE_STUDIO.collapse
                      : KARAOKE_STUDIO.expand
                  }
                >
                  {/* The app calls them songs, as the Karaoke room's list
                      does. The web's own words are the web's. */}
                  {IS_NATIVE_BUILD ? (
                    <h4>{KARAOKE_STUDIO.yourSongs}</h4>
                  ) : (
                    <Show
                      when={allSessions().length > 0}
                      fallback={<h4>Session Library</h4>}
                    >
                      <h4>Recent Sessions</h4>
                    </Show>
                  )}
                  <Show
                    when={sessionGalleryOpen()}
                    fallback={<ChevronDown size={18} />}
                  >
                    <ChevronUp />
                  </Show>
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {/* Exporting stems is out of V1 in the native app (plan S8
                      §1), and so is this ZIP round trip's other half. */}
                  <Show when={!IS_NATIVE_BUILD && allSessions().length > 0}>
                    <Show
                      when={
                        activeGroupId() != null && filteredSessions().length > 0
                      }
                    >
                      <button
                        class="section-action-btn icon-only"
                        onClick={() => {
                          const gid = activeGroupId()
                          if (gid == null) return
                          void handleExportGroup(gid)
                        }}
                        disabled={isExporting()}
                        title="Export this group's sessions to a ZIP file"
                      >
                        <ExportGroup />
                      </button>
                    </Show>
                    <button
                      class="section-action-btn icon-only"
                      onClick={() => void openLibraryExportDialog()}
                      disabled={isExporting() || libraryExportInspecting()}
                      aria-busy={libraryExportInspecting() ? true : undefined}
                      title="Choose stems and export all sessions to a ZIP file"
                    >
                      <ExportFile />
                    </button>
                  </Show>
                  {/* Outside the sessions-exist gate on purpose: the empty
                      device is exactly the one that needs to receive. The
                      native app syncs no songs in V1 (plan S8, D9). */}
                  <Show when={!IS_NATIVE_BUILD}>
                    <button
                      class="section-action-btn section-action-btn-accent icon-only"
                      onClick={() => openSyncModal()}
                      title="Sync songs with another of your devices"
                      aria-label="Sync songs with another of your devices"
                    >
                      <DeviceSync />
                    </button>
                  </Show>
                  <Show when={!IS_NATIVE_BUILD}>
                    <label
                      class="section-action-btn icon-only"
                      title="Import sessions from ZIP files (multi-select supported)"
                      style={{ cursor: isImporting() ? 'default' : 'pointer' }}
                    >
                      <ImportFile />
                      <input
                        type="file"
                        accept=".zip"
                        multiple
                        style={{ display: 'none' }}
                        onChange={handleImportZip}
                        disabled={isImporting()}
                      />
                    </label>
                  </Show>
                  <Show when={allSessions().length > 0}>
                    <button
                      class="section-action-btn section-action-btn-danger icon-only"
                      onClick={() => setShowClearStorageConfirm(true)}
                      title={
                        IS_NATIVE_BUILD
                          ? KARAOKE_STUDIO.deleteAllTip
                          : 'Clear All Sessions & Cache'
                      }
                    >
                      <Trash2 />
                    </button>
                  </Show>
                </div>
              </div>

              <Show when={sessionGalleryOpen() && allSessions().length === 0}>
                <div class="empty-state empty-state-compact">
                  <span class="empty-icon">
                    <Music />
                  </span>
                  <h3>{KARAOKE_STUDIO.noSongs}</h3>
                  {/* The upload box this points at is the web's. */}
                  <Show when={!IS_NATIVE_BUILD}>
                    <p>
                      Upload a song to split it into stems you can sing over.
                    </p>
                    <label class="primary-btn" for="uvr-file-input">
                      <FilePlus /> Start uploading
                    </label>
                  </Show>
                </div>
              </Show>

              <Show when={sessionGalleryOpen() && allSessions().length > 0}>
                <div class="uvr-session-search">
                  <Search />
                  <input
                    class="uvr-session-search-input"
                    type="text"
                    placeholder={KARAOKE_STUDIO.searchHint}
                    value={sessionSearch()}
                    onInput={(e) => setSessionSearch(e.currentTarget.value)}
                  />
                  <Show when={sessionSearch().trim() !== ''}>
                    <span class="uvr-session-search-count">
                      {foundLine(filteredSessions().length)}
                    </span>
                    <button
                      class="uvr-session-search-clear"
                      title={KARAOKE_STUDIO.clearSearch}
                      onClick={() => setSessionSearch('')}
                    >
                      <X />
                    </button>
                  </Show>
                </div>
              </Show>

              <Show
                when={
                  sessionGalleryOpen() &&
                  (allSessions().length > 0 || getGroupsReactive().length > 0)
                }
              >
                {/* Inline group tabs are the PHONE's affordance: on a
                    desktop the sidebar's Song-groups panel owns this filter
                    (uvr-groups-inline hides >=769px, the drawer breakpoint),
                    so the freed row goes back to the session list. */}
                <Show when={!IS_NATIVE_BUILD}>
                  <div class="uvr-groups-inline">
                    <SessionGroupTabs
                      activeGroupId={activeGroupId()}
                      onSelectGroup={setActiveGroupId}
                    />
                  </div>
                </Show>
                {/* A group is chosen by name, so an empty one says so: a
                    bare list under it read as a page still loading. */}
                <Show when={emptyGroupShown()}>
                  <div class="empty-state empty-state-compact">
                    <h3>{KARAOKE_STUDIO.noSongsInGroup}</h3>
                    <p>{KARAOKE_STUDIO.noSongsInGroupText}</p>
                  </div>
                </Show>
                <div class="history-list history-list-inline">
                  <For
                    each={filteredSessions().sort(
                      (a, b) => b.createdAt - a.createdAt,
                    )}
                  >
                    {(s) => (
                      <UvrSessionResult
                        sessionId={s.sessionId}
                        // The web separates one song at a time, so every
                        // card waits for it. The app's songs wait in the
                        // Karaoke room's queue instead, and only the song
                        // being separated is busy.
                        disabled={
                          IS_NATIVE_BUILD
                            ? s.status === 'processing'
                            : allSessions().some(
                                (s) => s.status === 'processing',
                              )
                        }
                        onView={() => {
                          void handleSessionView(s.sessionId)
                        }}
                        onOpenMixer={(sessionId, stems) => {
                          void handleOpenMixerFromHistory(sessionId, stems)
                        }}
                        onPlayAlong={(sessionId, preset) => {
                          void handlePlayAlongStart(sessionId, preset)
                        }}
                        onRetry={
                          IS_NATIVE_BUILD ? props.studio?.onRetry : handleRetry
                        }
                        retryBusy={asking() !== undefined}
                        retryCost={retryCost(s)}
                        failureOf={
                          IS_NATIVE_BUILD ? props.studio?.failureOf : undefined
                        }
                        onReindexStem={(sessionId) => {
                          const session = getUvrSession(sessionId)
                          const fileName =
                            session?.originalFile?.name ?? 'Unknown'
                          void indexStemFingerprint(sessionId, fileName)
                        }}
                        onRerunHq={(sessionId, target) => {
                          void handleRerunHq(
                            sessionId,
                            target,
                            hasActiveSeparation(),
                          )
                        }}
                        onSendToDevice={(sessionId) => openSyncModal(sessionId)}
                      />
                    )}
                  </For>
                </div>
              </Show>

              {/* The other half of the library: songs the account has and
                  this device does not. Inside the gallery Show, because it
                  is the same question -- what do I have -- answered for
                  the devices that are not this one. */}
              <Show when={sessionGalleryOpen()}>
                <UvrLibraryElsewhere />
              </Show>
            </div>
          </Show>

          {/* The web's two song pages: a separation in progress and its
              results. A native build has neither (setCurrentView above):
              they show the server's GPU, signing in, a share link and
              downloads, none of it true on a phone. A plain conditional,
              so its bundle carries neither page (assert-bundle.mjs, SONG
              PAGES). */}
          {IS_NATIVE_BUILD ? null : (
            <>
              <Show when={currentView() === 'processing'}>
                <div class="view-section processing-section">
                  <div class="section-header">
                    <h4>Processing Audio</h4>
                  </div>
                  {/* Show's callback accessor stays truthy-narrowed while the
                    branch is torn down. The bare `session() && (...)` guard was
                    NOT enough: deleting the session nulls the signal, and the
                    child's reactive prop reads (session()!.status) re-ran on
                    null before the unmount landed — crashing the app. */}
                  <Show when={session()}>
                    {(sess) => (
                      <UvrProcessControl
                        sessionId={sess().sessionId}
                        apiSessionId={sess().apiSessionId}
                        status={sess().status}
                        progress={sess().progress}
                        indeterminate={sess().indeterminate}
                        processingTime={sess().processingTime}
                        phase={sess().phase}
                        error={sess().error}
                        processingMode={sess().processingMode}
                        numChunks={sess().numChunks}
                        provider={sess().provider}
                        originalFileName={sess().originalFile?.name}
                        onCancel={() => {
                          // One upfront read: the calls below mutate the session
                          // signal mid-handler.
                          const s = sess()
                          cancelSong(s.sessionId, s.processingMode ?? 'server')
                          setCurrentView('upload')
                        }}
                        onRetry={() => handleRetry(sess().sessionId)}
                        retryCost={retryCost(sess())}
                        onNewSession={() => setCurrentView('upload')}
                        onViewResults={() => {
                          setCurrentView('results')
                          props.onViewChange?.('results')
                        }}
                        onDeleteAndNew={() => {
                          void deleteUvrSessionWithWarning(sess().sessionId)
                          setCurrentView('upload')
                        }}
                        canCollect={collectableJob(sess()) !== null}
                      />
                    )}
                  </Show>
                  <Show when={fingerprintingSession() !== ''}>
                    <div
                      style={{
                        display: 'flex',
                        'align-items': 'center',
                        gap: '8px',
                        padding: '10px 14px',
                        background: 'rgba(99, 102, 241, 0.08)',
                        'border-radius': '8px',
                        'font-size': '13px',
                        color: 'var(--color-text-muted, #94a3b8)',
                      }}
                    >
                      <span
                        style={{
                          width: '14px',
                          height: '14px',
                          border: '2px solid var(--color-accent, #6366f1)',
                          'border-top-color': 'transparent',
                          'border-radius': '50%',
                          animation: 'spin 0.8s linear infinite',
                          display: 'inline-block',
                        }}
                      />
                      Indexing for Mercury Sing...
                    </div>
                  </Show>
                </div>
              </Show>

              <Show when={currentView() === 'results'}>
                <div class="view-section results-section">
                  {/* One left-anchored line: back, then the song, then what
                    this view of it is. The old row put "Back to Upload"
                    on the right behind an import-file glyph that reads as
                    a download, and on a phone the song name shoved it off
                    the screen entirely. */}
                  <div class="section-header section-header-results">
                    <button
                      class="section-back-btn"
                      onClick={() => setCurrentView('upload')}
                      aria-label="Back to Upload"
                      title="Back to Upload"
                    >
                      <ChevronLeft />
                    </button>
                    <h4>
                      <span
                        class="process-filename-pill"
                        title={session()?.originalFile?.name ?? 'audio'}
                      >
                        {session()?.originalFile?.name ?? 'audio'}
                      </span>
                      <span class="section-header-suffix">results</span>
                    </h4>
                  </div>
                  <Show when={session()}>
                    {(sess) => (
                      <UvrResultViewer
                        outputs={sess().outputs}
                        stemMeta={sess().stemMeta}
                        processingTime={sess().processingTime}
                        sessionId={sess().sessionId}
                        originalFileName={sess().originalFile?.name}
                        splitCostCredits={splitCost()}
                        onStartPractice={(mode) => {
                          void handlePracticeStart(mode)
                        }}
                        onStartMix={(stems) => {
                          void handleMixStart(stems)
                        }}
                        onStartPlayAlong={(preset) => {
                          void handlePlayAlongStart(sess().sessionId, preset)
                        }}
                        onExport={(type) => {
                          void handleExport(type)
                        }}
                        onRerunHq={(sessionId, target) => {
                          void handleRerunHq(
                            sessionId,
                            target,
                            hasActiveSeparation(),
                          )
                        }}
                      />
                    )}
                  </Show>
                </div>
              </Show>
            </>
          )}

          {/* Stem Mixer Inline */}
          <Show when={currentView() === 'mixer'}>
            <div class="view-section mixer-section">
              <Show when={mixerKey()} keyed>
                <StemMixer
                  stems={mixerStems()}
                  extraStems={mixerExtraStems()}
                  sessionId={mixerSessionId()}
                  songTitle={
                    currentUvrSession()?.originalFile?.name ?? 'Unknown'
                  }
                  practiceMode={mixerPracticeMode()}
                  requestedStems={mixerRequestedStems()}
                  initialMutedStems={mixerInitialMutedStems()}
                  initialSeekSec={mixerInitialSeekSec()}
                  autoPlay={mixerAutoPlay()}
                  karaokeReferenceVocal={isPlaylistActive()}
                  // Leaving for Karaoke Night in this tab would stop these.
                  separationRunning={() =>
                    getAllUvrSessionsReactive().some(sessionLostOnLeave) ||
                    uploadQueue.isRunning() ||
                    uploadQueue.items().some((item) => item.status === 'queued')
                  }
                  tourRunning={stemMixerTourRunning}
                  onOfferTour={(trigger) => {
                    if (trigger === 'mount') {
                      offerTourOnce(
                        'pitchperfect_mixer_tour_offered',
                        'New to the mixer? Take a quick tour.',
                        STEM_MIXER_TOUR_STEPS,
                        'mixer',
                      )
                    } else {
                      startTour(STEM_MIXER_TOUR_STEPS, 'mixer')
                    }
                  }}
                  onPickSession={(sessionId) => {
                    void handleMixerSongPick(sessionId)
                  }}
                  onPlayAlong={(sessionId, preset) => {
                    void handlePlayAlongStart(sessionId, preset)
                  }}
                  onBack={() => askToEndList(leaveMixer)}
                />
              </Show>
            </div>
          </Show>

          {/* Shazam Sing — Listen */}
          <Show when={currentView() === 'shazam-listen'}>
            <Suspense>
              <ShazamListen
                onMatch={({ candidates, contour, hummingNormalized: hn }) => {
                  setLastContour(contour)
                  setHummingNormalized(hn)
                  // Auto-jump: if top stem match exceeds threshold, skip results
                  const threshold = props.autoJumpThreshold ?? 85
                  const topMatch = candidates[0]
                  if (
                    candidates.length > 0 &&
                    topMatch.source === 'stem' &&
                    topMatch.sessionId !== undefined &&
                    topMatch.confidence >= threshold
                  ) {
                    // Native: the room plays it, from where the singing
                    // began; the studio's own mixer is never opened there.
                    if (
                      IS_NATIVE_BUILD &&
                      handToRoom(topMatch.sessionId, topMatch.matchOffsetSec)
                    ) {
                      return
                    }
                    // Set auto-play with match offset for stem mixer
                    setMixerInitialSeekSec(topMatch.matchOffsetSec)
                    setMixerAutoPlay(true)
                    void handleOpenMixerFromHistory(topMatch.sessionId, {
                      vocal: true,
                    })
                    props.onOpenStemMixer?.(topMatch.sessionId)
                    return
                  }
                  setMatchCandidates(candidates)
                  setCurrentView('shazam-results')
                }}
                onAutoJump={(candidate) => {
                  if (
                    candidate.source === 'stem' &&
                    candidate.sessionId !== undefined
                  ) {
                    if (
                      IS_NATIVE_BUILD &&
                      handToRoom(candidate.sessionId, candidate.matchOffsetSec)
                    ) {
                      return
                    }
                    setMixerInitialSeekSec(candidate.matchOffsetSec)
                    setMixerAutoPlay(true)
                    void handleOpenMixerFromHistory(candidate.sessionId, {
                      vocal: true,
                    })
                    props.onOpenStemMixer?.(candidate.sessionId)
                  } else {
                    props.onSelectMelody?.(candidate.melodyId)
                  }
                }}
                onCancel={() => setCurrentView('upload')}
                onSwitchToUpload={() => setCurrentView('upload')}
              />
            </Suspense>
          </Show>

          {/* Shazam Sing — Results */}
          <Show when={currentView() === 'shazam-results'}>
            <Suspense>
              <ShazamResults
                candidates={matchCandidates()}
                liveContour={lastContour()}
                hummingNormalized={hummingNormalized()}
                onOpenMelody={(melodyId) => {
                  props.onSelectMelody?.(melodyId)
                }}
                onOpenStemMixer={(sessionId, matchOffsetSec) => {
                  if (
                    IS_NATIVE_BUILD &&
                    handToRoom(sessionId, matchOffsetSec)
                  ) {
                    return
                  }
                  setMixerInitialSeekSec(matchOffsetSec)
                  setMixerAutoPlay(matchOffsetSec !== undefined)
                  void handleOpenMixerFromHistory(sessionId, { vocal: true })
                  props.onOpenStemMixer?.(sessionId)
                }}
                onTryAgain={() => {
                  setMatchCandidates([])
                  setCurrentView('shazam-listen')
                }}
              />
            </Suspense>
          </Show>
        </div>

        <Show when={mixerPreparation()}>
          {(preparation) => {
            const progressScale = () =>
              preparation().completed / preparation().total
            return (
              <div class="uvr-mixer-preparation-overlay">
                <section
                  class="uvr-mixer-preparation-dialog"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="uvr-mixer-preparation-title"
                  aria-describedby="uvr-mixer-preparation-description"
                  onKeyDown={(event) => {
                    if (event.key !== 'Tab') return
                    event.preventDefault()
                    event.currentTarget
                      .querySelector<HTMLButtonElement>('button')
                      ?.focus()
                  }}
                >
                  <span class="uvr-mixer-preparation-icon" aria-hidden="true">
                    <Loader2 />
                  </span>
                  <div class="uvr-mixer-preparation-copy">
                    <p>{preparation().actionLabel}</p>
                    <h4 id="uvr-mixer-preparation-title">
                      Preparing {preparation().songTitle}
                    </h4>
                    <span id="uvr-mixer-preparation-description">
                      Loading the stored audio for this mix. Your current song
                      stays in place until the switch is ready.
                    </span>
                  </div>
                  <div class="uvr-mixer-preparation-progress-row">
                    <span>Loading stems</span>
                    <strong>
                      {preparation().completed}/{preparation().total}
                    </strong>
                  </div>
                  <div
                    class="uvr-mixer-preparation-progress"
                    role="progressbar"
                    aria-label="Stem preparation progress"
                    aria-valuemin="0"
                    aria-valuemax={preparation().total}
                    aria-valuenow={preparation().completed}
                  >
                    <span
                      style={{ transform: `scaleX(${progressScale()})` }}
                      aria-hidden="true"
                    />
                  </div>
                  <button
                    type="button"
                    class="uvr-mixer-preparation-cancel"
                    onClick={cancelMixerPreparation}
                    ref={(button) => queueMicrotask(() => button.focus())}
                  >
                    Cancel
                  </button>
                </section>
              </div>
            )
          }}
        </Show>

        {/* The sync dialog itself mounts in the app shell (SyncHost), so
            a session and its transfers survive this tab unmounting —
            REQ-SYNC-030. */}

        <SessionExportDialog
          open={libraryExportDialogOpen()}
          available={libraryExportAvailable()}
          selected={libraryExportSelected()}
          preset={libraryExportPreset()}
          progress={exportProgress()}
          busy={isExporting()}
          error={libraryExportError()}
          eyebrow="Session library"
          heading="Choose stems for every session"
          description={`Apply one stem preset to ${libraryExportSessionCount()} restorable ${libraryExportSessionCount() === 1 ? 'session' : 'sessions'}. Optional parts are included wherever stored; sessions without a selected Vocal or Instrumental stem are skipped.${libraryExportSkippedCount() > 0 ? ` ${libraryExportSkippedCount()} unfinished or incomplete ${libraryExportSkippedCount() === 1 ? 'session is' : 'sessions are'} already excluded.` : ''}`}
          selectionSummary={`${libraryExportSessionCount()} ${libraryExportSessionCount() === 1 ? 'session' : 'sessions'} · ${libraryExportSelected().length} ${libraryExportSelected().length === 1 ? 'stem type' : 'stem types'}`}
          submitLabel="Export all"
          progressLabel="Packing session library"
          onPresetChange={setLibraryPreset}
          onStemToggle={toggleLibraryExportStem}
          onSubmit={submitLibraryExport}
          onClose={closeLibraryExportDialog}
        />

        {/* Import Group Selection Modal */}
        <Show when={showImportGroupSelect()}>
          <div class="uvr-import-overlay" data-testid="uvr-import-overlay">
            <div
              class="uvr-import-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="uvr-import-title"
              onClick={(event) => event.stopPropagation()}
            >
              <header class="uvr-import-head">
                <span class="uvr-import-head-icon" aria-hidden="true">
                  <ImportFile />
                </span>
                <div>
                  <p class="uvr-import-kicker">Session archive</p>
                  <h4 id="uvr-import-title">Review your import</h4>
                  <p>
                    Check what is inside, then choose where the new sessions
                    should live.
                  </p>
                </div>
                <button
                  class="uvr-import-close"
                  onClick={closeImportModal}
                  aria-label="Close session import"
                >
                  <X />
                </button>
              </header>

              <div class="uvr-import-metrics" aria-live="polite">
                <div class="uvr-import-metric uvr-import-metric--primary">
                  <strong>
                    {importInspecting() ? '--' : importSessionCount()}
                  </strong>
                  <span>
                    {importInspecting()
                      ? 'Scanning sessions'
                      : `session${importSessionCount() === 1 ? '' : 's'} found`}
                  </span>
                </div>
                <div class="uvr-import-metric">
                  <strong>{importFiles().length}</strong>
                  <span>
                    ZIP {importFiles().length === 1 ? 'archive' : 'archives'}
                  </span>
                </div>
                <Show when={importPlaylistCount() > 0}>
                  <div class="uvr-import-metric">
                    <strong>{importPlaylistCount()}</strong>
                    <span>
                      karaoke playlist
                      {importPlaylistCount() === 1 ? '' : 's'}
                    </span>
                  </div>
                </Show>
                <Show when={importGroupCount() > 0}>
                  <div class="uvr-import-metric">
                    <strong>{importGroupCount()}</strong>
                    <span>
                      saved group{importGroupCount() === 1 ? '' : 's'}
                    </span>
                  </div>
                </Show>
              </div>

              <div class="uvr-import-body">
                <section class="uvr-import-pane">
                  <div class="uvr-import-pane-head">
                    <div>
                      <p class="uvr-import-step">Archive contents</p>
                      <h5>Files to unpack</h5>
                    </div>
                    <Show when={importInspecting()}>
                      <span class="uvr-import-scanning">
                        <Loader2 /> Reading manifests
                      </span>
                    </Show>
                  </div>
                  <ul class="uvr-import-file-list">
                    <For each={importFiles()}>
                      {(file) => {
                        const inspection = () =>
                          importInspections().find((item) => item.file === file)
                            ?.inspection
                        return (
                          <li
                            classList={{
                              'uvr-import-file--invalid':
                                inspection()?.valid === false,
                            }}
                          >
                            <span class="uvr-import-file-status">
                              <Show
                                when={inspection() !== undefined}
                                fallback={<Loader2 />}
                              >
                                <Show
                                  when={inspection()?.valid === true}
                                  fallback={<XCircle />}
                                >
                                  <CheckCircle />
                                </Show>
                              </Show>
                            </span>
                            <div class="uvr-import-file-copy">
                              <strong title={file.name}>{file.name}</strong>
                              <span>
                                {formatFileSize(file.size)}
                                <Show when={inspection() !== undefined}>
                                  {' · '}
                                  <Show
                                    when={inspection()?.valid === true}
                                    fallback={
                                      inspection()?.error ??
                                      'Archive is not importable'
                                    }
                                  >
                                    {inspection()?.sessionCount} session
                                    {inspection()?.sessionCount === 1
                                      ? ''
                                      : 's'}
                                    <Show
                                      when={
                                        inspection()?.error !== undefined &&
                                        inspection()?.error !== ''
                                      }
                                    >
                                      {` · ${inspection()?.error}`}
                                    </Show>
                                  </Show>
                                </Show>
                              </span>
                            </div>
                          </li>
                        )
                      }}
                    </For>
                  </ul>
                </section>

                <section class="uvr-import-pane">
                  <div class="uvr-import-pane-head">
                    <div>
                      <p class="uvr-import-step">Destination</p>
                      <h5>Choose a library group</h5>
                    </div>
                  </div>
                  <div class="uvr-import-destinations">
                    <button
                      class="uvr-import-destination"
                      classList={{
                        'uvr-import-destination--active':
                          importTargetGroupId() === null,
                      }}
                      onClick={() => setImportTargetGroupId(null)}
                    >
                      <span class="uvr-import-destination-icon">
                        <Music />
                      </span>
                      <span>
                        <strong>Leave ungrouped</strong>
                        <small>Add directly to Recent Sessions</small>
                      </span>
                      <CheckCircle />
                    </button>
                    <For each={getGroupsReactive()}>
                      {(group) => (
                        <button
                          class="uvr-import-destination"
                          classList={{
                            'uvr-import-destination--active':
                              importTargetGroupId() === group.id,
                          }}
                          onClick={() => setImportTargetGroupId(group.id)}
                        >
                          <span class="uvr-import-destination-icon">
                            <ExportGroup />
                          </span>
                          <span>
                            <strong>{group.name}</strong>
                            <small>
                              {group.sessionIds.length} existing session
                              {group.sessionIds.length === 1 ? '' : 's'}
                            </small>
                          </span>
                          <CheckCircle />
                        </button>
                      )}
                    </For>
                  </div>

                  <div class="uvr-import-new-group">
                    <label for="uvr-import-group-name">
                      Create a new group
                    </label>
                    <div>
                      <input
                        id="uvr-import-group-name"
                        type="text"
                        placeholder="e.g. Friday rehearsal"
                        value={newImportGroupName()}
                        onInput={(event) =>
                          setNewImportGroupName(event.currentTarget.value)
                        }
                        onKeyDown={(event) => {
                          if (event.key === 'Enter')
                            void handleCreateImportGroup()
                        }}
                      />
                      <button
                        onClick={() => void handleCreateImportGroup()}
                        disabled={
                          importGroupCreating() ||
                          importInspecting() ||
                          newImportGroupName().trim() === '' ||
                          importSessionCount() === 0
                        }
                      >
                        <Plus />
                        {importGroupCreating()
                          ? 'Creating…'
                          : 'Create & import'}
                      </button>
                    </div>
                  </div>

                  <Show when={importHasKaraokeManifest()}>
                    <p class="uvr-import-manifest-note">
                      Karaoke archives restore their saved playlists and groups
                      automatically. Your destination applies to regular session
                      archives in this import.
                    </p>
                  </Show>
                </section>
              </div>

              <Show when={importInvalidCount() > 0}>
                <p class="uvr-import-warning">
                  {importInvalidCount()} unreadable{' '}
                  {importInvalidCount() === 1
                    ? 'archive will'
                    : 'archives will'}{' '}
                  be skipped.
                </p>
              </Show>

              <footer class="uvr-import-actions">
                <button
                  class="uvr-import-button uvr-import-button--secondary"
                  onClick={closeImportModal}
                >
                  Cancel
                </button>
                <button
                  class="uvr-import-button uvr-import-button--primary"
                  onClick={() => void handleConfirmImport()}
                  disabled={importInspecting() || importSessionCount() === 0}
                >
                  <ImportFile />
                  <Show when={!importInspecting()} fallback="Reading archives…">
                    Import {importSessionCount()} session
                    {importSessionCount() === 1 ? '' : 's'}
                    {importTargetGroupId() !== null ? ' to group' : ''}
                  </Show>
                </button>
              </footer>
            </div>
          </div>
        </Show>

        {/* Clear Storage Confirmation Modal */}
        <Show when={showClearStorageConfirm()}>
          <div
            class="delete-all-overlay"
            onClick={() => setShowClearStorageConfirm(false)}
          >
            <div class="delete-all-dialog" onClick={(e) => e.stopPropagation()}>
              {IS_NATIVE_BUILD ? (
                <>
                  <h4>{KARAOKE_STUDIO.deleteAllTitle}</h4>
                  <p>{deleteAllLine()}</p>
                </>
              ) : (
                <>
                  <h4>Clear All Data</h4>
                  <p>
                    This will permanently remove all {allSessions().length}{' '}
                    session{allSessions().length !== 1 ? 's' : ''}, generated
                    stems, and original audio files from your local database.
                    This action cannot be undone.
                  </p>
                </>
              )}
              <div class="delete-all-actions">
                <button
                  class="delete-all-cancel"
                  onClick={() => setShowClearStorageConfirm(false)}
                >
                  {KARAOKE_STUDIO.cancel}
                </button>
                <button class="delete-all-confirm" onClick={handleClearStorage}>
                  <Trash2 />{' '}
                  {IS_NATIVE_BUILD ? KARAOKE_STUDIO.deleteAll : 'Clear All'}
                </button>
              </div>
            </div>
          </div>
        </Show>

        {/* Delete All Toast */}
        <Show when={deleteAllToast()}>
          <div class="history-toast history-toast-auto">
            <span class="history-toast-icon">
              <CheckCircle />
            </span>
            {IS_NATIVE_BUILD
              ? KARAOKE_STUDIO.allDeleted
              : 'Storage cleared (all sessions and stems deleted)'}
          </div>
        </Show>

        {/* Export All Progress Toast */}
        <Show when={isExporting()}>
          <div class="history-toast">
            <span class="history-toast-icon">
              <svg width="16" height="16" viewBox="0 0 24 24">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke="var(--border, #30363d)"
                  stroke-width="2"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke="var(--accent, #8b5cf6)"
                  stroke-width="2"
                  stroke-dasharray={String(2 * Math.PI * 10)}
                  stroke-dashoffset={String(
                    2 * Math.PI * 10 * (1 - exportProgress() / 100),
                  )}
                  stroke-linecap="round"
                  transform="rotate(-90 12 12)"
                />
              </svg>
            </span>
            Preparing ZIP... {exportProgress()}%
          </div>
        </Show>

        {/* MIDI Export Progress Toast */}
        <Show when={midiExporting()}>
          <div class="history-toast">
            <span class="history-toast-icon">
              <svg width="16" height="16" viewBox="0 0 24 24">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke="var(--border, #30363d)"
                  stroke-width="2"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke="var(--accent, #8b5cf6)"
                  stroke-width="2"
                  stroke-dasharray={String(2 * Math.PI * 10)}
                  stroke-dashoffset={String(
                    2 * Math.PI * 10 * (1 - midiExportProgress() / 100),
                  )}
                  stroke-linecap="round"
                  transform="rotate(-90 12 12)"
                />
              </svg>
            </span>
            Generating MIDI... {midiExportProgress()}%
          </div>
        </Show>

        <Tonight stageUp={() => currentView() === 'mixer'} />
      </div>
    </div>
  )
}
