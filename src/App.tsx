// ============================================================
// App — Main SolidJS application entry
// v3 refactor: thin shell using providers + controllers
// ============================================================

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, ErrorBoundary, For, on, onCleanup, onMount, Show, Suspense, untrack, } from 'solid-js'
import { lazy } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { VerifyEmailBanner } from '@/components/account/VerifyEmailBanner'
import { AppSidebar } from '@/components/AppSidebar'
import { ComposeMobileToolbar } from '@/components/compose/ComposeMobileToolbar'
import { CONTROL_NAMES } from '@/components/control-names.messages'
import { DatabaseLifecycleNotice } from '@/components/DatabaseLifecycleNotice'
import { FocusMode } from '@/components/FocusMode'
import { HistoryCanvas } from '@/components/HistoryCanvas'
import { Drum, Music, MusicBoard, MusicNote, PianoKeys, SlidersHorizontal, Split, } from '@/components/icons'
import KeyboardShortcutOverlay from '@/components/KeyboardShortcutOverlay'
import { LibraryModal } from '@/components/LibraryModal'
import { MicHandoffPrompt } from '@/components/MicHandoffPrompt'
import { MicInsightHint } from '@/components/MicInsightHint'
import { Notifications } from '@/components/Notifications'
import type { PianoRollEditorApi } from '@/components/PianoRollCanvas'
import { PianoRollCanvas } from '@/components/PianoRollCanvas'
import PitchAccuracyHeatmap from '@/components/PitchAccuracyHeatmap'
import { PitchCanvas } from '@/components/PitchCanvas'
import { PracticeViewToolbar } from '@/components/PracticeViewToolbar'
import { ScaleBuilder } from '@/components/ScaleBuilder'
import { ControlOverlay } from '@/components/shared/control-bar/ControlOverlay'
import statusBarStyles from '@/components/shared/status-bar/SongStatusBar.module.css'
import { SingingControlBar } from '@/components/singing/SingingControlBar'
import { SingingStatusBar } from '@/components/singing/SingingStatusBar'
import { SingingCanvasHud } from '@/components/SingingCanvasHud'
import { SyncHost } from '@/components/sync/SyncHost'
import type { FirstLight as FirstLightFlow } from '@/features/onboarding/FirstLight'
import type { OpeningTakeoverProps } from '@/features/plan/OpeningTakeover'
import { PLAN_RECORD_KEY } from '@/features/plan/plan-keys'
import type { PlanLayerHost, PlanStoreModule, } from '@/features/plan/plan-layer-host'
import { createPlanLayerHost } from '@/features/plan/plan-layer-host'
import { preferPlanRecord } from '@/features/plan/plan-precedence'
import type { PlanLayerProps } from '@/features/plan/PlanLayer'
import { syncPlanForAccount } from '@/features/plan/sync-for-account'
import type { SingRoomCanvasOptions } from '@/features/sing-room/SingRoomStage'
import { SingRoomStage } from '@/features/sing-room/SingRoomStage'
import { IS_NATIVE_BUILD, NATIVE_PROGRESS, PIANO_GUITAR, } from '@/lib/native-build'
import { leaveFor } from '@/lib/page-leave'
import { consumeRunParked, nativeShellApi, nativeSkipTarget, } from '@/stores/native-shell-store'
import { AppNavTabs } from './components'
import { BottomTabBar } from './components/mobile/BottomTabBar'
import { SingingMobileStage } from './components/mobile/SingingMobileStage'
import { isNarrow, isPhoneStage } from './lib/use-viewport'
import { installAutoResume } from './lib/uvr-auto-resume'

const StudioPage = lazy(async () =>
  import('@/features/studio/StudioPage').then((module) => ({
    default: module.StudioPage,
  })),
)

const SessionBrowser = lazy(async () =>
  import('@/components/SessionBrowser').then((m) => ({
    default: m.SessionBrowser,
  })),
)
const AdminContentStudio = lazy(async () =>
  import('@/features/admin/AdminContentStudio').then((m) => ({
    default: m.AdminContentStudio,
  })),
)
const ResetPasswordPage = lazy(async () =>
  import('@/components/account/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  })),
)
const SessionEditor = lazy(async () =>
  import('@/components/SessionEditor').then((m) => ({
    default: m.SessionEditor,
  })),
)
const SheetMusicView = lazy(async () =>
  import('@/components/SheetMusicView').then((m) => ({
    default: m.SheetMusicView,
  })),
)
const ZenPitchStage = lazy(async () =>
  import('@/features/zen/ZenPitchStage').then((m) => ({
    default: m.ZenPitchStage,
  })),
)
const ChallengeStage = lazy(async () =>
  import('@/features/challenges/ChallengeStage').then((m) => ({
    default: m.ChallengeStage,
  })),
)
const ChallengeResultCard = lazy(async () =>
  import('@/features/challenges/ChallengeResultCard').then((m) => ({
    default: m.ChallengeResultCard,
  })),
)
// First Light onboarding — lazy so a returning visitor pays nothing for a
// flow they have already walked. Not in the native bundle at all: the app's
// first run is the alley (S4), and a `lazy()` call is a side effect Rollup
// keeps, chunk and all, whether or not anything mounts it — so the constant
// picks a stub before the call is ever written.
// The native Karaoke tab is a room (plan S8 D8 A), and the web never loads
// it: the constant picks a function that renders nothing before `lazy()` is
// ever written, so the web build has neither the call nor its chunk.
const NativeKaraokeRoom: Component = IS_NATIVE_BUILD
  ? lazy(async () =>
      import('@/features/karaoke-room/KaraokeRoomStage').then((m) => ({
        default: m.KaraokeRoomStage,
      })),
    )
  : () => null
// The phone's Piano and Guitar tabs are rooms too, where a build carries them
// at all. The web keeps its pages, below.
const NativePianoRoom: Component =
  IS_NATIVE_BUILD && PIANO_GUITAR
    ? lazy(async () =>
        import('@/features/instrument-rooms/piano/PianoRoom').then((m) => ({
          default: m.PianoRoom,
        })),
      )
    : () => null
const NativeGuitarRoom: Component =
  IS_NATIVE_BUILD && PIANO_GUITAR
    ? lazy(async () =>
        import('@/features/instrument-rooms/guitar/GuitarRoom').then((m) => ({
          default: m.GuitarRoom,
        })),
      )
    : () => null
type LazyFirstLight = ReturnType<typeof lazy<typeof FirstLightFlow>>
const FirstLight: LazyFirstLight = IS_NATIVE_BUILD
  ? (Object.assign(() => null, {
      preload: async () => ({ default: () => null }),
    }) as unknown as LazyFirstLight)
  : lazy(async () =>
      import('@/features/onboarding/FirstLight').then((m) => ({
        default: m.FirstLight,
      })),
    )
// The plan layer: lazy like First Light, and not in the native bundle at all
// (the constant picks a function that renders nothing before `lazy()` is
// ever written, so the native build has neither the call nor the layer's
// chunk: the controller, the screens, the credits words).
const PlanLayer: Component<PlanLayerProps> = IS_NATIVE_BUILD
  ? () => null
  : lazy(async () =>
      import('@/features/plan/PlanLayer').then((m) => ({
        default: m.PlanLayer,
      })),
    )
// The one takeover per visit (R32): the same fold as the layer. The component
// draws nothing; it is where useOpeningTakeover runs, in a chunk of its own,
// because the hook reads the plan store and App may not import that
// statically (R9).
const OpeningTakeover: Component<OpeningTakeoverProps> = IS_NATIVE_BUILD
  ? () => null
  : lazy(async () =>
      import('@/features/plan/OpeningTakeover').then((m) => ({
        default: m.OpeningTakeover,
      })),
    )
const VoiceConstellationSurface = lazy(async () =>
  import('@/features/voice-constellation/VoiceConstellationSurface').then(
    (m) => ({ default: m.VoiceConstellationSurface }),
  ),
)
// The Progress tab. On a build with the native page (NATIVE_PROGRESS) it is
// the shell's own (apps/mercurypitch/src/shell/progress): drawn in the
// shell's icons and sheets, opening its Leagues screen, none of which this
// tree can import, so the shell lends it through the bridge and the tab
// draws it here, in the tab's own scroller. The constant picks before
// `lazy()` is ever written, as for the Karaoke room, so a build with the
// native page carries no chunk of the web one, and the web and the store
// build none of the bridge's.
const ProgressRoute: Component = NATIVE_PROGRESS
  ? () => null
  : lazy(async () =>
      import('@/features/progress/ProgressRoute').then((m) => ({
        default: m.ProgressRoute,
      })),
    )
const NativeProgressPage: Component = NATIVE_PROGRESS
  ? () => <Dynamic component={nativeShellApi()?.progressPage} />
  : () => null

import './styles/guitar-practice.css'
import './components/AppHeader.css'
import { AuthModal } from '@/components/account/AuthModal'
import { DeviceLinkModal } from '@/components/account/DeviceLinkModal'
import { HeaderAccount } from '@/components/account/HeaderAccount'
import { LocalProgressNotice } from '@/components/account/LocalProgressNotice'
import { ComposeControlBar } from '@/components/compose/ComposeControlBar'
import { ComposeTakeReview } from '@/components/compose/ComposeTakeReview'
import { InstallAppButton } from '@/components/InstallAppButton'
import { SingerSheetHost } from '@/components/moderation/SingerSheetHost'
import { SessionCelebration } from '@/components/SessionCelebration'
import { SessionLibraryModal } from '@/components/SessionLibraryModal'
import { SkeletonTabContent } from '@/components/Skeleton'
import type { UvrView } from '@/components/UvrPanel'
import { EngineProvider, useEngines } from '@/contexts/EngineContext'
import { GuitarProvider, useGuitar } from '@/contexts/GuitarContext'
import { PlaybackProvider } from '@/contexts/PlaybackContext'
import { hasValidToken, takeGoogleRedirectResult, } from '@/db/services/auth-service'
import { takeExpectedCredits } from '@/db/services/billing-service'
import { initSettingsSync, registerSyncPrecedence, } from '@/db/services/settings-service'
import { authVersion } from '@/db/services/user-service'
import { adoptAfterGoogleSignup, syncLocalVoiceprints, } from '@/db/services/voiceprint-service'
import { clearChallengeAttempt } from '@/features/challenges/challenge-attempt'
import { useEditorController } from '@/features/editor/useEditorController'
import { usePianoRollEvents } from '@/features/events/usePianoRollEvents'
import { exerciseTitle } from '@/features/exercises/ExerciseMenu'
import { EXERCISE_SLUG_PATH, EXERCISE_SLUGS, slugLaunchConfig, } from '@/features/exercises/slug-map'
import type { ExerciseConfig, ExerciseType } from '@/features/exercises/types'
import { useFallingNotesController } from '@/features/falling-notes/useFallingNotesController'
import { GUITAR_NIGHT_PATH } from '@/features/guitar-night/route'
import { InstrumentRoomDoor } from '@/features/instrument-room/InstrumentRoomDoor'
import type { RoomInstrument } from '@/features/instrument-room/room-preference'
import { roomChoice, setRoomChoice, } from '@/features/instrument-room/room-preference'
import { seedExamplesLibrary } from '@/features/karaoke-night/seed-examples'
import type { KeyboardShortcutHandlers } from '@/features/keyboard/useKeyboardShortcuts'
import { useKeyboardShortcuts } from '@/features/keyboard/useKeyboardShortcuts'
import type { LabTab } from '@/features/lab/LabSurface'
import { createMercurySingVoiceCommands } from '@/features/mercury-sing/mercury-sing-commands'
import { mercurySingOpen } from '@/features/mercury-sing/mercury-sing-store'
import { MercurySingStage } from '@/features/mercury-sing/MercurySingStage'
import { autoCalibrateSensitivity } from '@/features/mic-feedback/auto-calibrate'
import { useMicInsights } from '@/features/mic-feedback/useMicInsights'
import { usePlaybackMicNudge } from '@/features/mic-feedback/usePlaybackMicNudge'
import { useFirstLight } from '@/features/onboarding/useFirstLight'
import { createLegacyPianoPerformanceAdapter } from '@/features/piano/legacy/createLegacyPianoPerformanceAdapter'
import { PIANO_NIGHT_PATH } from '@/features/piano-night/route'
import { usePlaybackController } from '@/features/playback/usePlaybackController'
import type { BackingNote } from '@/features/playback/useSingingBacking'
import { useSingingBacking } from '@/features/playback/useSingingBacking'
import { shownOnCard } from '@/features/practice/result-card'
import { provideSingDemoHost, singDemo, } from '@/features/practice/sing-demo-host'
import { usePracticeController } from '@/features/practice/usePracticeController'
import { SparklineChart } from '@/features/practice-intelligence/components/SparklineChart'
import { clearLaunchOverride, setLaunchOverride, } from '@/features/practice-intelligence/launch-override'
import { computeImprovementRate, computePracticeStats, getRecentScores, } from '@/features/practice-intelligence/trends-computer'
import { generateWeaknessReport } from '@/features/practice-intelligence/weakness-analyzer'
import { PracticeTimerPill } from '@/features/practice-timer/PracticeTimerPill'
import { shiftTakeFrames, useRecordingController, } from '@/features/recording/useRecordingController'
import type { RoutineTemplate } from '@/features/routines/types'
import { loadSharedRoutine } from '@/features/routines/use-daily-routine'
import { useHashRouter } from '@/features/routing/useHashRouter'
import { useSessionSequencer } from '@/features/session/useSessionSequencer'
import { appModeBounce } from '@/features/tabs/app-mode-guard'
import { isTabAvailabilityPending, isTabAvailable, PLAYBACK_MODE_ONCE, PLAYBACK_MODE_REPEAT, PLAYBACK_MODE_SESSION, TAB_ANALYSIS, TAB_CHALLENGES, TAB_COMMUNITY, TAB_COMPOSE, TAB_EAR_LAB, TAB_EXERCISES, TAB_GUITAR, TAB_HOME, TAB_JAM, TAB_KARAOKE, TAB_LAB, TAB_LAB_DIFF, TAB_LAB_TRANSCRIBE, TAB_LEADERBOARD, TAB_PATH, TAB_PIANO, TAB_PITCH_ALGO, TAB_PITCH_TEST, TAB_PROGRESS, TAB_SETTINGS, TAB_SINGING, TAB_STUDIO_NIGHT, TAB_VOICE_HISTORY, tabLabel, visibleTabOrder, } from '@/features/tabs/constants'
import type { TourHandoff } from '@/features/tours/room-tour'
import { hasRoomTour, provideTourHandoff, startRoomTour, } from '@/features/tours/room-tour'
import { TourChipHost } from '@/features/tours/TourChipHost'
import { TourScreenHost } from '@/features/tours/TourScreenHost'
import { VoiceConstellationLoadingShell, VoiceConstellationRouteError, } from '@/features/voice-constellation/ConstellationCurtain'
import { leaveVoiceConstellation } from '@/features/voice-constellation/navigation'
import { useVoiceConstellationIsolation } from '@/features/voice-constellation/useVoiceConstellationIsolation'
import { bottomHudVisible } from '@/features/voice-control/hud-placement'
import { createNavigationVoiceCommands } from '@/features/voice-control/navigation-commands'
import { createTransportVoiceCommands } from '@/features/voice-control/transport-commands'
import { useVoiceControlController } from '@/features/voice-control/useVoiceControlController'
import { registerVoiceCommands } from '@/features/voice-control/voice-command-registry'
import { VoiceCommandsOverlay } from '@/features/voice-control/VoiceCommandsOverlay'
import { VoiceControlHud } from '@/features/voice-control/VoiceControlHud'
import { currentGuidedPracticeLaunch, returnFromGuidedPractice, } from '@/features/voice-history/guided-practice-handoff'
import type { VoiceHistoryLeaveRequester } from '@/features/voice-history/VoiceHistoryPage'
import { VoiceHistoryPage } from '@/features/voice-history/VoiceHistoryPage'
import { createWhatsNewController } from '@/features/whats-new/use-whats-new'
import { RELEASE_0_9 } from '@/features/whats-new/whats-new-content'
import { routeSuppressesAnnouncement } from '@/features/whats-new/whats-new-release'
import { WhatsNewPage } from '@/features/whats-new/WhatsNewPage'
import { clampLoopB, isSeekOutsideLoop, shouldLoopBack } from '@/lib/ab-loop'
import { trackEvent } from '@/lib/analytics'
import { APP_NOTICES } from '@/lib/app-notices.messages'
import type { InstrumentType } from '@/lib/audio-engine'
import { audioRegistry } from '@/lib/audio-registry'
import { activateAudioPlayback } from '@/lib/audio-unlock'
import { coachBusy } from '@/lib/coach-state'
import { flushPendingPurchase } from '@/lib/consent'
import { drumVoiceForMidi } from '@/lib/drum-lanes'
import { registerE2EBridge } from '@/lib/e2e-bridge'
import { isEarQuizDoor } from '@/lib/first-light-landing'
import { navigateTo, parseHash, replaceHash } from '@/lib/hash-router'
import { lessonFromSearch } from '@/lib/lesson-marker'
import { isLocalSaveNavigationLocked, vetoNavigationDuringLocalSave, } from '@/lib/local-save-navigation-lock'
import { localSaveNavigationReason } from '@/lib/local-save-navigation-reason'
import type { MidiSongNote } from '@/lib/midi-song'
import { initDefaultOGTags, setMelodyOGTags } from '@/lib/og-tags'
import { segmentContourToMelody } from '@/lib/pitch-pipeline'
import { provideRoomTourDoor } from '@/lib/room-tour-door'
import { freqToMidi, keyTonicFreq, melodyIndicesAtBeat, melodyTotalBeats, midiToFreq, midiToNote, } from '@/lib/scale-data'
import { installSelectBlurOnPointerChange } from '@/lib/select-blur'
import { buildScaleMelody, buildSessionPlaybackMelody, } from '@/lib/session-builder'
import { copyShareUrl, decodeSharePayload, encodeMelodyForShare, fetchShortPayload, generateMelodyItemsFromCompact, } from '@/lib/share-codec'
import { hasSharedPresetInURL, loadFromURL } from '@/lib/share-url'
import { buildFingerprintIndex, loadStemFingerprints, } from '@/lib/shazam/melody-fingerprints'
import { createPersistedSignal } from '@/lib/storage'
import { applyPersistedValue, storageGet } from '@/lib/storage'
import { surveyMomentOk, surveyUsageEarned } from '@/lib/survey-timing'
import { provideTourDetour, provideTourLeave } from '@/lib/tour-screen'
import { useBeforeUnloadGuard } from '@/lib/use-before-unload-guard'
import { useFileDropZone } from '@/lib/use-file-drop-zone'
import { useMidiSongPicker } from '@/lib/use-midi-song-picker'
import { fitPhraseToRange, octaveShiftIntoRange, phraseInOwnOctave, pickVocalRangeMelody, } from '@/lib/vocal-range'
import { AnalysisPage } from '@/pages/AnalysisPage'
import { ChallengesPage } from '@/pages/ChallengesPage'
import { CommunityPage } from '@/pages/CommunityPage'
import { EarLabPage } from '@/pages/EarLabPage'
import { ExercisesPage } from '@/pages/ExercisesPage'
import { GuitarPage } from '@/pages/GuitarPage'
import HomePage from '@/pages/HomePage'
import { JamPage } from '@/pages/JamPage'
import { KaraokePage } from '@/pages/KaraokePage'
import { LabPage } from '@/pages/LabPage'
import { LeaderboardPage } from '@/pages/LeaderboardPage'
import PathPage from '@/pages/PathPage'
import { PianoPage } from '@/pages/PianoPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { adminContentSection, celebrationData, closeFeedbackSurvey, dismissCelebration, dismissSurvey, dismissWelcome, feedbackSurveyOpen, firstVisitThroughRoom, openWalkthroughChapter, pendingDrill, requestAdminContentSection, requestCloseAdminContentStudio, resetPasswordView, selectedWalkthrough, setActiveTab, setActiveUserSession, setBpm, setEditorView, setInstrument, setKeyName, setPendingDrill, setPlaybackSpeed, setResetPasswordView, setScaleType, setShowWelcome, setSidebarCollapsed, setSidebarOpen, setStudioSidebarExpanded, showAdminContentStudio, showSelection, sidebarCollapsed, sidebarOpen, studioSidebarExpanded, walkthroughModalOpen, } from '@/stores'
import { activeTab as activeTabSignal, appStore, bpm, countIn, editorView, endPracticeSession, focusMode as focusModeSignal, getNoteAccuracyMap, getSessionHistory, hideLibrary, hideSessionLibrary, hideSessionPresetsLibrary, isLibraryModalOpen as isLibraryModalOpenSignal, isSessionLibraryModalOpen as isSessionLibraryModalOpenSignal, keyName as keyNameSignal, micActive, micError, onTabTransition, openLearningWalkthrough, playbackSpeed, scaleType as scaleTypeSignal, sessionMode, showNotification, showSessionBrowser, showSessionPresetsLibrary, showWelcome, startWalkthrough, surveySeen, walkthroughActive, } from '@/stores'
import { getAllUvrSessionsReactive, initGroupStore, initSessionStore, sessionLostOnLeave, } from '@/stores/app-store'
import { refreshBalance, waitForCreditGrant } from '@/stores/billing-store'
import { selectedSongName as pianoSongName } from '@/stores/falling-notes-store'
import { setJamRoomToJoin } from '@/stores/jam-store'
import { initKaraokePlaylistStore } from '@/stores/karaoke-playlist-store'
import { melodyStore } from '@/stores/melody-store'
import { micLatencyMs } from '@/stores/mic-latency-store'
import { closeOnboarding, flowOpen, returningVisitor, } from '@/stores/onboarding-store'
import { startPracticeTimer } from '@/stores/practice-timer-store'
import { exerciseEntered } from '@/stores/room-return-store'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { savedMidiSongs } from '@/stores/saved-midi-songs-store'
import { getSession, setSelectedMelodyIds, templateToSession, userSession, } from '@/stores/session-store'
import { CHARACTER_INFO, fontFamily, practiceScope, selectedCharacter, showHistoryPanel, swipeNavEnabled, uiMode, VOCAL_RANGES, vocalRangePreset, } from '@/stores/settings-store'
import { takeAddressedSheetKey } from '@/stores/singing-sheet-store'
import { authModalMode, challengeStageLaunch, closeChallengeStage, closeSingingZen, openAuthModal, openSettingsSection, openSingingZen, setSingingSheetView, settingsSection, singingSheetView, singingZenLaunch, startEarDrill, triggerTargetFocus, } from '@/stores/ui-store'
import { completionCount, recordActivity, startUsageTracking, usageMs, } from '@/stores/usage-store'
import { uvrUploadQueue } from '@/stores/uvr-upload-queue-store'
import type { PlaybackSession } from '@/types'
import type { ActiveTab, MelodyItem, PlaybackMode, PracticeSubMode, SpacedRestMode, } from '@/types'
import { CHORD_INTERVALS } from '@/types'
import { SupportBadge, Walkthrough, WalkthroughControl } from './components'
import { LyricsUploaderStyles, StemMixerStyles } from './components'
import styles from './components/App.module.css'
import { AppErrorBoundary } from './components/AppErrorBoundary'
import { CrashModal } from './components/CrashModal'
import { GuideSelection } from './components/GuideSelection'
import { TabErrorBoundary } from './components/TabErrorBoundary'
import UserSurveyModal from './components/UserSurveyModal'

// ============================================================
// Tab type
// ============================================================

interface AppProps {
  onMounted?: () => void
}

/** Filter melody items based on practice sub-mode */
function applySpacedRests(
  melody: MelodyItem[],
  mode: SpacedRestMode,
): MelodyItem[] {
  if (mode === 'none') return melody
  const restBeats = mode === 'fourth' ? 1 : mode === 'half' ? 2 : 4
  const result: MelodyItem[] = []
  let cursor = 0
  for (let i = 0; i < melody.length; i++) {
    const item = melody[i]
    result.push({ ...item, startBeat: cursor })
    cursor += item.duration
    if (i < melody.length - 1) {
      result.push({
        id: -100000 - i,
        note: item.note,
        startBeat: cursor,
        duration: restBeats,
        isRest: true,
      })
      cursor += restBeats
    }
  }
  return result
}

function filterMelodyForPractice(
  melody: MelodyItem[],
  subMode: PracticeSubMode,
): MelodyItem[] {
  if (subMode === 'all') return melody

  if (subMode === 'reverse') {
    return [...melody].reverse().map((item) => ({
      ...item,
      startBeat: 0,
    }))
  }

  if (subMode === 'random') {
    return melody.filter(() => Math.random() >= 0.5)
  }

  if (subMode === 'focus') {
    const history = getSessionHistory()
    if (history.length === 0) return melody
    const errorCounts = new Map<number, number>()
    for (const session of history) {
      // Each session has noteResults with avgCents per note
      // We approximate by looking at score — low scores = many errors
      if (session.score < 70) {
        // Rough heuristic: low-scoring sessions suggest problem notes
        // Count each session as a "bad note" indicator
        for (let i = 0; i < Math.ceil((100 - session.score) / 10); i++) {
          const idx = i % melody.length
          errorCounts.set(idx, (errorCounts.get(idx) ?? 0) + 1)
        }
      }
    }
    if (errorCounts.size === 0) return melody
    const errorIndices = new Set(errorCounts.keys())
    return melody.filter((_, i) => errorIndices.has(i))
  }

  return melody
}

// Instrument glyphs for the header practice-context pill (Piano / Guitar).
// Guitar path mirrors the nav-tab icon for continuity; the character avatar is
// used instead on the Singing tab.
const GuitarGlyph = () => (
  <svg
    class="header-melody-glyph"
    viewBox="0 0 24 24"
    width="18"
    height="18"
    aria-hidden="true"
  >
    <g transform="rotate(45 12 12)" fill="currentColor">
      <path d="M10.7 1.6h2.6l.55 3.1h-3.7z" />
      <path d="M11.05 5.4h1.9l.25 5.2h-2.4z" />
      <path
        fill-rule="evenodd"
        d="M12 10.3c2.7 0 3.9 1.3 3.5 2.8-.2.9-.2 1.4.4 2.4 1 1.7.1 6.2-3.9 6.2s-4.9-4.5-3.9-6.2c.6-1 .6-1.5.4-2.4-.4-1.5.8-2.8 3.5-2.8zm0 2.7a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5z"
      />
    </g>
  </svg>
)

// ── The plan layer's open state ─────────────────────────────
// The plan record and the layer's mode live in plan-store, which the native
// build must not carry: a module-level createPersistedSignal is a side effect
// Rollup keeps, so even a static import used only in a dead branch would put
// the store, and what it pulls in, in the phone's bundle. As First Light's
// does above, the constant picks a function before the `import()` is written,
// so App holds the store only as a module it has loaded, on the web.
//
// What says whether the layer is open is plan-layer-host.ts, which App imports
// statically: it has no side effect, says no word and takes the store as a
// type only, so it costs the native bundle nothing. The constant picks the
// host as well, so only the web builds one; the native build gets a stand-in
// that is never open and has nothing answered.
const importPlanStore: () => Promise<PlanStoreModule> = IS_NATIVE_BUILD
  ? async () => Promise.reject(new Error('The plan is not in this build'))
  : async () => import('@/features/plan/plan-store')

const NO_PLAN: PlanLayerHost = {
  mode: () => null,
  answered: () => false,
  isOpen: () => false,
  open: () => undefined,
  close: () => undefined,
  ready: Promise.resolve(),
}

const createPlanHost: () => PlanLayerHost = IS_NATIVE_BUILD
  ? () => NO_PLAN
  : () => createPlanLayerHost(importPlanStore)

// ── The plan's answers on the account ───────────────────────
// plan-sync.ts reads the plan record, so it imports plan-store, which the
// native build must not carry (see above). The one gate in front of it,
// syncPlanForAccount (sync-for-account.ts, R85), asks whether there is a real
// account before it fetches the chunk, so a visitor with none loads nothing for
// a sync; the plan's screens call the same gate when a plan is done. The
// constant picks the function before anything is called, so the native build
// holds one that does nothing and drops the gate with the import() inside it.
// The gate never rejects: a failed sync costs that one sync, and the next
// sign-in or load tries again.
const syncPlan: () => Promise<void> = IS_NATIVE_BUILD
  ? async () => undefined
  : syncPlanForAccount

// ── What a finished Merc tour offers next ───────────────────
// The plan's next stop (plan-handoff.ts), which room-tour.ts loads with a tour
// through load-plan-handoff.ts (which says why the extra step). It reads the
// plan store, so the constant picks the importer before the import() is
// written, as importPlanStore's does: the native build, which has no Merc
// tours either, hands over nothing.
const importTourHandoff: (() => Promise<TourHandoff>) | null = IS_NATIVE_BUILD
  ? null
  : async () =>
      import('@/features/plan/load-plan-handoff').then((m) =>
        m.loadPlanHandoff(),
      )

/**
 * The plan, as a layer over the app: drawn while the host has a mode, and keyed
 * by it, so a layer opened in another mode is a new run. Not in the native
 * bundle, which has no plan: the constant picks a component that draws
 * nothing, so the layer's chunk stays out of the phone's bundle. A component of
 * its own, so AppShell's body does not carry the mount.
 */
const PlanLayerMount: Component<{ plan: PlanLayerHost }> = IS_NATIVE_BUILD
  ? () => null
  : (props) => (
      <Show when={props.plan.mode()} keyed>
        {(mode) => (
          <ErrorBoundary
            fallback={() => {
              // A dead chunk (offline, or a deploy swapped the hashed
              // assets) must not leave the layer open with nothing on
              // screen. Deferred a tick: this is a write, not render work.
              queueMicrotask(props.plan.close)
              return null
            }}
          >
            <Suspense fallback={null}>
              <PlanLayer mode={mode} onClose={props.plan.close} />
            </Suspense>
          </ErrorBoundary>
        )}
      </Show>
    )

/**
 * The takeover's mount: the lazy component, behind a boundary that costs a
 * visit its takeover and nothing else. A dead chunk (offline, or a deploy
 * swapped the hashed assets) has nothing on screen to clean up: the next visit
 * tries again. It says so once, and lets the tour offer go, since a takeover
 * that will never open is not a reason to hold it back; a chunk that is only
 * slow holds the offer for that visit, which spends nothing. The fallback takes
 * the error so Solid calls it once, and the write waits a tick, as the layer's
 * mount does: a fallback is render work. A component of its own, as the
 * layer's mount is.
 */
const OpeningTakeoverMount: Component<OpeningTakeoverProps> = IS_NATIVE_BUILD
  ? () => null
  : (props) => (
      <ErrorBoundary
        fallback={(error: unknown) => {
          console.warn('[takeover] The opening takeover was left out:', error)
          queueMicrotask(props.onDecided)
          return null
        }}
      >
        <Suspense fallback={null}>
          <OpeningTakeover {...props} />
        </Suspense>
      </ErrorBoundary>
    )

const AppShell: Component<AppProps> = (props) => {
  const { audioEngine, playbackRuntime, practiceEngine } = useEngines()
  const guitarCtx = useGuitar()

  // ── Local UI state ──────────────────────────────────────────
  const activeTab = (): ActiveTab => activeTabSignal()
  const focusMode = focusModeSignal
  useBeforeUnloadGuard(isLocalSaveNavigationLocked)

  // Store-backed (ui-store) so the tour engine can open the mobile sidebar
  // and expand the desktop-collapsed rail (sidebarCollapsed lives there too).
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen())
  const closeSidebar = () => setSidebarOpen(false)

  // Mobile drawer ergonomics: Escape dismisses it, and navigating to another
  // tab closes it (it otherwise stays open over the new page). Tab-change
  // close is skipped while a tour runs — the engine opens the sidebar itself,
  // sometimes across a tab switch (reveal steps with requiredTab).
  createEffect(
    on(
      activeTab,
      () => {
        if (!walkthroughActive()) closeSidebar()
      },
      { defer: true },
    ),
  )
  onMount(() => {
    const onSidebarKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sidebarOpen()) closeSidebar()
    }
    window.addEventListener('keydown', onSidebarKeydown)
    onCleanup(() => window.removeEventListener('keydown', onSidebarKeydown))
  })

  // The Karaoke panel unmounts on an internal tab change, but its app-lifetime
  // queue intentionally keeps running. Keep reload protection at this shell
  // level so queued File objects cannot be lost while another tab is visible.
  createEffect(() => {
    const sessionBusy = getAllUvrSessionsReactive().some(sessionLostOnLeave)
    const queueBusy =
      uvrUploadQueue.isRunning() ||
      uvrUploadQueue.items().some((item) => item.status === 'queued')
    if (!sessionBusy && !queueBusy) return

    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeUnload)
    onCleanup(() =>
      window.removeEventListener('beforeunload', warnBeforeUnload),
    )
  })

  // Sync audio engine instrument when switching tabs
  createEffect(() => {
    const tab = activeTab()
    const engine = audioEngine

    if (tab === TAB_GUITAR) {
      engine.setInstrument(guitarCtx.guitar.instrumentType())
    } else if (tab === TAB_PIANO) {
      engine.setInstrument('piano')
    }
  })

  const [showScaleBuilder, setShowScaleBuilder] = createSignal(false)
  const [savedVol, setSavedVol] = createSignal<number>(80)
  const [metronomeEnabled, setMetronomeEnabled] = createSignal(false)

  // ── Play mode ───────────────────────────────────────────────
  const [playMode, setPlayMode] = createSignal<PlaybackMode>(PLAYBACK_MODE_ONCE)
  const [repeatCycles, setRepeatCycles] = createSignal<number>(5)
  const [currentRepeat, setCurrentRepeat] = createSignal<number>(1)
  const [practiceSubMode, setPracticeSubMode] =
    createSignal<PracticeSubMode>('all')
  const [spacedRestMode, setSpacedRestMode] =
    createSignal<SpacedRestMode>('none')

  const [initialUvrSessionId, setInitialUvrSessionId] = createSignal<
    string | null
  >(null)
  const [initialUvrView, setInitialUvrView] = createSignal<UvrView | null>(null)
  const [activeUvrSessionId, setActiveUvrSessionId] = createSignal<
    string | null
  >(null)
  const [activeUvrView, setActiveUvrView] =
    createSignal<UvrView>('shazam-listen')

  // ── Exercises ────────────────────────────────────────────────
  const [selectedExercise, setSelectedExercise] =
    createSignal<ExerciseType | null>(null)
  const [autoStartExercise, setAutoStartExercise] = createSignal(false)
  const resetExerciseLaunchState = () => {
    setSelectedExercise(null)
    setPendingDrill(null)
    setAutoStartExercise(false)
    clearLaunchOverride()
    // A later unrelated run must not inherit a challenge attempt from the
    // exercise that just left the screen.
    clearChallengeAttempt()
  }
  // Exercises read their launch override at mount. If the same type is
  // already selected (it survives tab switches), the component would keep
  // its old config — force a fresh mount so the new launch takes effect.
  // The re-select must land AFTER the caller's writes flush: writes inside
  // an effect coalesce, so back-to-back writes never unmount anything.
  const mountExercise = (type: ExerciseType) => {
    exerciseEntered()
    if (untrack(selectedExercise) === type) {
      setSelectedExercise(null)
      queueMicrotask(() => setSelectedExercise(type))
    } else {
      setSelectedExercise(type)
    }
  }
  const clearExercise = () => {
    const guidedReturn = returnFromGuidedPractice()
    resetExerciseLaunchState()
    if (guidedReturn !== null) setActiveTab(TAB_VOICE_HISTORY)
  }
  // An open drill hides the list the Exercises tour walks, so a tour asks
  // before it closes the drill (src/lib/tour-screen.ts). It closes as the
  // sidebar's way out does: a guided launch ends, with no trip back to
  // Voice History, since the tour is about to show Exercises.
  onCleanup(
    // eslint-disable-next-line solid/reactivity -- tracked where the tour offer reads it
    provideTourDetour((tab) => {
      const open = selectedExercise()
      if (tab !== TAB_EXERCISES || open === null) return null
      return {
        name: exerciseTitle(open) ?? 'this exercise',
        close: () => {
          returnFromGuidedPractice()
          resetExerciseLaunchState()
        },
      }
    }),
  )
  const handleQuickStart = (type: ExerciseType, config?: ExerciseConfig) => {
    // A targeted drill carries a one-shot difficulty / target note; a normal
    // launch passes no config, which clears any stale override. The forced
    // remount matters here too: without it, a drill note armed by an earlier
    // routine launch stayed alive inside the still-mounted component, and a
    // later "standalone" open of the same drill silently reused it.
    setLaunchOverride(type, config)
    mountExercise(type)
    setAutoStartExercise(true)
  }

  // Apply a marketing deep-link slug (`/exercises/<slug>`, see slug-map.ts) to
  // a launch intent: open a tab, open a pre-configured exercise on its setup
  // screen (the user presses Start), or open an Ear Lab drill on a lesson's
  // set of its items (the Ear Lab page takes it, EarLabPage.tsx). Unknown
  // slugs warn and fall through to the default tab — never throw, so a
  // stale/mistyped link still loads a usable app.
  const applyExerciseSlug = (slug: string) => {
    // `Object.hasOwn` (not `EXERCISE_SLUGS[slug]` truthiness) so an unknown
    // slug that collides with a prototype key (e.g. `constructor`) still
    // resolves to "not found" rather than an inherited value.
    if (!Object.hasOwn(EXERCISE_SLUGS, slug)) {
      showNotification('Exercise not found', 'warning')
      return
    }
    const launch = EXERCISE_SLUGS[slug]
    if (launch.kind === 'tab') {
      setActiveTab(launch.tab)
      return
    }
    if (launch.kind === 'ear-drill') {
      startEarDrill(launch.drill, launch.items)
      return
    }
    // Resolve the target notes: explicit list wins, otherwise derive them from
    // the named seeded scale melody (its note names, in order).
    const authored =
      launch.notes && launch.notes.length > 0
        ? launch.notes
        : launch.scaleId !== undefined
          ? melodyStore
              .getMelody(launch.scaleId)
              ?.items.map((it) => `${it.note.name}${it.note.octave}`)
          : undefined
    // A link's notes are authored for nobody in particular; the singer's
    // range is set on this device, so fit them the same as a drill's. A
    // lesson's line for two voices is read in each voice's own octave
    // instead (`ownOctave`), as its page writes it.
    const notes = authored
      ? launch.ownOctave === true
        ? phraseInOwnOctave(authored, vocalRangePreset())
        : fitPhraseToRange(authored, vocalRangePreset())
      : undefined
    setActiveTab(TAB_EXERCISES)
    mountExercise(launch.exercise)
    setLaunchOverride(launch.exercise, slugLaunchConfig(launch, notes))
    // Intentionally do NOT auto-start. Starting acquires the mic, which
    // browsers only grant from a user gesture; a fresh deep-link load has none,
    // so an auto-start would stall on a blank count-in screen waiting for a
    // prompt that never fires. The pre-configured setup screen (target note
    // filled in) renders immediately and its Start button is that gesture.
    setAutoStartExercise(false)
  }

  // Auto-launch exercise drill from challenge "Practice" button.
  // Stash the drill's curated target notes as a one-shot launch override so
  // the exercise starts on the challenge's notes, then consume the pending
  // drill once so it doesn't re-fire and trap the user on that exercise.
  createEffect(() => {
    const drill = pendingDrill()
    if (drill && activeTab() === TAB_EXERCISES) {
      const armedGuidedPractice = currentGuidedPracticeLaunch()
      const guidedPractice =
        drill.guidedPractice ??
        (armedGuidedPractice?.exercise.exerciseId === drill.exercise
          ? armedGuidedPractice
          : undefined)
      if (
        drill.notes.length > 0 ||
        drill.difficulty !== undefined ||
        drill.pattern != null ||
        guidedPractice !== undefined
      ) {
        // Routine phrases and challenge notes are authored in a middle
        // register; fitted here — the one choke point every drill launch
        // passes — so a baritone is never handed G4 to start from.
        const notes = fitPhraseToRange(drill.notes, vocalRangePreset())
        setLaunchOverride(drill.exercise, {
          type: drill.exercise,
          targetNote: notes[0],
          targetNotes: notes.length > 0 ? notes : undefined,
          difficulty: drill.difficulty,
          pattern: drill.pattern,
          guidedPractice,
        })
      }
      mountExercise(drill.exercise)
      setPendingDrill(null)
      // Same reason the deep-link slug clears it: a drill lands on its setup
      // screen. setActiveTab only fires the tab-transition disarm on a real
      // change, so a Practice pressed from inside this tab would otherwise
      // remount over a flag armed by an earlier quick start and run at once.
      setAutoStartExercise(false)
    }
  })

  // ── Guide Selection dialog ──────────────────────────────────
  const [showSurvey, setShowSurvey] = createSignal(false)
  const [surveyChecked, setSurveyChecked] = createSignal(false)

  const [showShortcutHelp, setShowShortcutHelp] = createSignal(false)
  const toggleShortcutHelp = () => setShowShortcutHelp((v) => !v)

  const [showGuideSelection, setShowGuideSelection] = createSignal(false)
  // True when the guide picker was opened from the welcome overlay, so backing
  // out of the picker returns to welcome instead of dropping into the app.
  const [guideFromWelcome, setGuideFromWelcome] = createSignal(false)
  const openGuideSelection = () => {
    // Open the picker first so a tour surface is always up during the hand-off
    // (tourSurfaceOpen), then hide welcome WITHOUT marking it seen — closing
    // the picker can bring it back.
    setGuideFromWelcome(showWelcome())
    setShowGuideSelection(true)
    setShowWelcome(false)
  }
  const closeGuideSelection = () => {
    setShowGuideSelection(false)
    // Backed out of the picker → slide back to the welcome screen.
    if (guideFromWelcome()) {
      setGuideFromWelcome(false)
      setShowWelcome(true)
    }
  }

  // ── The opening ─────────────────────────────────────────────
  // Every cold load opens on a branded backdrop for a moment —
  // MercuryPitch's own curtain-up — and only then reveals what the
  // visitor is here for. It exists for two reasons at once:
  //  1. A first visit must never flash the app shell before First
  //     Light. The flow opens from an effect (post-render) and its
  //     chunk is lazy, so without a cover the whole app painted and
  //     then got covered a beat later.
  //  2. The reveal should feel composed rather than raced, so the
  //     backdrop holds a minimum even when the load is instant, and
  //     the art gets one breath on screen.
  // The two holds are deliberately different, because the two arrivals
  // are. A first arrival is the one moment this app gets to introduce
  // itself, so it runs the full reveal — the plate settles out of a
  // slow push-in, first light blooms along the horizon — and holds long
  // enough (FIRST_RUN) to be watched rather than glimpsed. Every visit
  // after that is someone who came to sing: the same curtain, no
  // ceremony, gone in RETURNING. A splash that charges the regular
  // 2 seconds is a splash people learn to resent.
  // The first-run decision is synchronous (`showWelcome` is a
  // localStorage read). Past the minimum hold, the backdrop leaves the
  // moment its successor is ready: for a first run that is First
  // Light's shell mounting (onReady below); for anyone else the app is
  // already beneath it. Automation (navigator.webdriver) skips the
  // whole thing so no spec or tour walker waits behind a cosmetic
  // hold.
  const OPENING_HOLD_FIRST_RUN_MS = 2000
  const OPENING_HOLD_RETURNING_MS = 750
  const OPENING_FADE_MS = 400
  // Never under the native build: its launch frame is the storyboard and
  // the splash theme, and its first run is the alley (S4 decision 10).
  const openingDue =
    !IS_NATIVE_BUILD &&
    navigator.webdriver !== true &&
    parseHash(window.location.hash).type !== 'voice-constellation'
  const firstRunBoot = openingDue && showWelcome()
  const [opening, setOpening] = createSignal<'up' | 'fading' | 'gone'>(
    openingDue ? 'up' : 'gone',
  )
  const [openingArtReady, setOpeningArtReady] = createSignal(false)
  const openedAtMs = Date.now()
  let openingHoldTimer: number | undefined
  let openingFadeTimer: number | undefined
  let openingFailsafe: number | undefined
  const dropOpening = () => {
    if (opening() !== 'up') return
    window.clearTimeout(openingHoldTimer)
    window.clearTimeout(openingFailsafe)
    setOpening('fading')
    openingFadeTimer = window.setTimeout(
      () => setOpening('gone'),
      OPENING_FADE_MS,
    )
  }
  /** Drop, but never before this arrival's minimum hold is honoured. */
  const dropOpeningAfterHold = () => {
    const hold = firstRunBoot
      ? OPENING_HOLD_FIRST_RUN_MS
      : OPENING_HOLD_RETURNING_MS
    const left = hold - (Date.now() - openedAtMs)
    if (left <= 0) {
      dropOpening()
    } else {
      window.clearTimeout(openingHoldTimer)
      // One-shot hold timer, untracked on purpose — not a computation.
      openingHoldTimer = window.setTimeout(dropOpening, left)
    }
  }
  if (openingDue && firstRunBoot) {
    // First Light is what comes up next: fetch it from here, in
    // parallel with app boot. The rejection (if any) surfaces through
    // the lazy component and its ErrorBoundary below; this copy of
    // the promise just must not spam the console as unhandled.
    void FirstLight.preload().catch(() => {})
  }
  // The timers arm at mount rather than during setup — both holds are
  // measured from openedAtMs, so the wall-clock deadline is the same
  // either way, and onMount is the untracked scope these one-shots
  // belong in.
  onMount(() => {
    if (!openingDue) return
    if (firstRunBoot) {
      // A hung chunk fetch must never strand the backdrop over a
      // usable app: worst case the old flicker comes back, once.
      openingFailsafe = window.setTimeout(dropOpening, 8000)
    } else {
      dropOpeningAfterHold()
    }
  })
  onCleanup(() => {
    window.clearTimeout(openingHoldTimer)
    window.clearTimeout(openingFadeTimer)
    window.clearTimeout(openingFailsafe)
  })
  // Dismissing the welcome while the backdrop is up (skip, or the e2e
  // bridge calling setShowWelcome(false) directly) must release it too.
  createEffect(() => {
    if (firstRunBoot && !showWelcome()) dropOpening()
  })
  const [voiceConstellationOpen, setVoiceConstellationOpen] = createSignal(
    parseHash(window.location.hash).type === 'voice-constellation',
  )

  useVoiceConstellationIsolation(voiceConstellationOpen)

  // What's New: the release page. Announced once per release line to a
  // visitor who was already here for the last one, and reachable from the
  // sidebar afterwards. `returningVisitor` is the test — a first-ever
  // arrival is mid-onboarding and has no "new" to be shown, and neither has
  // one a lesson's link sent here for the first time. Not under the native
  // build, which has no What's New (use-whats-new.ts).
  const whatsNew = createWhatsNewController({ native: IS_NATIVE_BUILD })
  // One takeover per visit: announcing to a returning visitor is the
  // takeover's now (OpeningTakeoverMount, below), which picks between First
  // Light, the plan and What's New. What stays here is the other half of what
  // announceIfNew did on every boot: a visitor who is not returning is caught
  // up on the release line, so their first announcement is the next real
  // release. Asking is safe for them, since the page is never shown to one.
  onMount(() => {
    if (!returningVisitor()) whatsNew.announceIfNew(false)
  })
  // What this visit came for, read now and not when the takeover asks: the
  // router rewrites the address in its first dispatch (it erases a Stripe
  // return's one-shot hash), and a three-second wait for the account's settings
  // ends long after. A link, a return from checkout and #/plan asked for that
  // place. So did a lesson's practice link (?lesson=NN), whoever follows it:
  // the marker is read here with the parser stepAsideForLesson uses, and not
  // from lessonArrival(), which is set only when the link spent a first run's
  // welcome, so a returning visitor would be handed the plan layer over the
  // lesson's room. And so did a restored #/whats-new, a full-screen page the
  // visitor came back to. That one is named here and not on the announcement's
  // list, because the list also decides whether the release is marked as told
  // (use-whats-new.ts). So did a device's first visit to a room's own document,
  // where First Light stays shut: a search that landed on /ear-lab (ui-store).
  // And the Ear Quiz's result, on every visit: its button names the one drill
  // it opens, and somebody who plays the quiz twice taps it twice.
  const arrivalRoute = parseHash(window.location.hash)
  const arrivalLesson = lessonFromSearch(window.location.search)
  const arrivalEarQuizDoor = isEarQuizDoor(window.location.pathname)
  const takeoverSuppressed =
    routeSuppressesAnnouncement(arrivalRoute) ||
    arrivalRoute.type === 'whats-new' ||
    arrivalLesson !== null ||
    arrivalEarQuizDoor ||
    firstVisitThroughRoom()
  // Whether First Light opens on this visit, read at the same moment and for
  // the same reason: it is spent when somebody finishes or skips it, maybe
  // before the takeover's chunk lands, and a first run read as returning by
  // then would get the plan or What's New over it. A storage read at load.
  const takeoverWelcomeDue = showWelcome()
  // Has the takeover chosen, and opened what it chose? The tour offer waits for
  // it (below). The offer writes its once-per-tab key before its toast shows,
  // and a pause that rises afterwards takes the toast down and keeps the key,
  // so an offer made while the takeover was still choosing is spent unseen.
  // The native build has no takeover, so it starts decided.
  const [takeoverDecided, setTakeoverDecided] = createSignal(IS_NATIVE_BUILD)

  const closeVoiceConstellation = () => {
    const exit = leaveVoiceConstellation(activeTab())
    // Browser Back owns the in-app path and its hashchange closes the surface.
    // A direct deep link uses replaceState, so it needs the local close now.
    if (exit !== 'history') setVoiceConstellationOpen(false)
  }

  // ── First Light onboarding ──────────────────────────────────
  // Opens whenever it is due, and waits while the constellation owns the
  // screen. A lesson's practise link (?lesson=NN) has already stepped it
  // aside by now: index.tsx does that before the render.
  const firstLight = useFirstLight(voiceConstellationOpen)
  // First Light's Map and the plan's Start here start a tab's tour through
  // the room tour door (src/lib/room-tour-door.ts), and the Map asks it
  // whether a room has one; this is what opens it.
  provideRoomTourDoor(startRoomTour, hasRoomTour)

  // ── The plan layer ──────────────────────────────────────────
  // Opened by its route, by Guide's first row and, on the web, by Home's card
  // and the existing user's takeover; see plan-layer-host.ts, which says when
  // an opener may open at boot.
  const plan = createPlanHost()
  provideTourHandoff(importTourHandoff)

  const startGuideTour = (sectionIds: string[]) => {
    // Start before closing the dialog so a tour surface stays open across the
    // hand-off (the deferred survey checks for one — see tourSurfaceOpen).
    startWalkthrough(sectionIds)
    setShowGuideSelection(false)
    // Committed to the tour → retire the welcome for good.
    if (guideFromWelcome()) {
      setGuideFromWelcome(false)
      dismissWelcome()
    }
  }

  // Guide's first row. Committed to the plan, like a tour: the welcome is
  // retired for good. The Guide closes BEFORE the address goes in: closed
  // after, the address sync would rewrite #/plan to the tab's own before the
  // hashchange had read it, and the plan would never open.
  const openPlanFromGuide = () => {
    if (guideFromWelcome()) {
      setGuideFromWelcome(false)
      dismissWelcome()
    }
    setShowGuideSelection(false)
    navigateTo({ type: 'plan' })
  }

  // ── Swipe to Change Tabs ──────────────────────────────────
  let touchStartX = 0
  let touchStartY = 0

  const handleTouchStart = (e: TouchEvent) => {
    // Opt-in gesture (off by default) — the bottom tab bar is the primary
    // way to switch views on a phone; accidental swipes were changing tabs.
    touchStartX = 0
    if (!swipeNavEnabled() || activeTab() === TAB_STUDIO_NIGHT) return
    const target = e.target as HTMLElement
    // Allow swiping on canvas now, but still ignore buttons, inputs, and modals
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'SELECT' ||
      target.tagName === 'BUTTON' ||
      target.closest('button, input, select, .fn-modal-content, .library-modal')
    ) {
      return
    }
    touchStartX = e.touches[0].clientX
    touchStartY = e.touches[0].clientY
  }

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX === 0) return
    const touchEndX = e.changedTouches[0].clientX
    const touchEndY = e.changedTouches[0].clientY

    const deltaX = touchStartX - touchEndX
    const deltaY = touchStartY - touchEndY

    // Require swiping across at least 35% of the screen width to prevent accidental tab changes
    const swipeThreshold = window.innerWidth * 0.35

    if (Math.abs(deltaX) > swipeThreshold && Math.abs(deltaY) < 80) {
      // Swipe order follows the same canonical order the tab bar renders,
      // filtered by scope/UI mode, so the gesture and the visible tabs can
      // never drift out of sync.
      const order = visibleTabOrder(practiceScope(), uiMode())
      const currentIdx = order.indexOf(activeTab())
      if (currentIdx !== -1) {
        if (deltaX > 0 && currentIdx < order.length - 1) {
          void handleTabChange(order[currentIdx + 1])
        } else if (deltaX < 0 && currentIdx > 0) {
          void handleTabChange(order[currentIdx - 1])
        }
      }
    }

    touchStartX = 0
    touchStartY = 0
  }

  // ── Share handlers ─────────────────────────────────────────
  const handleShareMelody = (payload: string) => {
    const decoded = decodeSharePayload(payload)
    if (!decoded || decoded.t !== 'melody') return
    const data = decoded.d as unknown as Record<string, unknown>
    const name = typeof data.n === 'string' ? data.n : 'Shared Melody'
    const bpmVal = typeof data.b === 'number' ? data.b : 120
    const keyVal = typeof data.k === 'string' ? data.k : undefined
    const scaleVal = typeof data.s === 'string' ? data.s : undefined
    const items = Array.isArray(data.i)
      ? generateMelodyItemsFromCompact(
          data.i as Parameters<typeof generateMelodyItemsFromCompact>[0],
        )
      : []
    if (items.length === 0) {
      showNotification('Shared melody is empty or invalid', 'warning')
      return
    }
    handleTabChange(TAB_COMPOSE, (accepted) => {
      if (!accepted) return
      // Land the shared notes in a melody actually CALLED that — setMelody
      // would have kept whatever name was open, so the toast and the header
      // disagreed about what had just been loaded.
      melodyStore.loadImportedMelody(items, name, { bpm: bpmVal })
      // Drum-kit share links restore the drum preset (legacy links carry no
      // dk field and default to melody).
      melodyStore.setMelodyKind(data.dk === 1 ? 'drums' : 'melody')
      if (bpmVal > 0) setBpm(bpmVal)
      if (keyVal != null && keyVal !== '') setKeyName(keyVal)
      if (scaleVal != null && scaleVal !== '') setScaleType(scaleVal)
      showNotification(`Loaded shared melody: ${name}`, 'info')
    })
  }

  const handleShareExercise = (payload: string) => {
    const decoded = decodeSharePayload(payload)
    if (!decoded || decoded.t !== 'exercise') return
    const data = decoded.d as unknown as Record<string, unknown>
    if (typeof data.e !== 'string') {
      showNotification('Shared exercise is invalid', 'warning')
      return
    }
    handleTabChange(TAB_EXERCISES, (accepted) => {
      if (!accepted) return
      exerciseEntered()
      setSelectedExercise(data.e as ExerciseType)
      setAutoStartExercise(true)
      showNotification(`Loaded shared exercise: ${decoded.n ?? data.e}`, 'info')
    })
  }

  const handleShareRoutine = (payload: string) => {
    const decoded = decodeSharePayload(payload)
    if (!decoded || decoded.t !== 'routine') return
    const data = decoded.d as unknown as Record<string, unknown>
    const id = typeof data.id === 'string' ? data.id : ''
    const name = typeof data.n === 'string' ? data.n : 'Shared Routine'
    const description = typeof data.desc === 'string' ? data.desc : ''
    const segs = Array.isArray(data.seg) ? data.seg : []
    if (segs.length === 0) {
      showNotification('Shared routine has no segments', 'warning')
      return
    }
    const routine: RoutineTemplate = {
      id,
      name,
      description,
      segments: segs.map((s: unknown) => {
        const seg = s as Record<string, unknown>
        return {
          type: (typeof seg.k === 'string'
            ? seg.k
            : 'exercise') as RoutineTemplate['segments'][0]['type'],
          durationSec: typeof seg.d === 'number' ? seg.d : 60,
          config: (typeof seg.c === 'object' && seg.c !== null
            ? seg.c
            : {}) as RoutineTemplate['segments'][0]['config'],
        }
      }),
    }
    handleTabChange(TAB_EXERCISES, (accepted) => {
      if (!accepted) return
      const hadProgress = loadSharedRoutine(routine)
      setAutoStartExercise(true)
      if (hadProgress) {
        showNotification(
          `Loaded shared routine. Your previous progress was replaced.`,
          'warning',
        )
      } else {
        showNotification(`Loaded shared routine: ${decoded.n ?? name}`, 'info')
      }
    })
  }

  const handleShareFallback = (_shareType: string, _shareId: string) => {
    showNotification(
      'This shared link may have expired or was created in an older version.',
      'warning',
    )
  }

  const handleShareShort = (shortId: string) => {
    void (async () => {
      const raw = await fetchShortPayload(shortId)
      if (raw == null || raw === '') {
        showNotification(
          'This shared link has expired or is invalid.',
          'warning',
        )
        return
      }
      const decoded = decodeSharePayload(raw)
      if (!decoded) {
        showNotification(
          'Shared content is corrupted or in an older format.',
          'warning',
        )
        return
      }
      if (decoded.t === 'melody') {
        handleShareMelody(raw)
      } else if (decoded.t === 'exercise') {
        handleShareExercise(raw)
      } else if (decoded.t === 'routine') {
        handleShareRoutine(raw)
      }
    })()
  }

  const handleCopyShareLink = () => {
    const items = melodyStore.items()
    if (items.length === 0) {
      showNotification('No melody to share', 'warning')
      return
    }
    const encoded = encodeMelodyForShare(
      items,
      bpm(),
      keyNameSignal(),
      scaleTypeSignal(),
      melodyTotalBeats(items),
      melodyStore.currentMelody()?.name,
      melodyStore.getCurrentKind(),
    )
    void copyShareUrl(encoded).then((ok) => {
      if (ok) showNotification('Share link copied!', 'info')
      else showNotification('Failed to copy link', 'error')
    })
  }

  // ── Hash routing ────────────────────────────────────────────
  // Return from Stripe checkout: the router already navigated to Settings
  // (Account is its default sub-tab); confirm and watch the balance. The
  // credit grant arrives via webhook, which can trail the redirect — poll
  // until the stashed expected balance shows up, and SAY SO if it doesn't
  // (a silent webhook failure once left buyers with a success toast over an
  // unchanged balance).
  const handleBillingReturn = (
    outcome: 'success' | 'cancel',
    kind: 'credits' | 'donation' = 'credits',
  ): void => {
    if (kind === 'donation') {
      // Donations buy no credits, so there is nothing to poll for and no
      // credits_purchase ads conversion to fire (a custom amount has no
      // client-known value anyway). The supporter entitlement lands via the
      // same webhook; refreshing the balance re-fetches /billing/me with it.
      if (outcome === 'success') {
        showNotification(
          'Thank you for supporting Mercury Pitch. Your supporter perks are being applied.',
          'success',
          { channel: 'billing-return' },
        )
        refreshBalance()
        window.setTimeout(refreshBalance, 3000)
      } else {
        showNotification('Donation cancelled.', 'info')
      }
      return
    }
    if (outcome === 'success') {
      showNotification(
        'Payment received. Credits are being added to your account.',
        'success',
        { channel: 'billing-return' },
      )
      // Fire the Google Ads credits_purchase conversion (with the stashed EUR
      // value). Dedup-safe: only fires once per checkout.
      flushPendingPurchase()
      const expectedMin = takeExpectedCredits()
      if (expectedMin != null) {
        void waitForCreditGrant(expectedMin).then((arrived) => {
          if (arrived) {
            showNotification('Credits added. You are all set.', 'success', {
              channel: 'billing-return',
            })
          } else {
            showNotification(
              'Your payment went through, but the credits are taking longer than usual. They are added automatically. If they have not appeared within a few hours, open Account and use Contact us.',
              'warning',
              { channel: 'billing-return', durationMs: 15000 },
            )
          }
        })
      } else {
        // No stash (storage blocked / checkout started elsewhere) — fall back
        // to blind refreshes; we cannot tell what balance to expect.
        refreshBalance()
        window.setTimeout(refreshBalance, 3000)
        window.setTimeout(refreshBalance, 10000)
      }
    } else {
      showNotification('Checkout cancelled.', 'info')
    }
  }

  let requestVoiceHistoryLeave: VoiceHistoryLeaveRequester | null = null
  let pendingVoiceHistoryTab: ActiveTab | null = null
  const [voiceHistoryDraftTitle, setVoiceHistoryDraftTitle] = createSignal('')

  const requestActiveTabChange = (
    newTab: ActiveTab,
    onResolved: (accepted: boolean) => void,
  ): void => {
    if (
      vetoNavigationDuringLocalSave({
        // A voice take says nothing of its own, so it gets the wait it has
        // always had. A surface that says why it holds (Studio's project,
        // which a failed save holds until it is saved, copied or discarded)
        // is quoted instead.
        onBlocked: () => {
          const reason = localSaveNavigationReason()
          if (reason === null)
            showNotification(APP_NOTICES.takeSaving, 'info', {
              channel: 'voice-take-save',
            })
          else showNotification(reason, 'info', { channel: 'local-save-held' })
        },
        onResolved,
      })
    ) {
      return
    }
    if (newTab === activeTab()) {
      onResolved(true)
      return
    }
    if (
      activeTab() === TAB_VOICE_HISTORY &&
      requestVoiceHistoryLeave !== null
    ) {
      if (pendingVoiceHistoryTab !== null) {
        onResolved(false)
        return
      }
      pendingVoiceHistoryTab = newTab
      requestVoiceHistoryLeave((closed) => {
        const destinationMatches = pendingVoiceHistoryTab === newTab
        pendingVoiceHistoryTab = null
        onResolved(closed && destinationMatches)
      })
      return
    }
    onResolved(true)
  }
  // A tour that will leave this tab asks as a tab change does: a take still
  // saving holds it, and Voice History asks before its capture goes.
  onCleanup(
    provideTourLeave((tabs, done) => {
      const here = untrack(activeTab)
      const away = tabs.find((tab) => tab !== here)
      if (away === undefined) done(true)
      else requestActiveTabChange(away, done)
    }),
  )

  const [roomDoorFor, setRoomDoorFor] = createSignal<RoomInstrument | null>(
    null,
  )

  const instrumentOfTab = (tab: ActiveTab): RoomInstrument | null => {
    if (tab === TAB_PIANO) return 'piano'
    if (tab === TAB_GUITAR) return 'guitar'
    return null
  }

  const openNight = (instrument: RoomInstrument): void =>
    leaveFor(instrument === 'piano' ? PIANO_NIGHT_PATH : GUITAR_NIGHT_PATH)

  /**
   * Piano and Guitar each open two rooms, so the tab asks once which one.
   *
   * Answered here rather than in the tab bar because there are several ways
   * to reach a tab — the top nav, the keyboard's next/prev, a call from
   * another surface — and the question belongs to the destination, not to
   * whichever control happened to ask for it. Hash routing goes through
   * requestActiveTabChange directly and is deliberately NOT intercepted: a
   * deep link to #/piano is already a statement about where to land.
   *
   * Only ever called once requestActiveTabChange has ACCEPTED the move. The
   * guard it runs is not about tabs: it blocks navigation while a take is
   * still saving to this device, and lets Voice History ask before it is
   * left. Taking over ahead of it would have skipped both — and the Night
   * answer is a full page navigation, so a take mid-save would have been
   * abandoned rather than merely interrupted.
   *
   * Returns true when it has taken over the navigation.
   */
  function roomDoorIntercepts(
    newTab: ActiveTab,
    onResolved?: (accepted: boolean) => void,
  ): boolean {
    // A native build ships no Night rooms: its Piano and Guitar are these
    // tabs, opened in place (MoreSheet.tsx), so nothing here may leave the
    // app for a page it does not carry.
    if (IS_NATIVE_BUILD) return false
    const instrument = instrumentOfTab(newTab)
    if (instrument === null) return false
    // A phone has one answer — the Night room IS the mobile experience and the
    // workspace is a desktop surface — so it never asks. BottomTabBar routes
    // there directly; this covers every other way a narrow viewport gets here.
    if (isNarrow()) {
      openNight(instrument)
      onResolved?.(false)
      return true
    }
    const choice = roomChoice(instrument)
    if (choice === 'night') {
      openNight(instrument)
      onResolved?.(false)
      return true
    }
    if (choice === 'ask') {
      setRoomDoorFor(instrument)
      onResolved?.(false)
      return true
    }
    return false
  }

  function handleTabChange(
    newTab: ActiveTab,
    onResolved?: (accepted: boolean) => void,
  ): void {
    requestActiveTabChange(newTab, (accepted) => {
      if (accepted) {
        // Inside the callback, not before it: the current surface has to
        // release us first. See roomDoorIntercepts.
        if (roomDoorIntercepts(newTab, onResolved)) return
        setActiveTab(newTab)
      } else {
        const route = parseHash(window.location.hash)
        if (route.type === 'share-load' || route.type === 'share-short') {
          replaceHash({ type: 'tab', tab: activeTab() })
        }
      }
      onResolved?.(accepted)
    })
  }

  useHashRouter({
    setActiveTab,
    requestActiveTabChange,
    setInitialUvrView,
    setInitialUvrSessionId,
    setActiveUvrSessionId,
    openLearningWalkthrough,
    openWalkthroughChapter,
    startWalkthrough,
    setShowGuideSelection,
    setJamRoomToJoin,
    dismissWelcome,
    handleShareMelody,
    handleShareExercise,
    handleShareRoutine,
    handleShareFallback,
    handleShareShort,
    handleBillingReturn,
    openSettingsSection,
    openLoginRoute: (returnTo) => {
      void import('@/features/routing/login-route').then((m) =>
        m.handleLoginRoute(returnTo),
      )
    },
    settingsSection,
    openAdminContent: requestAdminContentSection,
    closeAdminContent: requestCloseAdminContentStudio,
    showAdminContentStudio,
    adminContentSection,
    openResetPassword: (token) => setResetPasswordView({ token }),
    showResetPassword: () => resetPasswordView() != null,
    closeResetPassword: () => setResetPasswordView(null),
    openOnboardingMap: firstLight.openMap,
    openPlan: plan.open,
    closePlan: plan.close,
    planOpen: plan.isOpen,
    setVoiceConstellationOpen,
    voiceConstellationOpen,
    setWhatsNewOpen: whatsNew.setOpen,
    whatsNewOpen: whatsNew.open,
    activeTab,
    activeUvrView,
    activeUvrSessionId,
    showSelection,
    walkthroughModalOpen,
    showGuideSelection,
    selectedWalkthrough,
  })

  // Imperative bridge to the piano-roll editor, set once it mounts. Used to
  // commit recorded takes through the editor's undo history so a take is a
  // single undo step.
  const [editorApi, setEditorApi] = createSignal<PianoRollEditorApi | null>(
    null,
  )
  const applyTake = (merged: MelodyItem[]): void => {
    const api = editorApi()
    if (api !== null) api.applyMelody(merged)
    else melodyStore.setMelody(merged)
  }

  // ── Recording controller ────────────────────────────────────
  const recording = useRecordingController({
    audioEngine,
    playbackRuntime,
    practiceEngine,
    applyTake,
  })

  // ── Playback controller ─────────────────────────────────────
  const totalBeatsAccessor = createMemo(() =>
    melodyTotalBeats(melodyStore.items()),
  )

  const [_shouldAutoStartPlayback, setShouldAutoStartPlayback] =
    createSignal(false)

  // Practice controller will be wired after we have play state from playback controller.
  // Forward declarations via lazy holders (controllers are constructed in order):

  const playbackController = usePlaybackController({
    audioEngine,
    playbackRuntime,
    practiceEngine,
    playMode,
    setPlayMode,
    practiceSubMode,
    setPitchHistory: ((v: unknown) =>
      practice.setPitchHistory(v as never)) as never,
    setNoteResults: ((v: unknown) =>
      practice.setNoteResults(v as never)) as never,
    setPracticeResult: ((v: unknown) =>
      practice.setPracticeResult(v as never)) as never,
    setLiveScore: ((v: unknown) => practice.setLiveScore(v as never)) as never,
    closeSidebar,
    filterMelodyForPractice: (melody, subMode) =>
      playMode() === PLAYBACK_MODE_ONCE
        ? applySpacedRests(melody, spacedRestMode())
        : filterMelodyForPractice(melody, subMode),
    buildSessionPlaybackMelody,
    buildScaleMelody,
    isRecording: recording.isRecording,
    finalizeRecording: recording.finalizeRecording,
    totalBeats: totalBeatsAccessor,
    endPracticeSession,
    setShouldAutoStartPlayback,
    // While Merc sings through the tab (sing-demo-host.ts), the transport
    // plays his melody, not the library's, and his run is nobody's to keep.
    melodyOverride: () => singDemo()?.melody ?? null,
    keepsRun: () => singDemo() === null,
  })

  const {
    isPlaying,
    isPaused,
    currentBeat,
    currentNoteIndex,
    activeNoteIndices,
    activePlaybackItems,
    totalBeats,
    handlePlay,
    handlePause,
    handleResume,
    handleStop,
    resetPlaybackState,
    editorPlaybackState,
    editorIsPlaying,
    editorIsPaused,
    handleEditorPlay,
    handleEditorPause,
    handleEditorResume,
    handleEditorStop,
  } = playbackController

  // ── Practice controller (animation loop, callbacks) ─────────
  const practice = usePracticeController({
    audioEngine,
    playbackRuntime,
    practiceEngine,
    recording,
    isPlaying,
    isPaused,
    editorIsPlaying,
    singingOnScreen: () => activeTab() === TAB_SINGING,
  })

  const {
    pitchHistory,
    setPitchHistory,
    currentPitch,
    noteResults,
    setNoteResults,
    practiceResult,
    setPracticeResult,
    liveScore,
    setLiveScore,
    frequencyData,
    waveformData,
    targetPitch,
    setTargetPitch,
    countInBeat,
    isCountingIn,
  } = practice

  // Zen is an immersive overlay with its own seconds-based loop. Stop the
  // song transport before it mounts so the underlying Singing canvas and
  // legacy exercise controllers cannot keep playing or polling behind it.
  createEffect(
    on(singingZenLaunch, (launch) => {
      if (launch !== null) void resetPlaybackState()
    }),
  )

  // The challenge stage is the same kind of overlay — quiet the transport
  // before its one-take run starts.
  createEffect(
    on(challengeStageLaunch, (launch) => {
      if (launch !== null) void resetPlaybackState()
    }),
  )

  // ── Compose live recording preview (Phase 2) ───────────────
  // Notes captured so far this take, plus the currently-held note growing with
  // the playhead. Kept out of melodyStore until the take is finalized.
  const liveRecordingMelody = createMemo<MelodyItem[]>(() => {
    if (!recording.isRecording()) return []
    const items = [...recording.recordedMelody()]
    const prov = recording.provisionalNote()
    if (prov != null) {
      const dur = Math.max(0.05, currentBeat() - prov.startBeat)
      const info = midiToNote(prov.midi)
      items.push({
        id: -1,
        note: {
          midi: prov.midi,
          name: info.name,
          octave: info.octave,
          freq: midiToFreq(prov.midi),
        },
        duration: dur,
        startBeat: prov.startBeat,
      })
    }
    return items
  })

  // ── Take review (Phase 3) ──────────────────────────────────
  // After a take stops, re-segment its retained contour at the chosen cleanup
  // amount (gentle: as-sung -> strong: key-snapped + quantized). This drives
  // both the on-roll preview and what Keep commits.
  const [reviewAmount, setReviewAmount] = createSignal(0.5)
  // Hand-adjustable timing on top of the automatic round-trip compensation
  // (applied at capture in useRecordingController): a measured offset can
  // still be a few frames off, and a singer may simply have come in late.
  // Reset per take — the last take's correction says nothing about this one.
  const [reviewNudgeMs, setReviewNudgeMs] = createSignal(0)
  createEffect(
    on(
      () => recording.pendingTake(),
      (take) => {
        if (take !== null) setReviewNudgeMs(0)
      },
    ),
  )
  const reviewMelody = createMemo<MelodyItem[]>(() => {
    const take = recording.pendingTake()
    if (take === null) return []
    return segmentContourToMelody(
      shiftTakeFrames(take.frames, reviewNudgeMs(), bpm()),
      {
        bpm: bpm(),
        key: keyNameSignal(),
        scaleType: scaleTypeSignal(),
        cleanupAmount: reviewAmount(),
      },
    )
  })

  // The piano roll's preview channel shows the live take while recording, then
  // the re-segmented candidate while reviewing.
  const previewMelody = createMemo<MelodyItem[]>(() =>
    recording.isRecording() ? liveRecordingMelody() : reviewMelody(),
  )

  const commitTake = (): void => {
    recording.commitTake(reviewMelody())
  }

  // During recording the grid grows to follow the playhead so the take is not
  // capped at the default arrangement length (the old 16-beat stop); during
  // review it stays large enough to show the whole take.
  /** Name of the melody currently open, for every surface that identifies it
   *  (singing status bar, the score header, the compose header). */
  const currentMelodyName = (): string | null =>
    melodyStore.currentMelody()?.name ?? null

  const composeTotalBeats = createMemo(() => {
    const base = totalBeats()
    const BEATS_PER_BAR = 4
    if (recording.isRecording()) {
      const grown =
        (Math.floor((currentBeat() + 8) / BEATS_PER_BAR) + 1) * BEATS_PER_BAR
      return Math.max(base, 16, grown)
    }
    const take = recording.pendingTake()
    if (take !== null) {
      const end = Math.ceil((take.endBeat + 4) / BEATS_PER_BAR) * BEATS_PER_BAR
      return Math.max(base, 16, end)
    }
    return base
  })

  // Track playNote IDs by melody index so noteEnd can stop individual notes
  const activeNoteIds = new Map<number, number>()

  // Chord member target frequencies (polyphonic playback). Excludes the
  // primary note (first in activeNoteIndices) which is covered by targetPitch.
  const targetPitches = createMemo(() => {
    const active = activeNoteIndices()
    const items = activePlaybackItems()
    const freqs: number[] = []
    let first = true
    for (const idx of active) {
      if (first) {
        first = false
        continue
      }
      const item = items[idx]
      if (item != null && item.isRest !== true && item.note.freq > 0) {
        freqs.push(item.note.freq)
      }
    }
    return freqs
  })

  // ── Session sequencer ───────────────────────────────────────
  // Wire the sequencer to the SAME playback display setters the
  // playback controller owns. Previously these were noops, which meant
  // every per-item advance inside useSessionSequencer (next melody,
  // rest, scale) silently failed to update the practice canvas — so
  // canvas froze on whatever melody was loaded at Play time, and rest
  // items never produced a visible "rest" state. The controller now
  // exports `setPlaybackDisplayMelody` / `setPlaybackDisplayBeats` so
  // both modules mutate one shared signal pair.
  const sessionSequencer = useSessionSequencer({
    playbackRuntime,
    practiceEngine,
    noteResults,
    setPitchHistory: setPitchHistory as never,
    setNoteResults,
    setLiveScore,
    setPlaybackDisplayMelody: playbackController.setPlaybackDisplayMelody,
    setPlaybackDisplayBeats: playbackController.setPlaybackDisplayBeats,

    handleStop,
    handlePlay,
    setPlayMode,
    closeSidebar,
    currentRepeat,
    setCurrentRepeat,
    repeatCycles,
    buildScaleMelody,
    setCurrentBeat: ((_v: number) => {}) as never,
    setCurrentNoteIndex: ((_v: number) => {}) as never,
    // Repeat's next round plays what the first did: Merc's melody, while he sings.
    roundMelody: () => singDemo()?.melody ?? melodyStore.items(),
    // Session playback replaces the imported-song context. The karaoke
    // backing rides the shared runtime (useSingingBacking), so a loaded MIDI
    // song would otherwise keep sounding underneath every session item; the
    // A-B loop likewise belongs to the replaced song. (Deliberately a lazy
    // closure: singingSong/singingBacking/handleClearLoop are declared later
    // in this component and are initialised by the time playback can start.)
    onSessionPlaybackStart: () => {
      setSingingSong(null)
      singingBacking.setBacking([])
      handleClearLoop()
    },
  })

  const {
    sessionSummary,
    setSessionSummary,
    handleSessionItemComplete,
    handleRepeatModeComplete,
    handleSessionSkip,
    handleSessionEnd,
    handleTransportStop,
    loadAndPlayMelodyForSession,
    playSessionSequence,
    playNextInSessionSequence,
    sessionMelodyIds,
    sessionCurrentMelodyIndex,
  } = sessionSequencer

  // Each result while its card is up, for what draws, closes or waits on it.
  const resultCard = shownOnCard(practiceResult)
  const summaryCard = shownOnCard(sessionSummary)

  // ── Auto-select melody for vocal range ──────────────────────
  // If the user is on the default session, auto-select the major scale
  // corresponding to their chosen vocal range preset (Soprano, Tenor, etc.)
  createEffect(
    on(
      [vocalRangePreset, userSession],
      ([preset, sessionState]) => {
        // Melody ids on both lines below, deliberately. `selectedMelodyIds`
        // is matched against `item.melodyId` when the sidebar decides which
        // pill is lit, and the loader looks its argument up in the melody
        // library — neither takes a session-item id. See pickVocalRangeMelody.
        const melodyId = pickVocalRangeMelody(
          sessionState as PlaybackSession | null | undefined,
          preset,
          (id) => melodyStore.getMelody(id) !== undefined,
          melodyStore.currentMelody()?.id ?? null,
        )

        if (melodyId !== null) {
          // Load it into the piano roll without starting playback
          loadAndPlayMelodyForSession(melodyId)
          // Light its pill in the sidebar
          setSelectedMelodyIds([melodyId])
        }
      },
      { defer: false },
    ),
  )

  // ── Editor controller ──────────────────────────────────────
  // applyImportedMelody backs the piano roll's own Import MIDI button. The
  // other handlers (handleShare, handleExportMIDI, handleImportMIDI) are
  // exposed for future toolbar integration and are unused at the App level.
  const editorController = useEditorController({ audioEngine })

  // ── Falling Notes controller ─────────────────────────────────
  const fallingNotes = useFallingNotesController(audioEngine)
  const pianoPerformance = createLegacyPianoPerformanceAdapter(fallingNotes, {
    title: pianoSongName,
  })

  // ── Header practice-context pill ─────────────────────────────
  // On the practice tabs the header sub-title becomes a contextual pill that
  // reads each tab's OWN loaded song. Singing also shows the guide character
  // (avatar + name); character playback is singing-only, so Piano/Guitar show
  // an instrument glyph and no character. Returns null elsewhere (plain title).
  const headerPracticeContext = (): {
    tab: typeof TAB_SINGING | typeof TAB_PIANO | typeof TAB_GUITAR
    name: string
    character?: string
    avatar?: string
  } | null => {
    const tab = activeTab()
    if (tab === TAB_SINGING) {
      const m = melodyStore.currentMelody()
      if (m == null) return null
      return {
        tab: TAB_SINGING,
        name: m.name ?? 'Untitled',
        character: CHARACTER_INFO[selectedCharacter()].displayName,
        avatar: `characters/${selectedCharacter()}_idle.svg`,
      }
    }
    if (tab === TAB_PIANO) {
      // selectedSongName covers built-in melodies AND imported MIDI (currentSong
      // is set only for imported songs, so it would miss the built-ins).
      const name = pianoSongName()
      return name === '' ? null : { tab: TAB_PIANO, name }
    }
    if (tab === TAB_GUITAR) {
      const name = guitarCtx.guitar.selectedSongName()
      return name === '' ? null : { tab: TAB_GUITAR, name }
    }
    return null
  }

  // Guitar-tab state (controller, drum machine, fretboard signals, 9 mode
  // states, handleFretNotePlayed, mode-lifecycle effect) lives in
  // GuitarContext now — consumed via guitarCtx above.

  const pianoIsPlaying = createMemo(() => {
    const phase = pianoPerformance.transport.phase()
    return phase === 'playing' || phase === 'count-in'
  })
  const pianoIsPaused = createMemo(
    () => pianoPerformance.transport.phase() === 'paused',
  )

  // ── Keyboard shortcuts & piano roll events ─────────────────
  let guitarDrumActivationGeneration = 0
  // Voice control wires up after the A-B loop state below exists (its
  // command set needs the loop handlers); the V shortcut forwards through
  // this indirection instead of reordering the setup.
  let voiceControlToggle: () => void = () => {}
  const transportShortcutHandlers: KeyboardShortcutHandlers = {
    isPlaying,
    isPaused,
    play: handlePlay,
    pause: handlePause,
    resume: handleResume,
    // A Stop in a session's last rest finishes it, and shows its summary
    // (handleTransportStop).
    stop: handleTransportStop,
    seekToStart: () => {
      playbackRuntime.seekTo(0)
    },
    playMode,
    setPlayMode,
    activeTab,
    // The Content Studio covers the app as Zen and the challenge stage do,
    // so its buttons keep Space and the hidden transport keeps still.
    isSuspended: () =>
      singingZenLaunch() !== null ||
      challengeStageLaunch() !== null ||
      showAdminContentStudio(),
    piano: {
      isPlaying: pianoIsPlaying,
      isPaused: pianoIsPaused,
      gameState: fallingNotes.gameState,
      startGame: () => {
        void pianoPerformance.transport.play()
      },
      pauseGame: pianoPerformance.transport.pause,
      resumeGame: () => {
        void pianoPerformance.transport.play()
      },
      resetGame: pianoPerformance.transport.stop,
    },
    modals: {
      practiceResult: resultCard,
      closePracticeResult: () => setPracticeResult(null),
      sessionSummary: summaryCard,
      closeSessionSummary: () => setSessionSummary(null),
      showScaleBuilder,
      closeScaleBuilder: () => setShowScaleBuilder(false),
      showGuideSelection,
      closeGuideSelection,
    },
    editor: {
      isPlaying: () => editorIsPlaying(),
      isPaused: () => editorIsPaused(),
      play: async () => {
        await handleEditorPlay()
      },
      pause: handleEditorPause,
      resume: handleEditorResume,
    },
    onMicToggle: () => {
      void handleMicToggle()
    },
    onToggleShortcutHelp: toggleShortcutHelp,
    guitar: {
      strumKeyboard: guitarCtx.guitar.strumKeyboard,
      togglePlayback: () => {
        const activationGeneration = ++guitarDrumActivationGeneration
        // Only the interactive fretboard (jam) view owns the drum loop. The
        // playback views (Practice/hero and 3D) toggle the tab/melody playback
        // — i.e. the main toolbar play/pause.
        if (guitarCtx.fretboard.guitarView() === 'interactive') {
          if (guitarCtx.drumMachine.playing) {
            guitarCtx.drumMachine.stop()
          } else {
            const drumMachine = guitarCtx.drumMachine
            void drumMachine
              .init()
              .then(() => {
                if (
                  activationGeneration !== guitarDrumActivationGeneration ||
                  activeTab() !== TAB_GUITAR ||
                  guitarCtx.fretboard.guitarView() !== 'interactive'
                ) {
                  return
                }
                return drumMachine.start()
              })
              .catch((err) => {
                console.error('[Guitar] drum activation failed:', err)
              })
          }
        } else {
          guitarCtx.guitar.togglePlay()
        }
      },
      // Same fork as togglePlayback: voice needs to know whether the verb's
      // TARGET is running, or "stop" on a quiet tab starts the drums.
      isPlaying: () => {
        if (guitarCtx.fretboard.guitarView() === 'interactive') {
          return guitarCtx.drumMachine.playing
        }
        const gs = guitarCtx.guitar.gameState()
        return gs === 'playing' || gs === 'countdown'
      },
    },
    onShowVoiceCommands: () => setShowVoiceHelp(true),
    onVoiceToggle: () => {
      voiceControlToggle()
    },
  }
  useKeyboardShortcuts(transportShortcutHandlers)

  usePianoRollEvents({
    audioEngine,
    playbackRuntime,
    isPlaying,
    isPaused,
    setCurrentBeat: ((_b: number) => {
      // currentBeat is owned by playbackController; PianoRollEvents uses seekTo
      // which propagates back through playbackRuntime.on('beat') already.
    }) as never,
  })

  // Clean up pending session sequencer timeouts on unmount
  onCleanup(() => sessionSequencer.destroy())

  // ── Tab-change cleanup ──────────────────────────────────────
  // Registered as a SYNCHRONOUS listener at the setActiveTab choke point
  // (nav clicks, hash router and the E2E bridge all funnel through it).
  //
  // This was a `createEffect(on(activeTab, ..., { defer: true }))` before —
  // but with defer the initial run is skipped, so `on` never records a
  // previous input and the FIRST tab change after load fired with
  // prevTab === undefined, returning early: whichever tab you switched to
  // first kept the previous tab's audio running (e.g. singing playback kept
  // sounding under the piano tab). The listener runs before the signal
  // flips and cannot miss a transition.
  onTabTransition((prevTab, newTab) => {
    // Read FIRST, and unconditionally: the native shell's park mark is spent
    // by the very next transition whatever tab it is about. Consuming it
    // deeper in, inside the branch that uses it, left a mark from a park that
    // never led anywhere sitting there — and the next, unrelated leave of
    // Sing then skipped the cleanup it needed.
    const shellParked = consumeRunParked(prevTab)

    closeSingingZen()
    closeChallengeStage()

    // A guided dose is launch-scoped. Leaving Exercises through the sidebar
    // must end that launch just as reliably as its Back button; otherwise the
    // old prescription and target remount when Exercises is visited again.
    // Mark the handoff returned without redirecting away from the tab the
    // singer deliberately chose. Hear Yourself consumes it on their return.
    if (prevTab === TAB_EXERCISES && currentGuidedPracticeLaunch() !== null) {
      returnFromGuidedPractice()
      resetExerciseLaunchState()
    }

    // Auto-start is a one-shot launch intent, and the mounted exercise
    // already consumed it. The selection may survive the round trip — coming
    // back should land on that exercise's setup screen — but an armed flag
    // would start a fresh run over it (every exercise re-reads the prop in
    // onMount against freshly-idle state).
    if (prevTab === TAB_EXERCISES) {
      setAutoStartExercise(false)
    }

    // 1. Stop singing/compose playback + mic. resetPlaybackState ends the
    // practice session but leaves the mic running, so without this the mic
    // lingers after leaving and micActive stays stuck on — making the mic
    // button look active (and react to playback) on the next visit. Mirrors
    // the Piano/Guitar cleanup below.
    if (prevTab === TAB_SINGING || prevTab === TAB_COMPOSE) {
      // The one leave that does NOT end the run: the native shell parking it
      // on the way out (S1 build brief §6). It has already paused playback and
      // released the microphone, and the session pill is the way back — a
      // reset here would end the very run that pill exists to return to.
      //
      // Asked of the bridge, and only about THIS tab, rather than assumed
      // from the build: every other way of leaving Sing on a phone — a deep
      // link, a voice command, a swipe — still has to end the run, and an
      // unconditional skip left the room permanently without a transport.
      if (!shellParked) void resetPlaybackState()
      if (micActive()) practiceEngine.stopMic()
    }

    // 2. Pause a running piano game (it otherwise keeps playing — and
    // sounding — invisibly on the previous tab; pause rather than stop so
    // coming back can resume, and discard a run still counting in) and
    // stop the piano mic if active.
    if (prevTab === TAB_PIANO) {
      const pianoState = fallingNotes.gameState()
      if (pianoState === 'playing') pianoPerformance.transport.pause()
      else if (pianoState === 'countdown') pianoPerformance.transport.stop()
      if (fallingNotes.isMicActive()) fallingNotes.stopMic()
    }

    // 3. Stop guitar practice if active
    if (prevTab === TAB_GUITAR && guitarCtx.guitar.gameState() !== 'idle') {
      guitarCtx.guitar.stopGame()
    }

    // 4. Stop every Guitar mic claim. Tuner, Riff Tracker, Sing-to-Fretboard
    // and the manual Hero/3D control all share this controller-level arbiter.
    // Clear the legacy PracticeEngine claim too: global controls and older
    // Guitar entry points may still have opened it. Then hand capture back to
    // the system default; the persisted guitar input must only redirect
    // capture while the guitar surface is in use.
    if (prevTab === TAB_GUITAR) {
      guitarDrumActivationGeneration++
      guitarCtx.drumMachine.stop()
      guitarCtx.guitar.stopAllMic()
      practiceEngine.stopMic()
      guitarCtx.guitar.releaseGuitarInputDevice()
    }

    // 5. Route capture to the persisted guitar input while on the guitar tab.
    if (newTab === TAB_GUITAR) {
      guitarCtx.guitar.applyGuitarInputDevice()
    }
  })

  // Booting straight into the guitar tab (deep link / restored hash) has no
  // transition for the block above to catch — apply the persisted guitar
  // input now.
  if (activeTab() === TAB_GUITAR) {
    guitarCtx.guitar.applyGuitarInputDevice()
  }

  // Compose autosave is silent: melodyStore.setMelody persists (debounced
  // inside the store), and a per-edit "Melody saved!" toast was pure noise —
  // every drag ended in one.
  const updateComposeMelody = (melody: MelodyItem[]): void => {
    melodyStore.setMelody(melody)
  }

  // If the active tab gets filtered out (scope/UI-mode change, or a deep link
  // into a hidden tab), land on the scope's home tab instead of a blank shell.
  //
  // The redirect is deferred to a microtask so it never runs mid-navigation:
  // hash dispatch and share handlers set one-shot intents (jam room to join,
  // exercise auto-start) around their setActiveTab call, and a synchronous
  // redirect would fire before those intents exist — leaving them stranded to
  // go off as stale surprises when the tab becomes visible later. By microtask
  // time the whole dispatch has finished (and the state→URL sync is no longer
  // muted, so the hash follows the redirect too).
  //
  // While a tour runs the guard stands down entirely: tour steps re-assert
  // their requiredTab, and redirecting against that is an unbounded loop.
  // walkthroughActive is tracked, so the guard re-evaluates when it ends.

  // Which Lab tool the current route points at, or null when the Lab isn't
  // showing. The Lab is never in the tab bar — it is reached by hash route;
  // LabPage resolves its server-held supporter access before loading tools.
  const labTab = createMemo<LabTab | null>(() => {
    const tab = activeTab()
    if (tab === TAB_LAB) return 'workbench'
    if (tab === TAB_PITCH_TEST) return 'detection'
    if (tab === TAB_PITCH_ALGO) return 'algorithms'
    if (tab === TAB_LAB_TRANSCRIBE) return 'transcribe'
    if (tab === TAB_LAB_DIFF) return 'lrc-diff'
    return null
  })

  const appMountedAt = performance.now()
  // Never under the native build (app-mode-guard.ts says why).
  createEffect(() => {
    const scope = practiceScope()
    const mode = uiMode()
    if (walkthroughActive()) return
    if (labTab() !== null) return
    // The owner's switches are still on their way, and they may yet open an
    // experimental tab this build hides: a deep link to it waits for them.
    if (isTabAvailabilityPending(activeTab())) return
    if (appModeBounce(activeTab(), scope, mode, IS_NATIVE_BUILD) === null) {
      return
    }
    queueMicrotask(() => {
      const s = untrack(practiceScope)
      const m = untrack(uiMode)
      if (untrack(walkthroughActive)) return
      if (untrack(labTab) !== null) return
      const tab = untrack(activeTab)
      if (untrack(() => isTabAvailabilityPending(tab))) return
      const target = appModeBounce(tab, s, m, IS_NATIVE_BUILD)
      if (target === null) return
      // Drop one-shot intents aimed at the hidden tab.
      setJamRoomToJoin(null)
      setPendingDrill(null)
      clearChallengeAttempt()
      setAutoStartExercise(false)
      setInitialUvrView(null)
      setInitialUvrSessionId(null)
      // Explain the bounce — but not during startup, where landing on the
      // scope's home tab is the expected behavior, not a surprise. An
      // experimental tab that is off was not hidden by App Mode, so the
      // toast would send the user looking for a setting that is not there.
      if (
        performance.now() - appMountedAt > 2000 &&
        untrack(() => isTabAvailable(tab))
      ) {
        showNotification(
          'That page is hidden by your App Mode settings (Settings → General).',
          'info',
          { channel: 'app-mode-guard' },
        )
      }
      void handleTabChange(target)
    })
  })

  // ── Singing song picker (library melodies + imported MIDI songs) ────
  // Imports go through the same picker flow as Piano/Guitar: a multi-track
  // MIDI opens the track picker, and the CHOSEN track (not a flatten of all
  // tracks — which buried the melody and tanked canvas/audio performance)
  // becomes the practice melody.
  const [singingSong, setSingingSong] = createSignal<SavedMidiSong | null>(null)

  // ── A-B Loop state for Singing tab ──────────────────────────
  // Loop math lives in the framework-free `ab-loop` helpers so the
  // boundary/seek/geometry rules match the canonical stem-mixer loop.
  const [loopEnabled, setLoopEnabled] = createSignal(false)
  const [loopA, setLoopA] = createSignal(0)
  const [loopB, setLoopB] = createSignal(0)
  // Mirrors the stem-mixer's `seekedOutsideLoop`: while true (the user
  // manually seeked outside [A, B)), we stop yanking the playhead back to A
  // until playback re-enters the region.
  const [seekedOutsideLoop, setSeekedOutsideLoop] = createSignal(false)

  // The A-B loop state is shared across tabs, but each tab has its OWN
  // transport: Singing and Compose both drive the shared PlaybackRuntime
  // (currentBeat / totalBeats), while Piano runs on the separate falling-notes
  // controller (playheadBeat / seekToBeat). Route every loop operation — set
  // A/B, clamp, marker-drag, auto-seek-back — through the ACTIVE tab's
  // transport so the loop tracks the playhead the user is actually watching.
  // (Before this, all of them used the singing transport, so Set A/B read a
  // stale singing beat and the loop-back seeked a runtime the Piano tab isn't
  // even using — the loop simply did nothing on Piano.)
  const loopTransport = (): {
    beat: () => number
    total: () => number
    seekTo: (beat: number) => void
  } => {
    if (activeTab() === TAB_PIANO) {
      return {
        beat: pianoPerformance.transport.timeline.playheadBeat,
        total: pianoPerformance.transport.timeline.totalBeats,
        seekTo: pianoPerformance.transport.seekToBeat,
      }
    }
    return {
      beat: currentBeat,
      total: totalBeats,
      seekTo: (beat: number) => playbackRuntime.seekTo(beat),
    }
  }

  const handleSetLoopA = () => {
    const beat = loopTransport().beat()
    if (beat < 0) return
    setLoopA(Math.max(0, beat))
    // Re-marking A at/after B empties the region — clear B and disable the
    // loop so we don't enforce a backwards/degenerate boundary.
    if (loopB() > 0 && beat >= loopB()) {
      setLoopB(0)
      setLoopEnabled(false)
    }
  }

  const handleSetLoopB = () => {
    const t = loopTransport()
    const beat = clampLoopB(t.beat(), loopA(), t.total())
    if (beat <= loopA()) return
    setLoopB(beat)
    // Setting B arms the loop right away (matches the stem-mixer): playback
    // starts cycling A→B immediately, with no separate "enable loop" click.
    setSeekedOutsideLoop(false)
    setLoopEnabled(true)
  }

  /** The four Compose views, for the phone toolbar's icon-only tab row. */
  const COMPOSE_VIEWS = [
    {
      id: 'piano-roll' as const,
      label: 'Piano Roll',
      icon: () => <MusicBoard />,
    },
    {
      id: 'sheet-music' as const,
      label: 'Sheet Music',
      testId: 'view-sheet-music',
      icon: () => <Music />,
    },
    {
      id: 'split' as const,
      label: 'Split piano roll and sheet music',
      testId: 'view-split',
      icon: () => <Split />,
    },
    {
      id: 'session-editor' as const,
      label: 'Session Editor',
      testId: 'view-session-editor',
      icon: () => <SlidersHorizontal />,
    },
  ]

  /**
   * Say once, on a phone, that Compose is built for a bigger screen.
   *
   * It was a dashed banner in the page flow: permanent vertical space, on the
   * surface with the least of it, repeating something you cannot act on twice.
   * A dismissible toast says it and leaves. The persisted flag is what makes it
   * "once" rather than "every time you open the tab".
   *
   * An effect rather than something called from the JSX: this writes a signal
   * and pushes a notification, and doing either during render is how Solid ends
   * up re-running a computation it is in the middle of.
   */
  createEffect(() => {
    if (activeTab() !== TAB_COMPOSE || !isNarrow() || composeHintShown()) return
    setComposeHintShown(true)
    showNotification(
      'Compose is built for a bigger screen. Rotate your phone, or open Mercury Pitch on a desktop, for the full piano roll.',
      'info',
      { channel: 'compose-desktop-first', durationMs: 9000 },
    )
  })

  const composeControls = () => (
    <ComposeControlBar
      isPlaying={editorIsPlaying}
      isPaused={editorIsPaused}
      onPlay={() => void handleEditorPlay()}
      onPause={handleEditorPause}
      onResume={handleEditorResume}
      onStop={handleEditorStop}
      volume={savedVol}
      onVolumeChange={(vol) => {
        setSavedVol(vol)
        audioEngine?.setVolume(vol / 100)
      }}
      metronomeEnabled={() => metronomeEnabled()}
      onMetronomeToggle={() =>
        setMetronomeEnabled(metronomeEnabled() === false)
      }
      isRecording={() => recording.isRecording()}
      recordDisabled={() => melodyStore.getCurrentKind() === 'drums'}
      onRecordToggle={() => {
        // Stopping a take routes through the full editor
        // stop so playback halts (open-ended mode is
        // cleared) and the recording is finalized; starting
        // just arms the mic.
        if (recording.isRecording()) {
          handleEditorStop()
        } else {
          void recording.handleRecordToggle()
        }
      }}
      onShareMelody={handleCopyShareLink}
      onMicToggle={() => {
        void handleMicToggle()
      }}
      loopEnabled={loopEnabled}
      loopA={loopA}
      loopB={loopB}
      onSetLoopA={handleSetLoopA}
      onSetLoopB={handleSetLoopB}
      onToggleLoop={handleToggleLoop}
      onClearLoop={handleClearLoop}
    />
  )

  const handleToggleLoop = () => {
    setLoopEnabled((v) => !v)
  }

  const handleClearLoop = () => {
    setLoopEnabled(false)
    setLoopA(0)
    setLoopB(0)
    setSeekedOutsideLoop(false)
  }

  // Dragging the A/B markers on the seek rail — pure bounds adjustment (the
  // toggle still owns enabled). Clamp to the timeline and keep a minimum gap so
  // the region can't collapse or invert. Mirrors the stem-mixer marker drag.
  const LOOP_MIN_GAP_BEATS = 0.25
  const handleMoveLoopA = (beat: number) => {
    const b = loopB()
    const upper = b > 0 ? b - LOOP_MIN_GAP_BEATS : loopTransport().total()
    setLoopA(Math.max(0, Math.min(beat, upper)))
  }
  const handleMoveLoopB = (beat: number) => {
    const lower = loopA() + LOOP_MIN_GAP_BEATS
    setLoopB(Math.min(Math.max(beat, lower), loopTransport().total()))
  }

  // Manual seek from a tab's scrubber/overview: record whether it escaped the
  // loop region so the auto-seek-back below stays suppressed until we're back
  // inside [A, B). (Fixes: a manual seek past B used to be instantly reverted.)
  // Seeks the ACTIVE tab's transport so it works on Singing, Compose and Piano.
  const handleLoopSeek = (beat: number) => {
    setSeekedOutsideLoop(isSeekOutsideLoop(beat, loopA(), loopB()))
    loopTransport().seekTo(beat)
  }

  // Keep the Piano controller's own loop state in sync. Piano wraps B→A INSIDE
  // its RAF loop (atomic with its note scheduler), so it is deliberately NOT
  // driven by the auto-seek-back effect below: an external seek landing
  // mid-frame there rewound the playhead while checkHits() still held the
  // stale past-B beat, replaying the whole [A, B] span at once.
  createEffect(() => {
    fallingNotes.setLoop(loopA(), loopB(), loopEnabled())
  })

  // Auto-seek back to A when the playhead reaches B (loop enabled) — for the
  // shared PlaybackRuntime (Singing + Compose only; Piano loops in-controller).
  // Only fire while short of the track end, so we don't race the runtime's
  // natural-end / complete handling.
  createEffect(() => {
    const t = loopTransport()
    const beat = t.beat()
    // Once playback re-enters [A, B), drop the manual-seek escape flag.
    if (
      seekedOutsideLoop() &&
      loopA() < loopB() &&
      beat >= loopA() &&
      beat < loopB()
    ) {
      setSeekedOutsideLoop(false)
    }
    // Piano's loop wrap is owned by its controller (see setLoop above).
    if (activeTab() === TAB_PIANO) return
    if (
      shouldLoopBack(beat, {
        enabled: loopEnabled(),
        a: loopA(),
        b: loopB(),
        seekedOutside: seekedOutsideLoop(),
      }) &&
      beat < t.total()
    ) {
      // Reset the pitch trail each lap so the green line shows only the current
      // pass, not every overlaid loop iteration.
      setPitchHistory([])
      t.seekTo(loopA())
    }
  })

  // ── Voice control — hands-free transport ────────────────────
  // Spoken commands drive the SAME handler object the keyboard shortcuts
  // use, plus the loop handlers above; the registry is the seam where
  // surfaces with their own audio graph (StemMixer, Guitar Night) plug in
  // their own sets later.
  const voiceCommands = createTransportVoiceCommands({
    handlers: transportShortcutHandlers,
    transport: loopTransport,
    bpm,
    loop: {
      enabled: loopEnabled,
      a: loopA,
      b: loopB,
      setA: handleSetLoopA,
      setB: handleSetLoopB,
      moveA: handleMoveLoopA,
      moveB: handleMoveLoopB,
      toggle: handleToggleLoop,
      clear: handleClearLoop,
    },
  })
  onCleanup(registerVoiceCommands(() => voiceCommands))
  const [showVoiceHelp, setShowVoiceHelp] = createSignal(false)
  const navigationVoiceCommands = createNavigationVoiceCommands({
    suspended: () => transportShortcutHandlers.isSuspended?.() === true,
    openVoiceHelp: () => setShowVoiceHelp(true),
    navigateToTab: handleTabChange,
  })
  onCleanup(registerVoiceCommands(() => navigationVoiceCommands))
  const mercurySingCommands = createMercurySingVoiceCommands()
  onCleanup(registerVoiceCommands(() => mercurySingCommands))
  const voiceControl = useVoiceControlController({
    // Gates the optional wake-word-required mode: "music is audibly rolling"
    // means the shared runtime or the piano game, the two transports voice
    // currently drives.
    musicPlaying: () => isPlaying() || pianoIsPlaying(),
  })
  voiceControlToggle = voiceControl.toggle

  // Karaoke backing: the "heard" (non-scored) tracks play as audio while the
  // scored track stays the reference/scored melody.
  const singingBacking = useSingingBacking({
    playbackRuntime,
    audioEngine,
    // no band under Merc's demo: he sings his own melody, not the song
    isPlaying: () => isPlaying() && singDemo() === null,
    bpm,
  })

  const midiNotesToMelodyItems = (notes: MidiSongNote[]): MelodyItem[] =>
    notes.map((n, i) => {
      const { name, octave } = midiToNote(n.midi)
      return {
        id: i,
        note: { midi: n.midi, name, octave, freq: midiToFreq(n.midi) },
        startBeat: n.startBeat,
        duration: n.duration,
      }
    })

  // Karaoke backing = only the "heard" tracks (song.backingTrackIds). The
  // picker's flattened `backing` param lumps heard + muted tracks together
  // and splits them via a separate mutedIds list, but flattening to
  // MelodyItem[] drops track identity — so derive straight from the song to
  // honour the Hear/mute toggle. (Same derivation as the reload path below.)
  const backingFromSong = (song: SavedMidiSong | null): BackingNote[] =>
    song === null
      ? []
      : song.tracks
          .filter((t) => song.backingTrackIds.includes(t.id))
          .flatMap((t) =>
            t.notes.map((n) => ({
              freq: midiToFreq(n.midi),
              startBeat: n.startBeat,
              duration: n.duration,
            })),
          )

  const handleSingingSongLoaded = (
    items: MelodyItem[],
    name: string,
    songBpm: number,
    song: SavedMidiSong | null,
  ) => {
    // Loading a different song replaces the current one, so stop the run first:
    // while playing/paused the controller holds a *frozen* display melody +
    // length (playbackDisplayMelody/Beats) for the in-progress run and only
    // auto-clears it when stopped — without this, switching songs during/after
    // a loop leaves the previous song frozen on the canvas and timeline.
    // resetPlaybackState is synchronous (clears the display + rewinds to 0).
    void resetPlaybackState()
    // The old A-B loop was set against the previous song's beats — drop it.
    handleClearLoop()
    setSingingSong(song)
    singingBacking.setBacking(backingFromSong(song))
    // A pending stopped-state seek belongs to the previous song.
    playbackRuntime.clearPendingStart()
    const existing = melodyStore.getAllMelodies().find((m) => m.name === name)
    if (song === null && existing) {
      // Library melody picked from the modal — just make it current.
      melodyStore.setCurrentMelody(existing)
      // Adopt its tempo like the sidebar's load path does; picking a melody
      // from the modal used to leave the transport on the previous song's
      // BPM, so the melody played at the wrong speed.
      if (existing.bpm > 0) setBpm(existing.bpm)
      return
    }
    // Imported MIDI song: upsert a library melody named after it so the
    // singing pipeline (and the sidebar library) can see it.
    const target = existing ?? melodyStore.createNewMelody(name)
    const updated = melodyStore.updateMelody(target.id, {
      items,
      bpm: songBpm,
    })
    if (updated) melodyStore.setCurrentMelody(updated)
    // The song's own tempo was stored on the melody but never applied to the
    // transport, so an imported MIDI played at whatever BPM was already set
    // (the 60 default on a fresh session) — audibly wrong for the whole song.
    if (songBpm > 0) setBpm(songBpm)
    showNotification(APP_NOTICES.songLoaded(items.length, { name }), 'success')
  }

  const singingPicker = useMidiSongPicker<MelodyItem>({
    currentSong: singingSong,
    fromMelodyItems: (items) => items,
    fromScoreNotes: midiNotesToMelodyItems,
    // Heard tracks become karaoke backing audio (played, not scored).
    fromBackingNotes: (notes) => midiNotesToMelodyItems(notes),
    onSongLoaded: (items, name, songBpm, _backing, _muted, song) =>
      handleSingingSongLoaded(items, name, songBpm, song),
    // The singing page always has a current melody — never clobber it with
    // the picker's first-melody auto-load on mount.
    skipAutoLoad: () => true,
  })

  const singingDropZone = useFileDropZone({
    accept: /\.(mid|midi)$/i,
    onFiles: (files) => void singingPicker.importMidiFile(files[0]),
    onRejected: () =>
      showNotification(
        'Drop a .mid or .midi file to load it as a melody.',
        'info',
      ),
  })

  // Product funnel: app_open, deduped to one per browser session inside
  // the analytics module.
  onMount(() => trackEvent('app_open'))

  // Sync own voiceprints on every auth transition. Uploads only the takes
  // made under the signed-in identity (deduped by takenAt; no-op when
  // empty). Takes made signed-out are deliberately NOT swept up here:
  // registering a new account adopts them explicitly (AuthModal for the
  // password path, adoptAfterGoogleSignup for the redirect that cannot run
  // inline), and signing in to an existing account offers them via the
  // Settings notice instead — owner decision D2,
  // docs/specs/voiceprints.ears.md section 4.
  //
  // Both are fired, not sequenced: `adoptDeviceVoiceprints` awaits any
  // sync already in flight for the same account before it reads the cloud
  // list, so ordering is the service's job rather than this caller's.
  createEffect(() => {
    authVersion()
    void syncLocalVoiceprints()
    void adoptAfterGoogleSignup()
    // The plan's answers go up on the same transition, once there is a real
    // account to send them to (plan-sync.ts).
    void syncPlan()
    try {
      if (sessionStorage.getItem('mp:loginReturn') !== null) {
        void import('@/features/routing/login-route').then((m) =>
          m.maybeFollowLoginReturn(),
        )
      }
    } catch {
      // Storage unavailable.
    }
  })

  // Restore the imported song behind the current melody on reload. Melodies
  // persist (melody store), but singingSong is a fresh signal each load, so
  // the Track button vanished after a refresh. Imports are stored as a saved
  // MIDI song named after the melody — match by name to bring it back.
  onMount(() => {
    if (singingSong() !== null) return
    const name = melodyStore.currentMelody()?.name
    if (name === undefined || name === '') return
    const match = savedMidiSongs().find((s) => s.name === name)
    if (match && match.tracks.length > 0) {
      setSingingSong(match)
      // Rehydrate the karaoke backing from the song's heard tracks so it
      // plays after a reload, not just right after import.
      singingBacking.setBacking(backingFromSong(match))
    }
  })

  // The toast stack is pinned to the top-right corner, which is where the
  // account and sign-in buttons live. It needs the header's height to sit
  // below them, and the header has none to hard-code: it wraps on a phone.
  //
  // Callback ref, not a plain `let`: the header renders inside a <Show>, so it
  // is destroyed and rebuilt whenever that condition flips, and an observer
  // left on the detached original would freeze the variable.
  const [composeHintShown, setComposeHintShown] =
    createPersistedSignal<boolean>(
      'pitchperfect_compose_mobile_hint_shown',
      false,
    )

  // ── Mic handler ────────────────────────────────────────────
  const handleMicToggle = async () => {
    if (activeTab() === TAB_GUITAR) {
      if (guitarCtx.guitar.isMicActive()) guitarCtx.guitar.stopAllMic()
      else await guitarCtx.guitar.startMic()
      return
    }
    if (micActive()) {
      practiceEngine.stopMic()
    } else {
      await practiceEngine.startMic()
    }
  }

  // (The welcome screen's "Enable Mic" pill is gone — First Light beat 2 asks
  // for the mic at the moment of intent instead. Phase 2 wires it there, and
  // must re-add the enable-only + surface-denial handling that lived here:
  // startMic() swallows getUserMedia errors and returns false, so a caller
  // that ignores the result reports success on a refused permission.)

  // First-time mic offer (persisted): when practice starts with the mic off —
  // singing playback, or the piano game in its sing-the-notes input mode —
  // offer to enable it so the user does not have to find the mic button.
  // Piano reads the falling-notes controller's own mic state and enable path,
  // which also flips the game's input mode; the shared engine toggle would
  // turn the device on without telling the game.
  usePlaybackMicNudge({
    isPlaying: () =>
      activeTab() === TAB_PIANO
        ? fallingNotes.gameState() === 'playing' &&
          fallingNotes.inputMode() === 'mic'
        : // Merc singing is not the singer practising with the mic off
          isPlaying() && singDemo() === null,
    micActive: () =>
      activeTab() === TAB_PIANO ? fallingNotes.isMicActive() : micActive(),
    isRelevantTab: () =>
      activeTab() === TAB_SINGING || activeTab() === TAB_PIANO,
    onEnableMic: () => {
      if (activeTab() === TAB_PIANO) void fallingNotes.startMic()
      else void handleMicToggle()
    },
  })

  // Each singing playback start counts as real app usage (gates the survey).
  // Edge-triggered via on(): the effect must depend only on the playing
  // signal, never on anything recordActivity() touches. Merc's demo run is
  // not the singer's (sing-demo-host.ts): it counts for nothing.
  createEffect(
    on(isPlaying, (playing) => {
      if (playing && singDemo() === null) recordActivity()
    }),
  )

  // A tab's tour is offered the first time it's visited, in a chip by the
  // page title (TourChipHost, at the top of the main column below), and not
  // while this holds. Not over First Light: the welcome screen is a first
  // visit's whole screen, and the corner toast the chip replaced spent Home's
  // offer underneath it. Not over the plan layer either (R83): the toast
  // stood above it, and its Start tour ran the tab's tour over the plan. Nor
  // over What's New, the takeover that takes a visit when the plan does not:
  // one takeover per visit. And not before the takeover has decided which of
  // them it is: its surface opens after its chunk and the settings pull, and
  // an offer made in that gap is spent and then taken down. Decided also
  // waits for the host to have seen the layer (onDecided, below):
  // `plan.isOpen()` rises only once the host's own import of the store has
  // landed. The tab on screen when the layer closes gets its offer then, if
  // it never had one.
  const tourOfferPaused = (): boolean =>
    showWelcome() ||
    flowOpen() ||
    plan.isOpen() ||
    whatsNew.open() ||
    !takeoverDecided()

  // Live mic insights → inline "can't hear you" / "too quiet" hints (Singing).
  const micInsights = useMicInsights({
    enabled: () => activeTab() === TAB_SINGING,
    micActive,
    // Merc's demo run asks nothing of the singer's mic (sing-demo-host.ts)
    isPlaying: () => isPlaying() && singDemo() === null,
    getLevel: () => practiceEngine.getInputLevel(),
    isDetecting: () => (currentPitch()?.frequency ?? 0) > 0,
  })

  // Sidebar "Auto-calibrate": ensure the mic is on, then sample the room.
  const handleAutoCalibrate = async () => {
    if (!micActive()) {
      const ok = await practiceEngine.startMic()
      if (!ok) {
        showNotification('Enable your mic to auto-calibrate.', 'warning')
        return
      }
    }
    await autoCalibrateSensitivity(() => practiceEngine.getInputLevel())
  }

  // ── Octave shift ──────────────────────────────────────────
  // One shared store operation: melody and reference grid move together,
  // rebuilt from the store's own tracked key/scale (the app-store signals
  // can lag behind a loaded melody).
  const handleOctaveShift = (delta: number) => {
    melodyStore.shiftMelodyOctave(delta)
  }

  // A loaded melody carries its own key and scale type; mirror them into the
  // app-store signals so the sidebar pickers and share links describe the
  // melody actually on the stage (the grid itself is aligned by loadMelody).
  createEffect(
    on(
      () => melodyStore.currentMelody()?.id,
      () => {
        const m = melodyStore.currentMelody()
        if (m == null) return
        if (m.key !== '') setKeyName(m.key)
        if (m.scaleType !== '') setScaleType(m.scaleType)
        // A sheet address read while the page booted named its key before
        // this first melody's own was mirrored: it is set now, over it.
        takeAddressedSheetKey()
      },
    ),
  )

  // ── Target note for pitch display ──────────────────────────
  const targetNote = createMemo(() => {
    const idx = currentNoteIndex()
    const items = melodyStore.items()
    if (idx < 0 || idx >= items.length) return null
    return items[idx].note
  })

  const targetNoteName = createMemo(() => {
    const note = targetNote()
    if (note === null) return null
    return note.name + note.octave
  })

  // ── Accuracy heatmap ───────────────────────────────────────
  const noteAccuracyMap = createMemo(() => {
    void getSessionHistory().length
    return getNoteAccuracyMap() as Map<number, number>
  })

  const scoreGrade = createMemo(() => {
    const pr = practiceResult()
    if (!pr) return ''
    if (pr.score >= 90) return 'grade-perfect'
    if (pr.score >= 80) return 'grade-excellent'
    if (pr.score >= 65) return 'grade-good'
    if (pr.score >= 50) return 'grade-okay'
    return 'grade-needs-work'
  })

  const scoreLabel = createMemo(() => {
    const pr = practiceResult()
    if (!pr) return ''
    if (pr.score >= 90) return 'Pitch Perfect!'
    if (pr.score >= 80) return 'Excellent!'
    if (pr.score >= 65) return 'Good!'
    if (pr.score >= 50) return 'Okay!'
    return 'Needs Work'
  })

  const closeScoreOverlay = () => {
    setPracticeResult(null)
    setLiveScore(null)
  }

  const handleReset = () => {
    void resetPlaybackState()
  }

  const handlePracticePlay = () => {
    // Fresh user-triggered Play should always begin Repeat mode at
    // cycle 1/N. Otherwise after a completed N/N run, the next run
    // starts with currentRepeat still at N and stops after one pass.
    if (isPaused() === false) {
      setCurrentRepeat(1)
    }

    // handlePlay() correctly branches internally based on playMode() === 'practice'.
    handlePlay()
  }

  const handlePracticeModeChange = (mode: PlaybackMode) => {
    setPlayMode(mode)
    if (mode === PLAYBACK_MODE_REPEAT) {
      setCurrentRepeat(1)
    }
  }

  const handlePlayMelodyFromModal = (_melody: unknown) => {
    // Delegated to LibraryModal's own internal handlers.
  }

  // ── PlaybackRuntime event subscriptions specific to App ─────
  // Note: count-in events handled inside usePracticeController.
  // Sequencing events:
  const setupRuntimeEvents = () => {
    playbackRuntime.on('noteStart', (e) => {
      const { note: item, index } = e
      melodyStore.setCurrentNoteIndex(index)

      // Suppress audio for rest items. Session and spaced rests reuse the
      // runtime so the playhead advances visibly across the rest bar, and
      // the placeholder note they carry must never sound. PlaybackRuntime
      // already filters rests out of noteStart, so this is belt-and-braces
      // against a rest reaching the audio path — and it is why the end of a
      // note is announced through 'noteEnd' below rather than by the next
      // start: a rest fires no start at all to close it.
      const isRestItem = item.isRest === true

      if (!isRestItem) {
        setTargetPitch(item.note.freq)
        // Merc's demo run scores nothing (sing-demo-host.ts).
        if (activeTab() === TAB_SINGING && singDemo() === null) {
          practiceEngine.onNoteStart(item.note, index)
        }
      } else {
        setTargetPitch(null)
      }

      if (isRestItem) return

      if (
        !recording.isRecording() &&
        (isPlaying() || editorPlaybackState() === 'playing')
      ) {
        // Drum-kit melodies route to the synthesized drum voices (one-shots —
        // nothing to hold, so noteEnd bookkeeping is skipped for them).
        if (melodyStore.getCurrentKind() === 'drums') {
          const voice = drumVoiceForMidi(item.note.midi)
          if (voice) void audioEngine.playDrum(voice)
          return
        }

        const beatDurationMs = 60000 / bpm()
        const noteDurationMs = item.duration * beatDurationMs

        let targetFreq: number | undefined
        if (item.effectType) {
          if (item.slideInterval !== undefined) {
            targetFreq = item.note.freq * Math.pow(2, item.slideInterval / 12)
          } else if (
            item.effectType === 'trill' &&
            item.trillInterval !== undefined
          ) {
            targetFreq = item.note.freq * Math.pow(2, item.trillInterval / 12)
          }
        }

        const chordIntervals =
          item.effectType === 'chord' && item.chordType
            ? CHORD_INTERVALS[item.chordType]
            : undefined

        audioEngine
          .playNote(
            item.note.freq,
            noteDurationMs,
            item.effectType,
            targetFreq,
            item.vibratoAmplitude,
            item.tremoloRate,
            item.tremoloDepth,
            item.trillInterval,
            item.trillRate,
            item.staccatoRatio,
            chordIntervals,
          )
          .then((noteId) => {
            if (noteId !== undefined) {
              activeNoteIds.set(index, noteId)
            }
          })
      }
    })

    playbackRuntime.on('noteEnd', (e) => {
      const { index } = e
      const noteId = activeNoteIds.get(index)
      if (noteId !== undefined) {
        audioEngine.stopNote(noteId)
        activeNoteIds.delete(index)
      }
      // Close the note's scoring window on its own duration. For notes that
      // run back to back this changes nothing — the runtime emits the end and
      // the next start on the same tick, in that order. It is what a rest or a
      // gap needs: neither fires a start, so nothing else would ever close it.
      if (activeTab() === TAB_SINGING && singDemo() === null) {
        practiceEngine.onNoteEnd()
      }
      // If this was the last active note, clear target pitch
      if (activeNoteIndices().size === 0) {
        setTargetPitch(null)
      }
    })

    playbackRuntime.on('beat', (e: { beat?: number }) => {
      const beat = e.beat ?? 0
      const indices = melodyIndicesAtBeat(activePlaybackItems(), beat)
      melodyStore.setCurrentNoteIndex(indices.length > 0 ? indices[0] : -1)
    })

    playbackRuntime.setMetronomeEnabled(metronomeEnabled)

    playbackRuntime.on(
      'metronome',
      // eslint-disable-next-line solid/reactivity
      (e: { beat?: number; isDownbeat?: boolean; isCountIn?: boolean }) => {
        if (e.isCountIn === true || metronomeEnabled() === true) {
          audioEngine.playMetronomeClick(e?.isDownbeat ?? false)
        }
      },
    )

    // eslint-disable-next-line solid/reactivity
    playbackRuntime.on('complete', () => {
      if (singDemo() === null) practiceEngine.onPlaybackComplete()
      const mode = playMode()

      const ids = sessionMelodyIds()
      if (ids.length > 0 && sessionCurrentMelodyIndex() >= 0) {
        playNextInSessionSequence()
        return
      }

      const sessionModeValue = sessionMode()
      if (sessionModeValue === true && mode === PLAYBACK_MODE_SESSION) {
        handleSessionItemComplete()
        return
      }

      if (mode === PLAYBACK_MODE_REPEAT) {
        handleRepeatModeComplete()
        return
      }

      // Once mode → stop. handleStop is async (waits for audio teardown
      // before resolving) — `void` here to satisfy no-floating-promises.
      void handleStop()
    })
  }

  onMount(() => {
    initDefaultOGTags()

    // Blur a <select> after a pointer pick so Spacebar hits the global
    // play/pause shortcut instead of re-opening the focused dropdown
    // (guitar key/scale/mode/chord, drum-machine preset, and any other).
    onCleanup(installSelectBlurOnPointerChange())

    // Cloud settings sync: pull on startup/auth change, write-through
    // on preference changes. Inert when no API is configured. The plan's
    // rule goes in first: an earlier page's unsent record meets this pull.
    if (!IS_NATIVE_BUILD)
      registerSyncPrecedence(PLAN_RECORD_KEY, preferPlanRecord)
    initSettingsSync()

    // Surface the outcome of a Google sign-in redirect (token handling
    // itself ran in index.tsx before render). App-level so the toast
    // shows no matter which route the user signed in from.
    const googleRedirect = takeGoogleRedirectResult()
    if (googleRedirect != null) {
      if (googleRedirect.ok) {
        showNotification('Signed in with Google', 'info')
      } else {
        showNotification(
          `Google sign-in failed: ${googleRedirect.error}`,
          'error',
        )
      }
    }

    // Load UVR sessions and groups from IndexedDB into the in-memory cache.
    // Fire-and-forget: the cache starts empty and populates async.
    void initSessionStore()
    void initGroupStore()
    void initKaraokePlaylistStore()

    // The demo corpus, as ordinary session rows. Metadata only: the stems are
    // R2 URLs, so nothing transfers until somebody opens one. Sequenced after
    // the stores so it decides against a populated cache rather than seeding
    // duplicates of rows that were already on disk.
    void Promise.all([initSessionStore(), initGroupStore()]).then(() =>
      seedExamplesLibrary(),
    )

    // Recover server (RunPod) separations orphaned by a reload or a full-page
    // nav to /karaoke — re-attach and re-fetch the finished stems for free.
    // App-level so it runs on every tab, not only while the Karaoke tab (and
    // its UvrPanel) is mounted.
    installAutoResume({ onCreditsMaybeChanged: refreshBalance })

    createEffect(() => {
      const font = fontFamily()
      const root = document.documentElement
      if (font === 'inter') {
        root.style.setProperty(
          '--app-font',
          "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        )
      } else if (font === 'outfit') {
        root.style.setProperty(
          '--app-font',
          "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        )
      } else if (font === 'plus-jakarta-sans') {
        root.style.setProperty(
          '--app-font',
          "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        )
      } else {
        root.style.setProperty(
          '--app-font',
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        )
      }
    })

    // Inject the UVR components' style strings, once each. KaraokeMobileStage
    // and KaraokeStageHost inject the same strings under the same data-kn
    // keys; whichever runs first owns the sheet. Unkeyed, the uploader's was
    // in <head> twice.
    for (const [key, css] of [
      ['lyrics-uploader', LyricsUploaderStyles],
      ['stem-mixer', StemMixerStyles],
    ] as const) {
      if (document.head.querySelector(`style[data-kn="${key}"]`) !== null) {
        continue
      }
      const style = document.createElement('style')
      style.setAttribute('data-kn', key)
      style.textContent = css
      document.head.appendChild(style)
    }

    melodyStore.seedDefaultSession()

    // Build melody fingerprint index for Shazam Sing matching
    const fpResult = buildFingerprintIndex()
    if (fpResult.errors.length > 0) {
      console.warn(
        '[shazam] fingerprint build warnings:',
        fpResult.errors.map((e) => `${e.name}: ${e.reason}`).join(', '),
      )
    }

    // Load persisted stem fingerprints from IndexedDB
    void loadStemFingerprints().then((count) => {
      if (count > 0) {
        console.log(`[shazam] loaded ${count} stem fingerprint(s)`)
      }
    })

    // Initialize active user session from saved default
    const activeSessionId = melodyStore.getActiveSessionId()
    if (activeSessionId === null) {
      const defaultSession = getSession('default')
      if (defaultSession !== undefined) {
        setActiveUserSession(defaultSession)
        melodyStore.setActiveSessionId(defaultSession.id)
      }
    } else {
      const activeSession = getSession(activeSessionId)
      if (activeSession !== undefined) {
        setActiveUserSession(activeSession)
      }
    }

    // Always register the bridge — production code (e.g. LibraryTab Play All)
    // currently relies on `__loadAndPlayMelodyForSession` and `__playSessionSequence`
    // being available. The bridge itself is gated by build mode internally.
    registerE2EBridge({
      appStore,
      melodyStore,
      playbackRuntime,
      audioEngine,
      loadAndPlayMelodyForSession,
      playSessionSequence,
      setPlayMode,
    })

    // Shared preset URL
    if (typeof hasSharedPresetInURL === 'function' && hasSharedPresetInURL()) {
      const sharedData = loadFromURL() as {
        melody: MelodyItem[]
        bpm?: number
        key?: string
        scaleType?: string
        totalBeats?: number
      } | null
      if (sharedData !== null) {
        melodyStore.setMelody(sharedData.melody)
        if (sharedData.bpm !== undefined && sharedData.bpm !== 0) {
          setBpm(sharedData.bpm)
        }
        if (sharedData.key !== undefined && sharedData.key !== '') {
          setKeyName(sharedData.key)
        }
        if (sharedData.scaleType !== undefined && sharedData.scaleType !== '') {
          setScaleType(sharedData.scaleType)
        }
        showNotification('Shared preset loaded from URL', 'info')
        setMelodyOGTags({
          noteCount: sharedData.melody.length,
          bpm: sharedData.bpm,
          key: sharedData.key,
        })
      }
    }

    // Marketing exercise deep-links: /exercises/<slug> (see slug-map.ts). The
    // worker serves index.html for these paths (not_found_handling =
    // single-page-application), so the slug arrives here on a fresh load.
    // Runs after seedDefaultSession() above so scaleId-based slugs resolve.
    const slugMatch = window.location.pathname.match(EXERCISE_SLUG_PATH)
    if (slugMatch) {
      applyExerciseSlug(slugMatch[1])
      // Clean the deep path so a reload/share doesn't re-trigger the launch;
      // the hash router takes over the URL (e.g. #/exercises) from here. The
      // Ear Quiz's drills leave the Ear Lab's own path: at `/` a reload is a
      // first visit to the home document, and the welcome would open. Its hash
      // comes with it, or the router would add that as a second entry, and
      // Back to the quiz's result would take two presses.
      history.replaceState(
        history.state,
        '',
        arrivalEarQuizDoor ? '/ear-lab#/ear-lab' : '/',
      )
    }

    // Saved volume
    const vol = parseInt(storageGet('pp_volume', '80')!, 10)
    setSavedVol(isNaN(vol) ? 80 : vol)

    // Wire runtime events
    setupRuntimeEvents()

    // What Merc's "Show me more" tour drives when he sings through the Sing
    // tab (src/features/practice/sing-demo.ts). Tours are web only.
    provideSingDemoHost(
      IS_NATIVE_BUILD
        ? null
        : {
            audioEngine,
            playbackRuntime,
            onSingTab: () =>
              activeTab() === TAB_SINGING &&
              singingZenLaunch() === null &&
              challengeStageLaunch() === null,
            isPlaying,
            melody: () => melodyStore.items(),
            melodyKind: () => melodyStore.getCurrentKind(),
            tonicMidi: () =>
              freqToMidi(
                keyTonicFreq(keyNameSignal(), melodyStore.getCurrentOctave()),
              ),
            bpm,
            playMode,
            setPlayMode,
            repeatCycles,
            setRepeatCycles,
            currentRepeat,
            setCurrentRepeat,
            spacedRestMode,
            setSpacedRestMode,
            loop: () => ({ enabled: loopEnabled(), a: loopA(), b: loopB() }),
            setLoop: (loop) => {
              setLoopEnabled(loop.enabled)
              setLoopA(loop.a)
              setLoopB(loop.b)
            },
            play: handlePracticePlay,
            reset: () => void resetPlaybackState(),
          },
    )
    onCleanup(() => provideSingDemoHost(null))

    // Accumulate foreground usage time (gates the onboarding survey).
    startUsageTracking()

    // Voice-rest clock. Inert until the user turns it on in settings, but the
    // ticker starts here so it does not need a mount point of its own.
    startPracticeTimer()

    props.onMounted?.()
  })

  // The onboarding survey is shown on real deployments only — never on the
  // local dev server or in E2E (both run on localhost), so it can't block
  // dev work or tests. A dev can force it locally by setting localStorage
  // 'pitchperfect_survey_force' = '1'.
  const surveyEnabledHere = (): boolean => {
    if (typeof window === 'undefined') return false
    try {
      if (localStorage.getItem('pitchperfect_survey_force') === '1') return true
    } catch {
      /* localStorage unavailable — treat as not forced */
    }
    const host = window.location.hostname
    return host !== 'localhost' && host !== '127.0.0.1' && host !== ''
  }

  // True while any guide/tour surface is up: the guide-section dialog, the
  // spotlight walkthrough, the Learn chapter modals, the plan layer (R83), or
  // Merc (a tour, or the showcase after the plan). The survey must never pop
  // over these (it used to occlude a tour started from the welcome screen).
  const tourSurfaceOpen = () =>
    showGuideSelection() ||
    walkthroughActive() ||
    showSelection() ||
    walkthroughModalOpen() ||
    plan.isOpen() ||
    coachBusy()

  // Don't ask for feedback the moment a first-time visitor closes the welcome
  // screen: wait until they have genuinely used the app — enough cumulative
  // foreground time AND enough FINISHED runs — so they have something to say.
  // Thresholds and the rules live in lib/survey-timing.ts so they're testable.
  const surveyForced = (): boolean => {
    try {
      return localStorage.getItem('pitchperfect_survey_force') === '1'
    } catch {
      return false
    }
  }
  const surveyUsageGateMet = () =>
    surveyUsageEarned({
      usageMs: usageMs(),
      completions: completionCount(),
      forced: surveyForced(),
    })

  // Never interrupt someone mid-run. Singing at a modal you can't read is how
  // a survey gets dismissed by reflex — and it's once per browser, so that
  // answer is final. Every signal here is reactive, so the effect re-runs and
  // the prompt lands the moment they stop rather than being lost.
  const practiceInProgress = () =>
    isPlaying() || micActive() || sessionMode() || countIn() > 0

  // Result, summary and celebration modals own the screen after a run — which
  // is exactly when the usage gate tends to open. Queue behind them too.
  const resultSurfaceOpen = () =>
    resultCard() !== null ||
    summaryCard() !== null ||
    celebrationData() !== null ||
    showSessionBrowser() ||
    showShortcutHelp() ||
    showAdminContentStudio() ||
    voiceConstellationOpen() ||
    whatsNew.open() ||
    // Never pop the survey over the sign-in modal, an already-open feedback
    // modal, or the First Light onboarding flow - all surfaces the user is
    // mid-thought in.
    authModalMode() !== null ||
    feedbackSurveyOpen() ||
    flowOpen()

  // Show optional survey after welcome screen is dismissed (once per browser,
  // tracked via the persisted surveySeen flag — same as the welcome screen).
  createEffect(() => {
    if (showWelcome() || surveyChecked()) return
    // Defer while a tour surface is open, a run is in progress, or a result
    // modal owns the screen — the effect re-runs when each clears, so the
    // survey is postponed, never lost.
    if (
      !surveyMomentOk({
        practicing: practiceInProgress(),
        tourOpen: tourSurfaceOpen(),
        modalOpen: resultSurfaceOpen(),
      })
    ) {
      return
    }
    // Defer until real usage: both signals are reactive, so the effect
    // re-runs as time accrues / completions land and the survey shows then.
    if (!surveyUsageGateMet()) return
    setSurveyChecked(true)
    if (!surveyEnabledHere() || surveySeen()) return
    // The survey persists to the cloud, so only prompt once a cloud identity
    // exists. Under lazy provisioning (identities mint on the first WRITE,
    // not at startup) a tokenless visitor here is NORMAL - their finishing
    // run provisions moments later. Re-arm instead of retiring the check so
    // the effect re-tests on the next signal change; without this the
    // session that crossed the usage gate would never be asked at all.
    if (!hasValidToken()) {
      setSurveyChecked(false)
      return
    }
    void import('@/db/services/survey-service').then(({ hasSubmittedSurvey }) =>
      // Show-time snapshot reads by design: the re-arm below re-runs the
      // effect when the tour surfaces close, so tracking isn't needed here.
      // eslint-disable-next-line solid/reactivity
      hasSubmittedSurvey().then((already) => {
        if (already) return
        // Re-check at show time: effects run synchronously on signal writes,
        // so "Take a Tour" dismisses the welcome (running this effect) a tick
        // before the guide dialog opens — and the async check above widens
        // the window further. The same gap lets someone start a run between
        // the gate passing and the modal mounting, so re-test the whole
        // moment, not just tours. Re-arm instead of showing over anything.
        if (
          !surveyMomentOk({
            practicing: practiceInProgress(),
            tourOpen: tourSurfaceOpen(),
            modalOpen: resultSurfaceOpen(),
          })
        ) {
          setSurveyChecked(false)
          return
        }
        setShowSurvey(true)
      }),
    )
  })

  // Hash routing: state → URL syncing is handled by useHashRouter above

  // Shared factory for the Singing pitch canvas: the desktop panel and the
  // mobile stage each call it to create their OWN instance inside their
  // branch (a canvas must never be re-parented across the isPhoneStage() swap —
  // its ResizeObserver binds to the mount-time parent). Engines and playback
  // state live above the branch, so swapping is presentation-only.
  const renderSingingCanvas = () => (
    <PitchCanvas
      melody={activePlaybackItems}
      scale={() => melodyStore.currentScale()}
      totalBeats={totalBeats}
      currentBeat={currentBeat}
      pitchHistory={pitchHistory}
      currentNoteIndex={currentNoteIndex}
      activeNoteIndices={activeNoteIndices}
      isPlaying={isPlaying}
      isPaused={isPaused}
      isScrolling={() => true}
      targetPitch={targetPitch}
      targetPitches={targetPitches}
      livePitch={currentPitch}
      noteAccuracyMap={noteAccuracyMap}
      isRecording={recording.isRecording}
      getWaveform={() => audioEngine?.getWaveformData() ?? null}
      noteResults={noteResults}
      countInBeats={() => countIn()}
      loopA={loopA}
      loopB={loopB}
      loopEnabled={loopEnabled}
      onMoveLoopA={handleMoveLoopA}
      onMoveLoopB={handleMoveLoopB}
    />
  )

  /**
   * The same canvas, wearing the room look (S3 brief §6).
   *
   * The four opt-in props are what make it draw over a photograph instead of
   * over its own plate; the room supplies the history and the axis, because a
   * free run has no transport and its trail is measured in seconds.
   */
  const renderSingingRoomCanvas = (options: SingRoomCanvasOptions) => (
    <PitchCanvas
      melody={options.melody}
      scale={options.scale}
      totalBeats={options.totalBeats}
      currentBeat={options.currentBeat}
      pitchHistory={options.pitchHistory}
      currentNoteIndex={currentNoteIndex}
      activeNoteIndices={activeNoteIndices}
      isPlaying={options.isPlaying}
      isPaused={options.isPaused}
      isScrolling={() => true}
      targetPitch={targetPitch}
      targetPitches={targetPitches}
      livePitch={currentPitch}
      noteResults={noteResults}
      countInBeats={() => countIn()}
      transparent={() => true}
      traceStyle={() => 'spectrum'}
      targetStyle={() => 'line'}
      perNoteBurn={options.perNoteBurn}
      frozen={options.frozen}
      viewWindow={options.viewWindow}
    />
  )

  const zenInitialCenterMidi = (): number => {
    const range = VOCAL_RANGES[vocalRangePreset()]
    return (range.lowMidi + range.highMidi) / 2
  }

  // ============================================================
  // Render
  // ============================================================

  return (
    <PlaybackProvider
      playSessionSequence={playSessionSequence}
      loadAndPlayMelodyForSession={loadAndPlayMelodyForSession}
    >
      <div id="app" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <a
          class="skip-link"
          href="#main-content"
          onClick={(event) => {
            // Under the native build the Rooms tab is the alley, which the
            // shell draws outside <main>: the link goes there instead.
            const target = IS_NATIVE_BUILD ? nativeSkipTarget() : null
            if (target === null) return
            event.preventDefault()
            target.focus()
          }}
        >
          {CONTROL_NAMES.skipToMain}
        </a>
        {/* The opening — MercuryPitch's curtain-up. Sits above the flow
            and the app (z 9500): both mount beneath it and are revealed
            by its fade. Timing contract in the state block above. The
            art rides in when its file lands (the obsidian ground and
            the lockup carry the frame until then); the hint appears
            only when the wait outlives the minimum hold. */}
        {/* Folded out of the native bundle, art and all: see openingDue. */}
        {IS_NATIVE_BUILD ? null : (
          <Show when={opening() !== 'gone'}>
            <div
              class={styles.appOpening}
              classList={{
                [styles.appOpeningLeaving]: opening() === 'fading',
                [styles.appOpeningFirstRun]: firstRunBoot,
              }}
              data-onboarding-flow
              role="status"
              aria-live="polite"
            >
              {/* Wide and tall are separate recompositions, not crops —
                  covering a 9:19.5 phone with the 16:9 plate meant a ~2.2x
                  upscale of the middle quarter, which is what read as
                  mushy. Both tiers are sized so an ordinary screen scales
                  them DOWN. Same wide/tall split as the onboarding sky. */}
              <picture class={styles.appOpeningArtLayer}>
                <source
                  srcset="/opening/first-light-tall.webp"
                  media="(max-aspect-ratio: 1/1)"
                />
                <img
                  class={styles.appOpeningArt}
                  classList={{ [styles.appOpeningArtReady]: openingArtReady() }}
                  src="/opening/first-light-wide.webp"
                  alt=""
                  decoding="async"
                  ref={(el) => {
                    if (el.complete && el.naturalWidth > 0)
                      setOpeningArtReady(true)
                  }}
                  onLoad={() => setOpeningArtReady(true)}
                />
              </picture>
              {/* First light itself, blooming along the horizon — first
                  arrival only, and only once the plate is actually there
                  to bloom over. */}
              <Show when={firstRunBoot && openingArtReady()}>
                <div class={styles.appOpeningBloom} aria-hidden="true" />
              </Show>
              {/* The mark is the shipped brand asset, never a copy pasted
                  into JSX: this opening first went out carrying the
                  superseded pre-meniscus mark because it was hand-inlined.
                  public/brand-mark.svg is the Meniscus v2 master. */}
              <div class={styles.appOpeningLockup}>
                <img
                  class={styles.appOpeningMark}
                  src="/brand-mark.svg"
                  alt=""
                  decoding="async"
                />
                <span class={styles.appOpeningWordmark}>
                  Mercury<span>Pitch</span>
                </span>
              </div>
              <p class={styles.appOpeningHint}>Preparing your first note…</p>
            </div>
          </Show>
        )}
        {/* First Light — the whole first run. A fresh visitor lands
            straight on beat 1; Settings → "Replay the intro" reopens it
            through the same `showWelcome` flag. */}
        {/* Never under the native build, whose first run is the alley
            (S4 decision 10): the ternary folds, so the flow's chunk is not
            in the phone's bundle at all. */}
        {IS_NATIVE_BUILD ? null : (
          <Show when={flowOpen()}>
            <ErrorBoundary
              fallback={() => {
                // A dead chunk (offline, or a deploy swapped the hashed
                // assets) used to take the whole app down with it — and
                // would now also strand the opening backdrop. Give up on the flow
                // for this session only: the seen-flag in localStorage is
                // untouched, so the next visit offers it again. Deferred a
                // tick — these are writes, not render work.
                queueMicrotask(() => {
                  closeOnboarding()
                  setShowWelcome(false)
                })
                return null
              }}
            >
              <FirstLight
                replay={firstLight.replay()}
                onReady={dropOpeningAfterHold}
              />
            </ErrorBoundary>
          </Show>
        )}

        {/* The plan, as a layer over the app; not in the native build. */}
        <PlanLayerMount plan={plan} />
        <OpeningTakeoverMount
          routeSuppressed={takeoverSuppressed}
          welcomeDue={takeoverWelcomeDue}
          whatsNewDue={() => whatsNew.isDue(returningVisitor())}
          announceWhatsNew={() => {
            whatsNew.announceIfNew(returningVisitor())
          }}
          onDecided={() => {
            // The takeover opens its layer through the store it imported, and
            // the host that draws it reads the store only once its own import
            // has landed, a little later. Decided in that gap, the offer's
            // pause would drop for a moment and the offer would be spent under
            // the layer. A failed import settles `ready` as well.
            void plan.ready.then(() => {
              setTakeoverDecided(true)
            })
          }}
        />

        <Show when={whatsNew.open()}>
          <Suspense fallback={null}>
            <WhatsNewPage release={RELEASE_0_9} onClose={whatsNew.close} />
          </Suspense>
        </Show>

        <Show when={voiceConstellationOpen()}>
          <ErrorBoundary
            fallback={() => (
              <VoiceConstellationRouteError onClose={closeVoiceConstellation} />
            )}
          >
            <Suspense
              fallback={
                <VoiceConstellationLoadingShell
                  onClose={closeVoiceConstellation}
                />
              }
            >
              <VoiceConstellationSurface onClose={closeVoiceConstellation} />
            </Suspense>
          </ErrorBoundary>
        </Show>

        {/* Guide Selection dialog */}
        <GuideSelection
          isOpen={showGuideSelection()}
          onClose={closeGuideSelection}
          onStartTour={startGuideTour}
          onOpenPlan={IS_NATIVE_BUILD ? undefined : openPlanFromGuide}
          planAnswered={plan.answered}
        />

        {/* Guide Tour — Interactive spotlight overlay */}
        <Walkthrough />
        {/* What a tour asks before it closes a drill or a stage */}
        <TourScreenHost />

        <Show when={sidebarOpen() === true && labTab() === null}>
          <div class="sidebar-backdrop" onClick={closeSidebar} />
        </Show>

        <Show
          when={
            !focusMode() &&
            singingZenLaunch() === null &&
            challengeStageLaunch() === null
          }
        >
          {/* The native build draws its own chrome. `apps/mercurypitch`'s
              shell owns the bottom rail, the room header and the More sheet,
              so this header (with AppNavTabs inside it) and the web
              BottomTabBar do not mount there. Gated on the BUILD, never on
              the viewport: `isNarrow()` is width and pointer, and a native
              tablet is still the app, not a desktop. The constant folds to a
              literal, so the web bundle keeps the branch and the native one
              drops it outright. */}
          <Show when={labTab() === null && !IS_NATIVE_BUILD}>
            {/* The docked voice pill shares this row with the title, and a
                phone's row is about three hundred pixels wide. While there
                are words to show the title steps aside and the transcript
                takes the room; a few seconds after the last of them the pill
                collapses back to a mic and a cog, and the title returns.
                Narrow only — the pill floats on a desktop and takes nothing
                from this row at all. */}
            <header
              data-voice={
                isNarrow() && voiceControl.hasSomethingToSay()
                  ? 'talking'
                  : undefined
              }
            >
              <div class="header-left">
                <button
                  class="sidebar-toggle-btn"
                  onClick={toggleSidebar}
                  title="Menu"
                  aria-label="Menu"
                >
                  <svg viewBox="0 0 24 24" width="20" height="20">
                    <path
                      fill="currentColor"
                      d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"
                    />
                  </svg>
                </button>
                <button
                  id="app-title"
                  class="logo-btn"
                  onClick={() => void handleTabChange(TAB_SINGING)}
                  title="Go to Practice"
                  aria-label="MercuryPitch: go to Practice"
                >
                  <span class="app-title" role="heading" aria-level="1">
                    MercuryPitch
                  </span>
                </button>
                <Show
                  when={headerPracticeContext()}
                  fallback={<p class="subtitle">Voice Pitch Practice</p>}
                  keyed
                >
                  {/* Dynamic practice context — opens the sidebar controls for
                    the active song/character. Own class (not .subtitle) so it
                    stays visible on mobile. */}
                  {(ctx) => (
                    <button
                      type="button"
                      class="header-melody-context"
                      onClick={() => {
                        setSidebarCollapsed(false)
                        setSidebarOpen(true)
                        if (ctx.tab === TAB_SINGING) {
                          applyPersistedValue('sidebar-character-open', 'true')
                          triggerTargetFocus([
                            'sidebar-character',
                            'sidebar-library',
                          ])
                        } else {
                          triggerTargetFocus('sidebar-library')
                        }
                      }}
                      title={
                        ctx.character != null
                          ? `Now loaded: ${ctx.name} · ${ctx.character} (Click to change)`
                          : `Now loaded: ${ctx.name} (Click to change)`
                      }
                    >
                      <Show
                        when={ctx.tab === TAB_SINGING}
                        fallback={
                          ctx.tab === TAB_PIANO ? (
                            <PianoKeys class="header-melody-glyph" size={18} />
                          ) : (
                            <GuitarGlyph />
                          )
                        }
                      >
                        <img
                          class="header-melody-avatar"
                          src={ctx.avatar}
                          alt=""
                          aria-hidden="true"
                        />
                      </Show>
                      <span class="header-melody-name">{ctx.name}</span>
                      <Show when={ctx.character != null}>
                        <span class="header-melody-char">{ctx.character}</span>
                      </Show>
                    </button>
                  )}
                </Show>
              </div>
              <div class="header-right">
                {/* Current melody indicator pill */}

                {/* Walkthrough Control Button */}
                <WalkthroughControl
                  showOnStart={false}
                  onOpenGuide={openGuideSelection}
                />
              </div>
              {/* Desktop/tablet: top tab bar. On narrow viewports it unmounts
                and BottomTabBar (same #tab-* ids) takes over, so tour
                selectors resolve on whichever bar is actually visible. */}
              <Show when={!isNarrow()}>
                <AppNavTabs
                  activeTab={activeTab}
                  handleTabChange={(tab) => {
                    handleTabChange(tab)
                  }}
                  tabLabel={tabLabel}
                />
              </Show>

              {/* Version + support (Ko-fi) double-pill, pinned to the far
                right of the header row (after the nav tabs) */}
              <div class="header-support">
                {/* On a phone the voice pill lives here, beside the account
                    glyph, rather than floating over the bottom-left corner.
                    Down there it sat on top of whatever the page had put in
                    that corner — in the Ear Lab, the answer console, which
                    paid 46px of a 390px stage to clear it. The header is
                    fixed chrome and occludes nothing. A phone on its side
                    keeps the desktop's top bar, but its corner is the phone
                    stage's controls, so the pill is in the header there too. */}
                <Show when={isPhoneStage()}>
                  <VoiceControlHud
                    controller={voiceControl}
                    onShowCommands={() => setShowVoiceHelp(true)}
                    placement="docked"
                  />
                </Show>
                {/* Renders nothing unless the browser can actually install the
                  app and has not already, so it only ever crowds this row in
                  the one case where it is worth the space. */}
                <InstallAppButton />
                <HeaderAccount />
                <SupportBadge />
              </div>
            </header>

            {/* Mobile primary nav — floating glass bar (self-gates on
                isNarrow; sits under stages/FocusMode by z-scale design). */}
            <BottomTabBar
              activeTab={activeTab}
              handleTabChange={(tab) => {
                handleTabChange(tab)
              }}
              tabLabel={tabLabel}
            />
          </Show>

          {/* Main layout: sidebar + content */}
          <div class={styles.mainLayout} id="main-layout">
            {/* Shared sidebar — with mobile open class. Absent under the
                native shell: its only way in is the header's menu button,
                which does not mount there. */}
            <Show when={labTab() === null && !IS_NATIVE_BUILD}>
              <AppSidebar
                class={sidebarOpen() === true ? 'open' : ''}
                onOctaveShift={handleOctaveShift}
                onOpenScaleBuilder={() => setShowScaleBuilder(true)}
                onOpenGuide={openGuideSelection}
                melody={() => melodyStore.items()}
                currentNoteIndex={currentNoteIndex}
                noteResults={noteResults}
                isPlaying={isPlaying}
                onClose={closeSidebar}
                // Collapse is a desktop-rail concept. On a phone the sidebar is
                // the full-width off-canvas drawer; never apply the collapsed
                // (40px, content-hidden) state there, or a desktop-collapsed
                // preference leaves the mobile drawer stuck as a thin rail.
                // A phone on its side has the drawer too (isPhoneStage, the
                // condition AppSidebar.module.css turns the drawer on by).
                collapsed={
                  (activeTab() === TAB_STUDIO_NIGHT
                    ? !studioSidebarExpanded()
                    : sidebarCollapsed()) && !isPhoneStage()
                }
                onToggleCollapse={() =>
                  activeTab() === TAB_STUDIO_NIGHT
                    ? setStudioSidebarExpanded((prev) => !prev)
                    : setSidebarCollapsed((prev) => !prev)
                }
                onAutoCalibrate={handleAutoCalibrate}
              />
            </Show>

            {/* Tab content */}
            <main class="main-content" id="main-content" tabindex="-1">
              {/* A tab's first visit offers its tour here, floating by the
                  page title over its free room. Tours are web only. */}
              {IS_NATIVE_BUILD ? null : (
                <TourChipHost tab={activeTab} paused={tourOfferPaused} />
              )}
              {/* Phones: the verify-email nudge is a strip here, in the flow,
                  not a pill over the tab bar and the toasts. */}
              <VerifyEmailBanner placement="inline" />
              <Show when={activeTab() === TAB_HOME}>
                <TabErrorBoundary tabName={tabLabel(TAB_HOME)}>
                  {/* The app draws the alley here instead, from its own
                      shell (apps/mercurypitch/src/alley, S4). */}
                  {IS_NATIVE_BUILD ? null : <HomePage />}
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_PATH}>
                <TabErrorBoundary tabName={tabLabel(TAB_PATH)}>
                  <PathPage />
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_PROGRESS}>
                <TabErrorBoundary tabName={tabLabel(TAB_PROGRESS)}>
                  <Suspense fallback={<SkeletonTabContent />}>
                    {/* A ternary, not a <Show>: NATIVE_PROGRESS is a
                        compile-time literal, and only a ternary folds. */}
                    {NATIVE_PROGRESS ? (
                      <NativeProgressPage />
                    ) : (
                      <ProgressRoute />
                    )}
                  </Suspense>
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_SINGING}>
                <TabErrorBoundary tabName={tabLabel(TAB_SINGING)}>
                  {/* Under the native shell the Sing tab IS the Retro
                      Analog Studio: a cover photograph, the shell's room
                      header and transport, and the trace on a transparent
                      canvas over it (S3 brief §2). A ternary rather than a
                      <Show>, because `IS_NATIVE_BUILD` is a compile-time
                      literal and only a ternary folds — a <Show> would keep
                      both rooms' templates in both bundles.

                      Everything below the branch is unchanged: the engines,
                      the playback handlers and the practice controller live
                      in this component, above it. */}
                  {IS_NATIVE_BUILD ? (
                    <SingRoomStage
                      picker={singingPicker}
                      melody={activePlaybackItems}
                      currentBeat={currentBeat}
                      totalBeats={totalBeats}
                      pitchHistory={pitchHistory}
                      currentPitch={currentPitch}
                      targetPitch={targetPitch}
                      subscribeFrames={practice.subscribeFrames}
                      renderCanvas={renderSingingRoomCanvas}
                      micActive={micActive}
                      micLevel={() => practiceEngine.getInputLevel()}
                      startMic={() => practiceEngine.startMic()}
                      stopMic={() => practiceEngine.stopMic()}
                      primeAudio={() => {
                        // Inside the room's own gesture, before its first
                        // await: iOS resumes a context, and promotes the page
                        // out of the silent-switch session, only from one.
                        void activateAudioPlayback(audioEngine).catch(() => {
                          // Not a gesture iOS accepted — the next tap retries.
                        })
                      }}
                      audioRunning={() =>
                        audioEngine.getAudioContext()?.state === 'running'
                      }
                      isPlaying={isPlaying}
                      isPaused={isPaused}
                      onPlay={handlePracticePlay}
                      onPause={handlePause}
                      onResume={handleResume}
                      onStop={handleTransportStop}
                      isCountingIn={() => isCountingIn()}
                      countInBeat={() => countInBeat()}
                      onSessionSkip={handleSessionSkip}
                      onSessionEnd={handleSessionEnd}
                      speed={playbackSpeed}
                      onSpeedChange={setPlaybackSpeed}
                      volume={savedVol}
                      onVolumeChange={(vol) => {
                        setSavedVol(vol)
                        audioEngine?.setVolume(vol / 100)
                      }}
                      metronomeEnabled={() => metronomeEnabled()}
                      onMetronomeToggle={() =>
                        setMetronomeEnabled(metronomeEnabled() === false)
                      }
                      onOctaveShift={handleOctaveShift}
                      onAutoCalibrate={() => {
                        void handleAutoCalibrate()
                      }}
                    />
                  ) : (
                    /* Adaptive swap: purpose-built mobile stage on narrow
                       viewports and on a phone on its side (isPhoneStage),
                       the full desktop panel otherwise. Wider than the
                       breakpoint, a phone on its side got the desktop panel,
                       whose bars and Performance monitor left the notes 8 px
                       at 844x390. Engines & handlers live in this component,
                       above the branch. */
                    <Show
                      when={!isPhoneStage()}
                      fallback={
                        <SingingMobileStage
                          picker={singingPicker}
                          currentBeat={currentBeat}
                          totalBeats={totalBeats}
                          onSeekBeat={handleLoopSeek}
                          renderCanvas={renderSingingCanvas}
                          renderMicHint={() => (
                            <MicInsightHint
                              message={micInsights.message}
                              insight={micInsights.insight}
                              style={{
                                position: 'absolute',
                                top: '10px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                'z-index': '6',
                                'white-space': 'nowrap',
                              }}
                            />
                          )}
                          liveScore={liveScore}
                          targetNoteName={targetNoteName}
                          micActive={micActive}
                          micLevel={() => practiceEngine.getInputLevel()}
                          onMicToggle={() => {
                            void handleMicToggle()
                          }}
                          onOpenZen={() =>
                            openSingingZen({
                              mode: 'monitor',
                              source: 'singing',
                            })
                          }
                          isPlaying={isPlaying}
                          isPaused={isPaused}
                          onPlay={handlePracticePlay}
                          onPause={handlePause}
                          onResume={handleResume}
                          onStop={handleTransportStop}
                          isCountingIn={() => isCountingIn()}
                          countInBeat={() => countInBeat()}
                          playMode={() => playMode()}
                          onPlayModeChange={handlePracticeModeChange}
                          onSessionSkip={handleSessionSkip}
                          onSessionEnd={handleSessionEnd}
                          speed={playbackSpeed}
                          onSpeedChange={setPlaybackSpeed}
                          volume={savedVol}
                          onVolumeChange={(vol) => {
                            setSavedVol(vol)
                            audioEngine?.setVolume(vol / 100)
                          }}
                          metronomeEnabled={() => metronomeEnabled()}
                          onMetronomeToggle={() =>
                            setMetronomeEnabled(metronomeEnabled() === false)
                          }
                          onOctaveShift={handleOctaveShift}
                          onAutoCalibrate={() => {
                            void handleAutoCalibrate()
                          }}
                        />
                      }
                    >
                      {/* Practice panel */}
                      <div id="practice-panel">
                        {/* The status bar sits in flow above the canvas (it also
                          carries the live session/playback state that the old
                          green SessionPlayer banner showed here). */}
                        <div style={{ position: 'relative' }}>
                          <SingingStatusBar
                            keyName={keyNameSignal}
                            scaleType={scaleTypeSignal}
                            melodyName={currentMelodyName}
                            bpm={bpm}
                            currentBeat={currentBeat}
                            isPlaying={isPlaying}
                            picker={singingPicker}
                            currentSong={singingSong}
                            playheadBeat={currentBeat}
                            totalBeats={totalBeats}
                            onSeek={handleLoopSeek}
                            onSessionSkip={handleSessionSkip}
                            onSessionEnd={handleSessionEnd}
                            loopA={loopA}
                            loopB={loopB}
                            loopEnabled={loopEnabled}
                            onMoveLoopA={handleMoveLoopA}
                            onMoveLoopB={handleMoveLoopB}
                          />
                        </div>

                        <PracticeViewToolbar
                          context="Vocal guide"
                          sheetActive={singingSheetView}
                          onViewChange={setSingingSheetView}
                        />

                        <div class={styles.singingWorkspace}>
                          <div
                            id="canvas-container"
                            class={styles.singingStage}
                            ref={singingDropZone.bind}
                          >
                            <Show when={!singingSheetView()}>
                              {/* Below the top-docked control bar, in the empty
                                band above the notes. */}
                              <MicInsightHint
                                message={micInsights.message}
                                insight={micInsights.insight}
                                style={{
                                  position: 'absolute',
                                  top: '68px',
                                  left: '50%',
                                  transform: 'translateX(-50%)',
                                  'z-index': '6',
                                  'white-space': 'nowrap',
                                }}
                              />
                            </Show>
                            <Show
                              when={!singingSheetView()}
                              fallback={
                                <div class={styles.singingSheetSurface}>
                                  <Suspense
                                    fallback={
                                      <div class="sheet-loading">
                                        Preparing notation…
                                      </div>
                                    }
                                  >
                                    <SheetMusicView
                                      melody={activePlaybackItems}
                                      melodyName={currentMelodyName}
                                      musicKey={keyNameSignal}
                                      scaleType={scaleTypeSignal}
                                      currentBeat={currentBeat}
                                      isPlaying={isPlaying}
                                      onSeek={handleLoopSeek}
                                    />
                                  </Suspense>
                                </div>
                              }
                            >
                              {renderSingingCanvas()}
                            </Show>
                            <Show when={singingDropZone.isDragOver()}>
                              <div class={statusBarStyles.dropOverlay}>
                                <span class={statusBarStyles.dropLabel}>
                                  Drop MIDI to load as melody
                                </span>
                              </div>
                            </Show>
                            <ControlOverlay defaultDock="top">
                              <SingingControlBar
                                isPlaying={isPlaying}
                                isPaused={isPaused}
                                onPlay={handlePracticePlay}
                                onPause={handlePause}
                                onResume={handleResume}
                                onStop={handleTransportStop}
                                volume={savedVol}
                                onVolumeChange={(vol) => {
                                  setSavedVol(vol)
                                  audioEngine?.setVolume(vol / 100)
                                }}
                                speed={playbackSpeed()}
                                onSpeedChange={setPlaybackSpeed}
                                metronomeEnabled={() => metronomeEnabled()}
                                onMetronomeToggle={() =>
                                  setMetronomeEnabled(
                                    metronomeEnabled() === false,
                                  )
                                }
                                playMode={() => playMode()}
                                playModeChange={handlePracticeModeChange}
                                practiceCycles={() => repeatCycles()}
                                onCyclesChange={setRepeatCycles}
                                currentCycle={() => currentRepeat()}
                                practiceSubMode={() => practiceSubMode()}
                                onPracticeSubModeChange={setPracticeSubMode}
                                spacedRestMode={spacedRestMode}
                                onSpacedRestModeChange={setSpacedRestMode}
                                isCountingIn={() => isCountingIn()}
                                countInBeat={() => countInBeat()}
                                onMicToggle={() => {
                                  void handleMicToggle()
                                }}
                                onOpenZen={() =>
                                  openSingingZen({
                                    mode: 'monitor',
                                    source: 'singing',
                                  })
                                }
                                loopEnabled={loopEnabled}
                                loopA={loopA}
                                loopB={loopB}
                                onSetLoopA={handleSetLoopA}
                                onSetLoopB={handleSetLoopB}
                                onToggleLoop={handleToggleLoop}
                                onClearLoop={handleClearLoop}
                              />
                            </ControlOverlay>
                          </div>
                          <SingingCanvasHud
                            noteResults={noteResults}
                            pitch={currentPitch}
                            targetNoteName={targetNoteName}
                            liveScore={liveScore}
                            isPlaying={isPlaying}
                          />
                        </div>

                        <PitchAccuracyHeatmap
                          scale={() => melodyStore.currentScale()}
                          onSeekNote={(midi, _name) => {
                            const items = melodyStore.items()
                            const idx = items.findIndex(
                              (item) => item.note.midi === midi,
                            )
                            if (idx >= 0) {
                              playbackRuntime.seekTo(items[idx].startBeat)
                            }
                          }}
                        />

                        <Show when={showHistoryPanel()}>
                          <div id="history-container">
                            <HistoryCanvas
                              frequencyData={frequencyData}
                              waveformData={waveformData}
                              liveScore={liveScore}
                            />
                          </div>
                        </Show>
                      </div>
                    </Show>
                  )}
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_STUDIO_NIGHT}>
                {/* Studio is an experimental feature (constants.ts,
                    isTabAvailable). While it is off the room never mounts
                    and its chunk never loads: the skeleton holds the screen
                    until the owner's switches land or the route guard sends
                    the address Home. Turning it off unmounts the room and
                    leaves its projects in IndexedDB. */}
                <Show
                  when={isTabAvailable(TAB_STUDIO_NIGHT)}
                  fallback={<SkeletonTabContent />}
                >
                  <TabErrorBoundary tabName={tabLabel(TAB_STUDIO_NIGHT)}>
                    <StudioPage />
                  </TabErrorBoundary>
                </Show>
              </Show>

              <Show when={activeTab() === TAB_COMPOSE}>
                <TabErrorBoundary tabName={tabLabel(TAB_COMPOSE)}>
                  {/* Compose is the precision piano-roll editor — a desktop-
                      first surface (decision D4). Keep it usable on a phone,
                      and say so once, as a dismissible toast (see the effect by
                      composeHintShown). It was a banner in the flow, which spent
                      permanent vertical space on the screen with the least of it
                      to repeat something you cannot act on twice. */}
                  <Show
                    when={isNarrow()}
                    fallback={
                      <div class={styles.composeToolbarOuter}>
                        <div class={styles.composeToolbar}>
                          {/* Column 1 wraps the identity + the view tabs so the
                          toolbar keeps exactly three grid children and
                          data-tour="compose.editor" stays on the tablist. */}
                          <div class={styles.editorLeft}>
                            <div
                              class={styles.composeIdentity}
                              data-testid="compose-melody-name"
                              title={currentMelodyName() ?? 'No melody loaded'}
                            >
                              <span class={styles.composeIdentityIcon}>
                                <MusicNote />
                              </span>
                              <span class={styles.composeIdentityName}>
                                {currentMelodyName() ?? 'Untitled'}
                              </span>
                            </div>
                            <div
                              class={styles.editorTabs}
                              role="tablist"
                              aria-label="Editor view"
                              data-tour="compose.editor"
                            >
                              <button
                                type="button"
                                role="tab"
                                class={styles.editorTab}
                                classList={{
                                  [styles.editorTabActive]:
                                    editorView() === 'piano-roll',
                                }}
                                aria-selected={editorView() === 'piano-roll'}
                                data-testid="view-piano-roll"
                                onClick={() => setEditorView('piano-roll')}
                                title="Piano Roll"
                              >
                                <MusicBoard /> Piano Roll
                              </button>
                              <button
                                type="button"
                                role="tab"
                                class={styles.editorTab}
                                classList={{
                                  [styles.editorTabActive]:
                                    editorView() === 'sheet-music',
                                }}
                                aria-selected={editorView() === 'sheet-music'}
                                data-testid="view-sheet-music"
                                onClick={() => setEditorView('sheet-music')}
                                title="Sheet Music"
                              >
                                <Music /> Sheet Music
                              </button>
                              <button
                                type="button"
                                role="tab"
                                class={styles.editorTab}
                                classList={{
                                  [styles.editorTabActive]:
                                    editorView() === 'split',
                                }}
                                aria-selected={editorView() === 'split'}
                                data-testid="view-split"
                                onClick={() => setEditorView('split')}
                                title="Split piano roll and sheet music"
                              >
                                <Split /> Split
                              </button>
                              <button
                                type="button"
                                role="tab"
                                class={styles.editorTab}
                                classList={{
                                  [styles.editorTabActive]:
                                    editorView() === 'session-editor',
                                }}
                                aria-selected={
                                  editorView() === 'session-editor'
                                }
                                data-testid="view-session-editor"
                                onClick={() => setEditorView('session-editor')}
                                title="Session Editor"
                              >
                                <SlidersHorizontal /> Session Editor
                              </button>
                            </div>
                          </div>

                          <ControlOverlay static inline idPrefix="compose">
                            {composeControls()}
                          </ControlOverlay>

                          <div
                            class={styles.kindToggle}
                            role="tablist"
                            aria-label="Compose mode"
                            data-tour="compose.kind"
                          >
                            <button
                              type="button"
                              role="tab"
                              class={styles.editorTab}
                              classList={{
                                [styles.editorTabActive]:
                                  melodyStore.getCurrentKind() === 'melody',
                              }}
                              aria-selected={
                                melodyStore.getCurrentKind() === 'melody'
                              }
                              data-testid="compose-kind-melody"
                              onClick={() =>
                                melodyStore.setMelodyKind('melody')
                              }
                              title="Melody preset: pitched note rows"
                            >
                              <MusicNote /> Melody
                            </button>
                            <button
                              type="button"
                              role="tab"
                              class={styles.editorTab}
                              classList={{
                                [styles.editorTabActive]:
                                  melodyStore.getCurrentKind() === 'drums',
                              }}
                              aria-selected={
                                melodyStore.getCurrentKind() === 'drums'
                              }
                              data-testid="compose-kind-drums"
                              onClick={() => melodyStore.setMelodyKind('drums')}
                              title="Drum preset: GM drum lanes with synthesized kit sounds"
                            >
                              <Drum /> Drums
                            </button>
                          </div>
                        </div>
                      </div>
                    }
                  >
                    <ComposeMobileToolbar
                      melodyName={currentMelodyName}
                      editorView={editorView}
                      onSelectView={setEditorView}
                      kind={() => melodyStore.getCurrentKind()}
                      onSelectKind={(k) => melodyStore.setMelodyKind(k)}
                      isPlaying={editorIsPlaying}
                      isPaused={editorIsPaused}
                      onPlay={() => void handleEditorPlay()}
                      onPause={handleEditorPause}
                      onResume={handleEditorResume}
                      controls={composeControls()}
                      views={COMPOSE_VIEWS}
                    />
                  </Show>

                  <Show when={editorView() === 'session-editor'}>
                    <div class={styles.sessionEditorContainer}>
                      <Suspense fallback={<SkeletonTabContent />}>
                        <SessionEditor />
                      </Suspense>
                    </div>
                  </Show>

                  <Show when={editorView() === 'sheet-music'}>
                    <div class={styles.sheetMusicEditorContainer}>
                      <Suspense
                        fallback={
                          <div class="sheet-loading">Preparing notation…</div>
                        }
                      >
                        <SheetMusicView
                          melody={() => melodyStore.items()}
                          melodyName={currentMelodyName}
                          musicKey={keyNameSignal}
                          scaleType={scaleTypeSignal}
                          currentBeat={currentBeat}
                          isPlaying={editorIsPlaying}
                          onSeek={handleLoopSeek}
                          scale={() => melodyStore.currentScale()}
                          onMelodyChange={updateComposeMelody}
                        />
                      </Suspense>
                    </div>
                  </Show>

                  {/* Editor playhead is rendered by the piano-roll itself
                  on its internal ruler/grid canvases via
                  drawRulerWithPlayhead / drawGridWithPlayhead.  See
                  PianoRollCanvas + PianoRollEditor.setRemoteBeat. */}
                  <Show
                    when={
                      editorView() === 'piano-roll' || editorView() === 'split'
                    }
                  >
                    <div
                      class={styles.rollStack}
                      classList={{
                        [styles.rollStackSplit]: editorView() === 'split',
                      }}
                    >
                      <Show when={recording.pendingTake() !== null}>
                        <ComposeTakeReview
                          amount={reviewAmount}
                          onAmount={setReviewAmount}
                          nudgeMs={reviewNudgeMs}
                          onNudgeMs={setReviewNudgeMs}
                          compensatedMs={micLatencyMs}
                          noteCount={() => reviewMelody().length}
                          onCommit={commitTake}
                          onDiscard={recording.discardTake}
                        />
                      </Show>
                      <PianoRollCanvas
                        melody={() => melodyStore.items()}
                        previewMelody={previewMelody}
                        liveMidi={recording.liveMidi}
                        isRecording={recording.isRecording}
                        onEditorReady={setEditorApi}
                        scale={() => melodyStore.currentScale()}
                        kind={() => melodyStore.getCurrentKind()}
                        scaleType={() => scaleTypeSignal()}
                        bpm={() => bpm()}
                        totalBeats={composeTotalBeats}
                        playbackState={editorPlaybackState}
                        currentNoteIndex={() => melodyStore.currentNoteIndex()}
                        currentBeat={currentBeat}
                        countInBeats={() => countIn()}
                        loopA={loopA}
                        loopB={loopB}
                        loopEnabled={loopEnabled}
                        onMoveLoopA={handleMoveLoopA}
                        onMoveLoopB={handleMoveLoopB}
                        isPlaying={editorIsPlaying}
                        isPaused={editorIsPaused}
                        isScrolling={() => false}
                        targetPitch={() => null}
                        noteAccuracyMap={() => new Map()}
                        onMelodyChange={updateComposeMelody}
                        onMelodyImport={(melody, name, importedBpm) => {
                          editorController.applyImportedMelody(
                            melody,
                            name,
                            importedBpm,
                          )
                        }}
                        onInstrumentChange={(instrument) => {
                          // Update three things at once:
                          //   1. App's primary AudioEngine (used during practice
                          //      playback).
                          //   2. The piano-roll's secondary AudioEngine (used
                          //      for in-editor preview clicks). Without this
                          //      fanout via the audioRegistry, changing the
                          //      instrument dropdown wouldn't audibly affect
                          //      the editor's playback because the secondary
                          //      engine kept its default 'sine' instrument.
                          //   3. The global `instrument` signal so EngineContext's
                          //      reactive createEffect can re-sync any future
                          //      engine that's registered later.
                          audioEngine.setInstrument(
                            instrument as InstrumentType,
                          )
                          audioRegistry.setInstrumentAll(
                            instrument as InstrumentType,
                          )
                          setInstrument(instrument as InstrumentType)
                        }}
                        onPlaybackStateChange={(_state) => {
                          // editor playback state owned by playbackController now
                        }}
                        getWaveform={() =>
                          audioEngine?.getWaveformData() ?? null
                        }
                      />
                      <Show when={editorView() === 'split'}>
                        <div
                          class={styles.sheetSplitStrip}
                          data-testid="sheet-split-strip"
                        >
                          <Suspense
                            fallback={
                              <div class="sheet-loading">
                                Preparing notation…
                              </div>
                            }
                          >
                            <SheetMusicView
                              melody={() => melodyStore.items()}
                              melodyName={currentMelodyName}
                              musicKey={keyNameSignal}
                              scaleType={scaleTypeSignal}
                              currentBeat={currentBeat}
                              isPlaying={editorIsPlaying}
                              onSeek={handleLoopSeek}
                              scale={() => melodyStore.currentScale()}
                              onMelodyChange={updateComposeMelody}
                            />
                          </Suspense>
                        </div>
                      </Show>
                    </div>
                  </Show>
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_ANALYSIS}>
                <TabErrorBoundary tabName={tabLabel(TAB_ANALYSIS)}>
                  <AnalysisPage />
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_VOICE_HISTORY}>
                <TabErrorBoundary tabName={tabLabel(TAB_VOICE_HISTORY)}>
                  <VoiceHistoryPage
                    draftTitle={voiceHistoryDraftTitle()}
                    onDraftTitleChange={setVoiceHistoryDraftTitle}
                    onLeaveRequestReady={(request) => {
                      requestVoiceHistoryLeave = request
                    }}
                  />
                </TabErrorBoundary>
              </Show>

              {/* Hidden Lab surface — five hash routes (#lab / #pitch-test /
                  #pitch-algo / #lab-transcribe / #lab-diff); LabPage verifies
                  supporter access. */}
              <Show when={labTab() !== null}>
                <TabErrorBoundary tabName={tabLabel(TAB_LAB)}>
                  <LabPage initialTab={labTab()!} />
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_JAM}>
                <TabErrorBoundary tabName={tabLabel(TAB_JAM)}>
                  <JamPage />
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_COMMUNITY}>
                <TabErrorBoundary tabName={tabLabel(TAB_COMMUNITY)}>
                  <CommunityPage />
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_LEADERBOARD}>
                <TabErrorBoundary tabName={tabLabel(TAB_LEADERBOARD)}>
                  <LeaderboardPage />
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_CHALLENGES}>
                <TabErrorBoundary tabName={tabLabel(TAB_CHALLENGES)}>
                  <ChallengesPage />
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_EXERCISES}>
                <TabErrorBoundary tabName={tabLabel(TAB_EXERCISES)}>
                  <ExercisesPage
                    subscribeFrames={practice.subscribeFrames}
                    selectedExercise={selectedExercise}
                    autoStartExercise={autoStartExercise}
                    onSelect={(type) => {
                      // A card: a fresh way in, whatever the tab held.
                      exerciseEntered()
                      setSelectedExercise(type)
                    }}
                    onQuickStart={handleQuickStart}
                    onBack={clearExercise}
                    onOpenZen={() =>
                      openSingingZen({
                        mode: 'exercise',
                        exerciseId: 'major-scale-ascending',
                        source: 'exercises',
                      })
                    }
                  />
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_EAR_LAB}>
                <TabErrorBoundary tabName={tabLabel(TAB_EAR_LAB)}>
                  <EarLabPage />
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_SETTINGS}>
                <TabErrorBoundary tabName={tabLabel(TAB_SETTINGS)}>
                  {/* The native app's Settings is the shell's own pushed
                      screen, and the web panel's links out, install hints
                      and badge have no place in a store binary (S6). The
                      constant folds, so the panel leaves that bundle. */}
                  {IS_NATIVE_BUILD ? null : <SettingsPage />}
                </TabErrorBoundary>
              </Show>

              <Show when={activeTab() === TAB_KARAOKE}>
                <TabErrorBoundary tabName={tabLabel(TAB_KARAOKE)}>
                  {IS_NATIVE_BUILD ? (
                    <NativeKaraokeRoom />
                  ) : (
                    <KaraokePage
                      initialView={initialUvrView}
                      initialSessionId={initialUvrSessionId}
                      onSessionChange={setActiveUvrSessionId}
                      onViewChange={setActiveUvrView}
                    />
                  )}
                </TabErrorBoundary>
              </Show>
              {/* A ternary, not a Show, as above: PIANO_GUITAR is a
                  compile-time constant, so a phone build without the two
                  rooms carries neither page. */}
              {PIANO_GUITAR ? (
                <>
                  <Show when={activeTab() === TAB_PIANO}>
                    <TabErrorBoundary tabName={tabLabel(TAB_PIANO)}>
                      {IS_NATIVE_BUILD ? (
                        <NativePianoRoom />
                      ) : (
                        <PianoPage
                          fallingNotes={fallingNotes}
                          performance={pianoPerformance}
                          volume={savedVol}
                          onVolumeChange={(vol) => {
                            setSavedVol(vol)
                            audioEngine?.setVolume(vol / 100)
                          }}
                          loopEnabled={loopEnabled}
                          loopA={loopA}
                          loopB={loopB}
                          onSetLoopA={handleSetLoopA}
                          onSetLoopB={handleSetLoopB}
                          onToggleLoop={handleToggleLoop}
                          onClearLoop={handleClearLoop}
                          onMoveLoopA={handleMoveLoopA}
                          onMoveLoopB={handleMoveLoopB}
                          onSeek={handleLoopSeek}
                        />
                      )}
                    </TabErrorBoundary>
                  </Show>
                  <Show when={activeTab() === TAB_GUITAR}>
                    <TabErrorBoundary tabName={tabLabel(TAB_GUITAR)}>
                      {IS_NATIVE_BUILD ? (
                        <NativeGuitarRoom />
                      ) : (
                        <GuitarPage volume={savedVol} setVolume={setSavedVol} />
                      )}
                    </TabErrorBoundary>
                  </Show>
                </>
              ) : null}
            </main>
          </div>
        </Show>

        <Show
          when={
            focusMode() &&
            singingZenLaunch() === null &&
            challengeStageLaunch() === null
          }
        >
          <FocusMode
            melody={activePlaybackItems}
            isPlaying={isPlaying}
            isPaused={isPaused}
            currentPitch={currentPitch}
            pitchHistory={pitchHistory}
            noteResults={noteResults}
            practiceResult={practiceResult}
            liveScore={liveScore}
            countInBeat={countInBeat}
            isCountingIn={isCountingIn}
            currentBeat={currentBeat}
            currentNoteIndex={currentNoteIndex}
            onPlay={handlePlay}
            onPause={handlePause}
            onResume={handleResume}
            onStop={handleReset}
          />
        </Show>

        <Show when={singingZenLaunch()} keyed>
          {(launch) => (
            <Suspense>
              <ZenPitchStage
                {...(launch.mode === 'exercise'
                  ? launch.exerciseDefinition !== undefined
                    ? { initialExerciseDefinition: launch.exerciseDefinition }
                    : {
                        initialExerciseId: launch.exerciseId,
                        ...(launch.exerciseVersion === undefined
                          ? {}
                          : {
                              initialExerciseVersion: launch.exerciseVersion,
                            }),
                      }
                  : {})}
                subscribeFrames={practice.subscribeFrames}
                micActive={micActive}
                startMic={() => practiceEngine.startMic()}
                stopMic={() => practiceEngine.stopMic()}
                initialCenterMidi={zenInitialCenterMidi()}
                octaveShiftFor={(low, high) =>
                  octaveShiftIntoRange(low, high, vocalRangePreset())
                }
                onClose={closeSingingZen}
              />
            </Suspense>
          )}
        </Show>

        <Show when={challengeStageLaunch()} keyed>
          {(launch) => (
            <Suspense>
              <ChallengeStage
                launch={launch}
                subscribeFrames={practice.subscribeFrames}
                micActive={micActive}
                micError={micError}
                getMicLevel={() => practiceEngine.getInputLevel()}
                isDetecting={() => (currentPitch()?.frequency ?? 0) > 0}
                startMic={() => practiceEngine.startMic()}
                stopMic={() => practiceEngine.stopMic()}
                playTone={(frequency, duration) =>
                  audioEngine.playTone(frequency, duration)
                }
                stopTone={() => audioEngine.stopTone()}
                onClose={closeChallengeStage}
              />
            </Suspense>
          )}
        </Show>

        <Suspense>
          <ChallengeResultCard />
        </Suspense>

        {/* The run's result card, the website's alone: its setting comes to a
            phone with the account, and the Sing room says how a take went in
            a sheet of its own. */}
        {IS_NATIVE_BUILD ? null : (
          <Show when={resultCard() !== null}>
            <div class={styles.overlay} onClick={closeScoreOverlay}>
              <div
                id="score-card"
                onClick={(e) => {
                  e.stopPropagation()
                }}
              >
                <button class={styles.overlayClose} onClick={closeScoreOverlay}>
                  &times;
                </button>
                <h2 id="score-title">Run Complete!</h2>
                <div id="score-grade" class={scoreGrade()}>
                  {scoreLabel()}
                </div>
                <div id="score-pct">{practiceResult()!.score}%</div>
                <div id="score-detail">
                  {practiceResult()!.noteCount} notes ·{' '}
                  {practiceResult()!.avgCents.toFixed(1)}¢ avg
                </div>
                <div id="score-stats">
                  <div class={styles.scoreStatPerfect}>
                    <div class={styles.scoreStatValue}>
                      {
                        (noteResults() ?? []).filter(
                          (r) => r.rating === 'perfect',
                        ).length
                      }
                    </div>
                    <div class={styles.scoreStatLabel}>Perfect</div>
                  </div>
                  <div class={styles.scoreStatExcellent}>
                    <div class={styles.scoreStatValue}>
                      {
                        (noteResults() ?? []).filter(
                          (r) => r.rating === 'excellent',
                        ).length
                      }
                    </div>
                    <div class={styles.scoreStatLabel}>Excellent</div>
                  </div>
                  <div class={styles.scoreStatGood}>
                    <div class={styles.scoreStatValue}>
                      {
                        (noteResults() ?? []).filter((r) => r.rating === 'good')
                          .length
                      }
                    </div>
                    <div class={styles.scoreStatLabel}>Good</div>
                  </div>
                  <div class={styles.scoreStatOkay}>
                    <div class={styles.scoreStatValue}>
                      {
                        (noteResults() ?? []).filter((r) => r.rating === 'okay')
                          .length
                      }
                    </div>
                    <div class={styles.scoreStatLabel}>Okay</div>
                  </div>
                  <div class={styles.scoreStatOff}>
                    <div class={styles.scoreStatValue}>
                      {
                        (noteResults() ?? []).filter((r) => r.rating === 'off')
                          .length
                      }
                    </div>
                    <div class={styles.scoreStatLabel}>Off</div>
                  </div>
                </div>
                <div id="score-actions">
                  <button
                    class={[styles.overlayBtn, 'primary'].join(' ')}
                    onClick={() => {
                      closeScoreOverlay()
                      handleReset()
                      handlePlay()
                    }}
                    aria-label="Try again"
                    title="Try again"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <polyline points="1 4 1 10 7 10" />
                      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                    </svg>{' '}
                    Try Again
                  </button>
                  <button
                    class={styles.overlayBtn}
                    onClick={closeScoreOverlay}
                    aria-label="Close"
                    title="Close"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>{' '}
                    Close
                  </button>
                </div>

                <Show when={getSessionHistory().length > 0}>
                  <div id="score-history">
                    <h3 class={styles.historyTitle}>Recent Progress</h3>
                    <div class={styles.historyChart}>
                      <For each={getSessionHistory().slice(0, 10)}>
                        {(session) => (
                          <div
                            class={styles.historyBar}
                            style={{ height: `${session.score}%` }}
                            title={`Score: ${session.score}%`}
                          />
                        )}
                      </For>
                    </div>
                    {/* Practice Intelligence trend insights */}
                    {(() => {
                      const scores = getRecentScores(20)
                      if (scores.length < 1) return null
                      const stats = computePracticeStats()
                      const improvement = computeImprovementRate()
                      const report = generateWeaknessReport()
                      return (
                        <div class={styles.trendSection}>
                          <div class={styles.trendSparkline}>
                            <SparklineChart
                              data={scores}
                              width={180}
                              height={36}
                            />
                          </div>
                          <div class={styles.trendStats}>
                            <span>
                              {stats.sessionsThisWeek} session
                              {stats.sessionsThisWeek !== 1 ? 's' : ''} this
                              week · {stats.overallAvg}% avg
                            </span>
                            {improvement !== null && (
                              <span
                                classList={{
                                  [styles.trendUp]: improvement > 0,
                                  [styles.trendDown]: improvement < 0,
                                }}
                              >
                                {improvement > 0
                                  ? '↑'
                                  : improvement < 0
                                    ? '↓'
                                    : '→'}{' '}
                                {Math.abs(improvement).toFixed(1)} pts/week
                              </span>
                            )}
                          </div>
                          {report.weakPitches.length > 0 && (
                            <div class={styles.weakNoteRow}>
                              <For each={report.weakPitches.slice(0, 3)}>
                                {(p) => (
                                  <span
                                    class={styles.weakNoteBadge}
                                    title={`${p.avgDeviation}¢ avg deviation`}
                                  >
                                    {p.noteName} {p.avgDeviation}¢
                                  </span>
                                )}
                              </For>
                            </div>
                          )}
                        </div>
                      )
                    })()}
                  </div>
                </Show>
              </div>
            </div>
          </Show>
        )}

        <ScaleBuilder
          isOpen={showScaleBuilder()}
          onClose={() => setShowScaleBuilder(false)}
        />

        {IS_NATIVE_BUILD ? null : (
          <Show when={summaryCard() !== null}>
            <div class={styles.overlay} onClick={() => setSessionSummary(null)}>
              <div
                id="session-summary-card"
                onClick={(e) => {
                  e.stopPropagation()
                }}
              >
                <button
                  class={styles.overlayClose}
                  onClick={() => setSessionSummary(null)}
                >
                  &times;
                </button>
                <h2>Session Complete!</h2>
                <p id="session-summary-name">{sessionSummary()!.name}</p>
                <div id="session-summary-score">{sessionSummary()!.score}%</div>
                <div id="session-summary-items">
                  {sessionSummary()!.items} items completed
                </div>
                <div id="score-actions">
                  <button
                    class={[styles.overlayBtn, 'primary'].join(' ')}
                    onClick={() => {
                      setSessionSummary(null)
                      showSessionPresetsLibrary()
                    }}
                  >
                    New Session
                  </button>
                  <button
                    class={styles.overlayBtn}
                    onClick={() => setSessionSummary(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </Show>
        )}

        <Show when={showAdminContentStudio()}>
          <Suspense>
            <AdminContentStudio
              section={adminContentSection()}
              onNavigate={(section) => {
                if (requestAdminContentSection(section)) {
                  navigateTo({ type: 'admin', section })
                }
              }}
              onClose={requestCloseAdminContentStudio}
            />
          </Suspense>
        </Show>

        {/* keyed: a new reset link while the page is open restarts its
            state machine with the fresh token */}
        <Show when={resetPasswordView()} keyed>
          {(view) => (
            <Suspense>
              <ResetPasswordPage
                token={view.token}
                onClose={() => setResetPasswordView(null)}
              />
            </Suspense>
          )}
        </Show>

        {/* The native app signs in through the shell's own sheet
            (openAuthModal hands it there), so the web dialog, with the
            television's phone row, leaves that bundle (S6, D2). */}
        {IS_NATIVE_BUILD ? null : <AuthModal adoptsGoogleSignup />}
        {/* Report or block a singer, from any board that names one. The
            native shell mounts its own, under its own sign-in sheet. */}
        {IS_NATIVE_BUILD ? null : (
          <SingerSheetHost onSignIn={() => openAuthModal('login')} />
        )}
        {/* The phone's half of signing a TV in. Beside AuthModal because
            a signed-out phone that scanned the code has to sign in first,
            and then come back to the same request. */}
        <DeviceLinkModal />
        {/* Follows a sign-in, so it lives beside the dialog that starts
            one — and outside it, because Google's is a full-page redirect
            and the dialog is gone by the time the account is held. */}
        <LocalProgressNotice />

        {/* A superseded or blocked database breaks every surface at once,
            so the explanation belongs to the shell rather than to whichever
            spinner the visitor happens to be watching. */}
        <DatabaseLifecycleNotice />

        {/* The native shell draws the same notices as its own pill under
            the status bar (src/components/notice-pill/NoticePill.tsx). */}
        {IS_NATIVE_BUILD ? null : <Notifications />}
        {/* The sync dialog and its corner chip outlive any tab — a
            transfer must survive the panel that started it
            (REQ-SYNC-030), so they mount in the shell. */}
        <SyncHost />
        {/* Follows the mic, not the tab, so it belongs to the shell too. */}
        <PracticeTimerPill />
        {/* Shares the bottom-left corner with the timer pill and raises
            itself above it when both are visible.
            A phone puts the pill in the header instead — see `header-support`
            above — because down here it covers the bottom of whatever page is
            open. The lab surfaces render no header at all, so there it is
            still the only place the pill can be, on any width. The native
            app mounts it nowhere (hud-placement.ts). */}
        <Show
          when={bottomHudVisible({
            native: IS_NATIVE_BUILD,
            labOpen: labTab() !== null,
            narrow: isPhoneStage(),
            headerHidden:
              focusMode() ||
              singingZenLaunch() !== null ||
              challengeStageLaunch() !== null,
            voiceEnabled: voiceControl.enabled(),
          })}
        >
          <VoiceControlHud
            controller={voiceControl}
            onShowCommands={() => setShowVoiceHelp(true)}
          />
        </Show>
        <Show when={showVoiceHelp()}>
          <VoiceCommandsOverlay close={() => setShowVoiceHelp(false)} />
        </Show>
        <Show when={roomDoorFor()} keyed>
          {(instrument) => (
            <InstrumentRoomDoor
              instrument={instrument}
              onDismiss={() => setRoomDoorFor(null)}
              onChoose={(choice, remember) => {
                setRoomDoorFor(null)
                // Unticked leaves 'ask' in place, so the door opens again next
                // time. That is the whole meaning of the tick, and the reason
                // the stored value is a third state rather than a flag.
                if (remember) setRoomChoice(instrument, choice)
                const tab = instrument === 'piano' ? TAB_PIANO : TAB_GUITAR
                // Re-asked here, not just before the door opened: answering it
                // takes as long as it takes, and a take can start saving in
                // that time. Night is a full page navigation, so it is the
                // answer that most needs the veto.
                requestActiveTabChange(tab, (accepted) => {
                  if (!accepted) return
                  if (choice === 'night') openNight(instrument)
                  else setActiveTab(tab)
                })
              }}
            />
          )}
        </Show>
        {/* Mounting IS opening: the stage's engine spins up with the
            component and releases the mic on unmount. */}
        <Show when={mercurySingOpen()}>
          <MercurySingStage />
        </Show>
        {/* Device-level, so it lives here rather than on any one mic page. */}
        <MicHandoffPrompt />
        <VerifyEmailBanner placement="floating" />

        <Show when={isLibraryModalOpenSignal()}>
          <LibraryModal
            isOpen={true}
            close={() => hideLibrary()}
            onPlayMelody={handlePlayMelodyFromModal}
          />
        </Show>

        <Show when={isSessionLibraryModalOpenSignal()}>
          <SessionLibraryModal
            isOpen={true}
            close={() => hideSessionLibrary()}
          />
        </Show>

        <Show when={showSessionBrowser()}>
          <Suspense fallback={<SkeletonTabContent />}>
            <SessionBrowser
              onClose={hideSessionPresetsLibrary}
              onStartSession={(template) => {
                const practiceSess =
                  getSession(template.id) ?? templateToSession(template)
                setActiveUserSession(practiceSess)
                playSessionSequence([])
                hideSessionPresetsLibrary()
              }}
            />
          </Suspense>
        </Show>

        <SessionCelebration
          data={celebrationData()}
          onClose={dismissCelebration}
        />

        {/* The website's keys, voice control's among them: "?" opens nothing in
            the app (useKeyboardShortcuts.ts). */}
        {IS_NATIVE_BUILD ? null : (
          <Show when={showShortcutHelp()}>
            <KeyboardShortcutOverlay
              onClose={() => setShowShortcutHelp(false)}
            />
          </Show>
        )}

        <Show when={showSurvey()}>
          <UserSurveyModal
            mode="onboarding"
            onClose={() => {
              dismissSurvey()
              setShowSurvey(false)
            }}
          />
        </Show>

        {/* User-opened feedback. Separate from the one-shot prompt above: it
            must not mark the survey "seen", or opening it once would cancel
            an onboarding prompt the user never actually saw. */}
        <Show when={feedbackSurveyOpen()}>
          <UserSurveyModal mode="feedback" onClose={closeFeedbackSurvey} />
        </Show>
      </div>
    </PlaybackProvider>
  )
}

export const App: Component<AppProps> = (props) => {
  return (
    <AppErrorBoundary>
      <EngineProvider>
        <GuitarProvider>
          <AppShell {...props} />
        </GuitarProvider>
        <CrashModal />
      </EngineProvider>
    </AppErrorBoundary>
  )
}
