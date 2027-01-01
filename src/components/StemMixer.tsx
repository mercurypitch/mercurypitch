// ============================================================
// StemMixer — Play separated stems with volume control & pitch viz
// ============================================================

import type { Accessor, Component, JSX } from 'solid-js'
import { batch, createEffect, createMemo, createSignal, on, onCleanup, onMount, Show, untrack, } from 'solid-js'
import type { UvrStemType } from '@/db/entities'
import { recordActivity as recordUserActivity } from '@/db/services/user-activity-service'
import { getStemBlobUrl, listStemTypes } from '@/db/services/uvr-service'
import { DEMO_SESSION_ID } from '@/features/karaoke-night/demo-song'
import { KARAOKE_STAGE_ALPHA, loadKaraokeStageAlpha, persistKaraokeStageAlpha, } from '@/features/karaoke-night/stage-transparency'
import { useMicInsights } from '@/features/mic-feedback/useMicInsights'
import type { NightMusicSessionGuard } from '@/features/play-along/night-music-import'
import { shouldPreloadWhisper } from '@/features/stem-mixer/eager-whisper'
import { consumeKaraokeAutoplayIntent, isStandaloneKaraokeSurface, } from '@/features/stem-mixer/karaoke-launch-intent'
import { hasSavedGenProgress } from '@/features/stem-mixer/lrc-gen-progress'
import { clampOverviewWindow } from '@/features/stem-mixer/overview-mapping'
import type { PlayAlongPreset, PlayAlongStemKey, } from '@/features/stem-mixer/play-along'
import { setStemVolume, stemMixHasSolo, stemTrackIsAudible, stemTrackOutputLevel, toggleStemMute, toggleStemSolo, } from '@/features/stem-mixer/stem-mix-state'
import { createStemMixerVoiceCommands } from '@/features/stem-mixer/stem-mixer-voice-commands'
import { analysableBuffer } from '@/features/stem-mixer/stem-peak-envelope'
import type { StemStream } from '@/features/stem-mixer/stem-stream-source'
import type { StemLoadPhase } from '@/features/stem-mixer/useStemMixerAudioController'
import { useStemMixerAudioController } from '@/features/stem-mixer/useStemMixerAudioController'
import { useStemMixerCanvasController } from '@/features/stem-mixer/useStemMixerCanvasController'
import { createFindMyKeyNotices, songMelody, useStemMixerKeyController, useStemMixerKeyView, } from '@/features/stem-mixer/useStemMixerKeyController'
import { useStemMixerLayoutController } from '@/features/stem-mixer/useStemMixerLayoutController'
import { useStemMixerLyricsController } from '@/features/stem-mixer/useStemMixerLyricsController'
import { useStemMixerMelodyAuditionController } from '@/features/stem-mixer/useStemMixerMelodyAuditionController'
import { useStemMixerMicController } from '@/features/stem-mixer/useStemMixerMicController'
import { useStemMixerPitchAnalysisController } from '@/features/stem-mixer/useStemMixerPitchAnalysisController'
import { useStemMixerVocalLyricsController } from '@/features/stem-mixer/useStemMixerVocalLyricsController'
import { autoAdvanceTarget, nextSessionId, orderedLibrarySessions, playlistEndAction, prevSessionId, } from '@/features/stem-mixer/zen-navigation'
import { TAB_KARAOKE } from '@/features/tabs/constants'
import { registerMusicPlayingSource, registerVoiceCommands, } from '@/features/voice-control/voice-command-registry'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { useBackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import { createBlobUrlOwner, revokeBlobUrl } from '@/lib/blob-url-owner'
import { IS_DIAGNOSTIC_BUILD, PREMIUM_FEATURES } from '@/lib/defaults'
import { deviceNoun } from '@/lib/device-noun'
import { deviceClass } from '@/lib/device-tier'
import { eventBus } from '@/lib/event-bus'
import { formatBytes } from '@/lib/fetch-progress'
import { mixerKaraokeNightUrl } from '@/lib/karaoke-night-link'
import { KARAOKE_SCORE } from '@/lib/karaoke-score.messages'
import { transposeKeyName, transposePitchReadings, } from '@/lib/key-shift/key-shift'
import { isLocalSaveNavigationLocked, useLocalSaveNavigationLock, } from '@/lib/local-save-navigation-lock'
import { hasPlayableLoop } from '@/lib/loop-gap'
import { lyricGlance } from '@/lib/lyric-glance'
import { lyricWindowScript } from '@/lib/lyric-window-script'
import { extractTitle } from '@/lib/lyrics-service'
import { rmsOfAnalyser } from '@/lib/mic-level'
import { micManager } from '@/lib/mic-manager'
import type { ComparisonPoint, MicScore } from '@/lib/mic-scoring'
import type { MidiNoteEvent } from '@/lib/midi-generator'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { AlignmentResult } from '@/lib/pitch-word-alignment'
import { asPlaybackCause } from '@/lib/playback-cause'
import { installSpacePlaybackToggle, isInsideOverlay, isTypingTarget, } from '@/lib/space-playback'
import type { StageOpening } from '@/lib/stage-opening'
import { firstSungLine } from '@/lib/stage-opening'
import type { StageRunCard } from '@/lib/stage-run'
import { createStageRun } from '@/lib/stage-run'
import { createPersistedSignal } from '@/lib/storage'
import { computeAlignment, emptyAlignmentResult, formatAlignmentDebugLog, logAlignmentComparison, selectAlignmentNotes, selectAlignmentSegments, } from '@/lib/transcription-alignment-utils'
import { useConfirm } from '@/lib/use-confirm'
import { syncKaraokeCaptureWithMic, useKaraokeVoiceCaptureController, } from '@/lib/use-karaoke-voice-capture-controller'
import { isPhoneStage } from '@/lib/use-viewport'
import { useWhisperTranscription } from '@/lib/useWhisperTranscription'
import type { StemSplitPart } from '@/lib/uvr-stem-split'
import { isStemSplitActive, PART_STEM_DISPLAY } from '@/lib/uvr-stem-split'
import type { PanelMelody } from '@/lib/vocal-notation'
import { panelMelody } from '@/lib/vocal-notation'
import { detectVocalOnsets } from '@/lib/vocal-onsets'
import { sliderToGain } from '@/lib/volume-curve'
import { createWordTimesSwitch } from '@/lib/word-times-switch'
import * as playlist from '@/stores/karaoke-playlist-store'
import { karaokeKeyKeepDrums } from '@/stores/karaoke-settings-store'
import { nativeShellApi } from '@/stores/native-shell-store'
import { removeNotificationsByChannel, showNotification, } from '@/stores/notifications-store'
import { activeTab, karaokeFocus, karaokeZen, setKaraokeFocus, setKaraokeZen, } from '@/stores/ui-store'
import { recordActivity } from '@/stores/usage-store'
import { getAllUvrSessionsReactive } from '@/stores/uvr-store'
import { ConfirmDialog } from './ConfirmDialog'
import { AlertTriangle, SkipBack, SkipForward, X } from './icons'
import { KARAOKE_STAGE } from './karaoke-stage.messages'
import { KaraokeMobileStage } from './KaraokeMobileStage'
import { KaraokePlaylistOverlay } from './KaraokePlaylistOverlay'
import type { KaraokeLibrarySong } from './KaraokePlaylistSidebar'
import { KaraokePlaylistSidebar } from './KaraokePlaylistSidebar'
import { KaraokePlaylistSummary } from './KaraokePlaylistSummary'
import type { KeyShiftBinding } from './key-shift/KeyShiftControl'
import { VoiceTypePicker } from './key-shift/VoiceTypePicker'
import type { KaraokeMoreBinding } from './mobile/KaraokeMoreSheet'
import { karaokeNightReason } from './stem-mixer/header/karaoke-night'
import type { MixerHeaderKaraokeNight, MixerHeaderPlaylist, MixerHeaderStage, } from './stem-mixer/header/MixerHeader'
import { MixerHeader } from './stem-mixer/header/MixerHeader'
import type { LoopPoint } from './stem-mixer/LoopPointMenu'
import { LoopPointMenu } from './stem-mixer/LoopPointMenu'
import { MidiMelodyNotes } from './stem-mixer/MidiMelodyNotes'
import type { MidiMelodyView } from './stem-mixer/MidiMelodyViewToggle'
import type { StemMixerHosting } from './stem-mixer-hosting'
import { StemMixerFixedWorkspace } from './StemMixerFixedWorkspace'
import { StemMixerGridWorkspace } from './StemMixerGridWorkspace'
import { StemMixerPerformanceWorkspace } from './StemMixerPerformanceWorkspace'
import { StemMixerPitchAnalysisPanel } from './StemMixerPitchAnalysisPanel'
import { StemMixerPitchStudio } from './StemMixerPitchStudio'
import { StemMixerScoreModal } from './StemMixerScoreModal'
import { StemMixerTransport } from './StemMixerTransport'
import { askToEndList } from './tonight/tonight-stage'

// ── Types ──────────────────────────────────────────────────────

/** A dynamic extra track for the mixer — an instrument part (drums, bass,
 *  guitar, …) selected on the results screen. Any combination is legal,
 *  including redundant ones (drums + the full instrumental). */
export interface ExtraStemInput {
  key: string
  label: string
  color: string
  url: string
}

interface StemMixerProps {
  importOpen?: () => boolean
  registerMusicGuard?: (guard: NightMusicSessionGuard | null) => void
  stems: {
    vocal?: string
    instrumental?: string
    vocalMidi?: string
  }
  /** Extra tracks beyond vocal/instrumental/MIDI. Snapshotted at mount —
   *  the mixer is keyed-remounted per mix request. */
  extraStems?: readonly ExtraStemInput[]
  sessionId: string
  songTitle: string
  practiceMode?: 'vocal' | 'instrumental' | 'full' | 'midi'
  /** Which stems the user requested to see -- only these appear in tracks().
   *  Undefined = show all loaded stems (backwards-compat). */
  requestedStems?: { vocal?: boolean; instrumental?: boolean; midi?: boolean }
  /** Tracks that start silent for a role-based play-along mix. */
  initialMutedStems?: readonly PlayAlongStemKey[]
  /** Initial seek position in seconds (e.g. from Shazam match offset) */
  initialSeekSec?: number
  /** Auto-play after stems finish loading */
  autoPlay?: boolean
  /**
   * What the page shows over the stage before the song starts: Karaoke
   * Night's microphone question. While it is given the song loads and waits;
   * once it has gone, `autoPlay` and `initialSeekSec` are read and followed.
   */
  opening?: (stage: StageOpening) => JSX.Element
  /**
   * What the page shows over the zen stage while the song is sung: Karaoke
   * Night's score after the first verse. It may hold the song and play it on.
   */
  run?: StageRunCard
  /**
   * The page opened this song on the zen stage of a wide screen itself. Back
   * then leaves the stage, as on a phone, until the singer has been to the
   * mixer: there is no mixer behind it to go back to.
   */
  zenFirst?: boolean
  /** Karaoke playlist mode: silence the vocal but keep it as scoring reference. */
  karaokeReferenceVocal?: boolean
  /**
   * A separation or an upload in this tab that leaving the page would stop.
   * The studio passes it, so Open in Karaoke Night waits while it runs.
   */
  separationRunning?: () => boolean
  /** Rendering preset. 'studio' (default) is the full in-app toolset; the
   *  standalone karaoke page uses 'performance' — a clean stage without the
   *  pitch-analysis/edit tooling. */
  preset?: 'studio' | 'performance'
  /** Render the mixer's own stage picker/transparency controls. A host with
   *  page-level stage controls sets this false to avoid duplicate ownership. */
  showStageSettings?: boolean
  /** Guided-tour hook, injected by the studio app ('mount' = the one-time
   *  offer toast, 'button' = the header Tour button). Leaving it undefined
   *  removes the tour UI — and keeps the tour engine (app-store) out of
   *  standalone entry bundles. */
  onOfferTour?: (trigger: 'mount' | 'button') => void
  /** True while the mixer's tour runs, from the same studio host: the mixer
   *  takes the fixed layout its steps point at. */
  tourRunning?: () => boolean
  /** Fires once per mount after ~30s of cumulative playback — the Karaoke
   *  Night page uses it as the demo-engagement funnel milestone. */
  onThirtySecondsPlayed?: () => void
  /** Successful mic acquisition, after the capture graph is ready. */
  onMicGranted?: () => void
  /** First detector-validated live pitch produced during playback. */
  onValidMicPitch?: () => void
  /** A score materialized from genuine reference/mic comparison frames. */
  onScoreCreated?: (score: MicScore) => void
  /** A genuine score becoming visible in the score-card modal. */
  onScorecardViewed?: (score: MicScore) => void
  /** The score card going away, however it went (StemMixerScoreModal). */
  onScorecardClosed?: () => void
  /** A run stopped (its end, or Stop) with no score card to show for it. */
  onStoppedUnscored?: () => void
  onBack?: () => void
  /** Zen mobile stage: stage another library session from the in-stage song
   *  sheet. Undefined hides the sheet (the studio has its own pickers).
   *  `byItself` for the next one with autoplay on, which nobody tapped for. */
  onPickSession?: (sessionId: string, byItself?: boolean) => void
  /** The zen mobile stage is about to list the library, to add a song while
   *  this one plays: a page with songs of its own puts them in it now. */
  onAddingSongs?: () => void
  /** Launch a library song with one performer role muted. */
  onPlayAlong?: (sessionId: string, preset: PlayAlongPreset) => void
  /**
   * Hosted by the native Karaoke room (see `stem-mixer-hosting.ts`): the zen
   * stage at every width, the stems always streamed, the room's audio
   * context rather than one of its own, and the room's library for prev and
   * next.
   */
  hosted?: StemMixerHosting
}

interface StemTrack {
  label: string
  url: string
  color: string
  /**
   * On the buffered path this is the audio. On the streamed path it is the
   * waveform's peak envelope and nothing else — see `analysableVocal`.
   */
  buffer: AudioBuffer | null
  gainNode: GainNode | null
  analyserNode: AnalyserNode | null
  sourceNode: AudioBufferSourceNode | null
  /**
   * Set when this stem plays from a decoder instead of a decoded buffer. The
   * audio controller owns it; everything here needs it only to know that
   * `buffer` is not audio.
   */
  stream?: StemStream | null
  muted: boolean
  soloed: boolean
  volume: number
}

// ── Constants ──────────────────────────────────────────────────

/** One refused-loop-point toast at a time, however often A or B is pressed. */
const LOOP_POINT_CHANNEL = 'stem-mixer-loop-point'

interface SmWindow {
  __smKeydown?: (e: KeyboardEvent) => void
  __smResizeMove?: (e: PointerEvent) => void
  __smResizeEnd?: (e: PointerEvent) => void
}

// ── Circular Progress ──────────────────────────────────────────

const CircularProgress = (props: { pct: number; size?: number }) => {
  const m = createMemo(() => {
    const s = props.size ?? 24
    const r = (s - 4) / 2
    const circ = 2 * Math.PI * r
    const offset = circ * (1 - props.pct / 100)
    return { s, r, circ, offset }
  })
  return (
    <svg
      width={m().s}
      height={m().s}
      viewBox={`0 0 ${m().s} ${m().s}`}
      class="circular-progress"
    >
      <circle
        cx={m().s / 2}
        cy={m().s / 2}
        r={m().r}
        fill="none"
        stroke="var(--border, #30363d)"
        stroke-width="2"
      />
      <circle
        cx={m().s / 2}
        cy={m().s / 2}
        r={m().r}
        fill="none"
        stroke="var(--accent, #8b5cf6)"
        stroke-width="2"
        stroke-dasharray={String(m().circ)}
        stroke-dashoffset={String(m().offset)}
        stroke-linecap="round"
        transform={`rotate(-90 ${m().s / 2} ${m().s / 2})`}
      />
    </svg>
  )
}

// ── Stem Load Progress ─────────────────────────────────────────

const STEM_LOAD_PHASE_LABEL: Record<StemLoadPhase, string> = {
  connecting: 'Connecting',
  downloading: 'Downloading',
  decoding: 'Decoding audio',
}

/**
 * The stem download, shown honestly.
 *
 * Three things it deliberately does, all of them lessons from the version that
 * said "Loading stems... 0%" for two minutes on a television:
 *
 *  - The bar is **byte-based**, so it moves continuously instead of stepping
 *    0 / 50 / 100 as whole stems land.
 *  - When the server gave no size, the bar goes **indeterminate** rather than
 *    sitting at a number. A sliding stripe plus a climbing byte count says
 *    "working" without inventing a percentage.
 *  - `decodeAudioData` has no progress at all, so it gets its own phase label.
 *    A bar that parks at 100% while the device chews reads as a hang.
 */
const StemLoadProgress = (props: {
  pct: number
  phase: StemLoadPhase
  loadedBytes: number
  totalBytes: number | null
  songTitle?: string
}) => {
  // Only the download has a measurable share. Connecting has no bytes yet and
  // decoding has no progress, so both run the indeterminate stripe.
  const determinate = (): boolean =>
    props.phase === 'downloading' && props.totalBytes !== null
  const detail = (): string => {
    if (props.phase === 'connecting') return 'Reaching the song library'
    if (props.phase === 'decoding') return 'Almost ready'
    if (props.totalBytes !== null) {
      return `${formatBytes(props.loadedBytes)} of ${formatBytes(props.totalBytes)}`
    }
    return formatBytes(props.loadedBytes)
  }

  return (
    <div class="sm-load">
      <div class="sm-load-head">
        <span class="sm-load-title">
          {props.songTitle !== undefined && props.songTitle !== ''
            ? props.songTitle
            : 'Loading stems'}
        </span>
        <Show when={determinate()}>
          <span class="sm-load-pct">{props.pct}%</span>
        </Show>
      </div>
      <div
        class="sm-load-track"
        classList={{ 'is-indeterminate': !determinate() }}
        role="progressbar"
        aria-label={`${STEM_LOAD_PHASE_LABEL[props.phase]} stems`}
        // An indeterminate progressbar is one with no aria-valuenow, which is
        // exactly the state we are in when the server sent no Content-Length.
        aria-valuemin={determinate() ? 0 : undefined}
        aria-valuemax={determinate() ? 100 : undefined}
        aria-valuenow={determinate() ? props.pct : undefined}
        aria-valuetext={detail()}
      >
        <div
          class="sm-load-fill"
          style={determinate() ? { width: `${props.pct}%` } : undefined}
        />
      </div>
      <div class="sm-load-meta">
        <span class="sm-load-phase">{STEM_LOAD_PHASE_LABEL[props.phase]}</span>
        <span class="sm-load-bytes">{detail()}</span>
      </div>
    </div>
  )
}

// ── Component ──────────────────────────────────────────────────

export const StemMixer: Component<StemMixerProps> = (props) => {
  // Fixed for the mixer's lifetime, like `preset`: a room hosts a mixer from
  // mount to unmount (it is keyed per song).
  // eslint-disable-next-line solid/reactivity
  const hosted = props.hosted
  const background = useBackgroundSurfaceController('karaoke')

  // ── State ────────────────────────────────────────────────────
  const [stageAlpha, setStageAlpha] = createSignal(loadKaraokeStageAlpha())
  const [midiNotes, setMidiNotes] = createSignal<MidiNoteEvent[]>([])
  const [shareToast, setShareToast] = createSignal('')

  /** Where the thumb sits along its own travel, for the custom track's fill. */
  const stageGlassFillPercent = (): number => {
    const { min, max } = KARAOKE_STAGE_ALPHA
    const span = max - min
    if (span <= 0) return 0
    return Math.round(((stageAlpha() - min) / span) * 100)
  }

  const updateStageAlpha = (value: number) => {
    const alpha = persistKaraokeStageAlpha(value)
    setStageAlpha(alpha)
    // The lane-name plates are painted onto the canvas, not styled by it, so
    // moving the CSS variable changes nothing until something repaints. The
    // canvases listen for this; Karaoke Night's own slider already sends it.
    eventBus.dispatch('karaoke:stage-glass', { alpha })
  }

  // ── Karaoke Focus Mode ────────────────────────────────────────
  const [showWaveform, setShowWaveform] = createSignal(true)
  const [showPitch, setShowPitch] = createSignal(true)
  const [showLyrics, setShowLyrics] = createSignal(true)
  const [karaokeToolbarPosition, setKaraokeToolbarPosition] =
    createPersistedSignal<'top' | 'bottom' | 'left' | 'right'>(
      'karaoke_toolbar_position',
      'bottom',
    )

  const PITCH_WINDOW_FILL_RATIO = 0.75

  const lrclibSearchUrl = () => {
    const title =
      songPickerQuery().trim() || extractTitle(props.songTitle ?? '').trim()
    if (!title) return 'https://lrclib.net'
    return `https://lrclib.net/search/${encodeURIComponent(title)}`
  }

  let workspaceRef: HTMLDivElement | undefined
  let lyricsFileInputRef: HTMLInputElement | undefined

  const vocalTrack = (): StemTrack => ({
    label: 'Vocal',
    url: props.stems.vocal ?? '',
    color: '#f59e0b',
    buffer: null,
    gainNode: null,
    analyserNode: null,
    sourceNode: null,
    // Karaoke playlist mode: vocal starts muted (kept only as the silent
    // scoring reference). Unmute it to hear a guide vocal.
    muted:
      props.karaokeReferenceVocal === true ||
      props.initialMutedStems?.includes('vocal') === true,
    soloed: false,
    volume: 0.8,
  })

  const instTrack = (): StemTrack => ({
    label: 'Instrumental',
    url: props.stems.instrumental ?? '',
    color: '#3b82f6',
    buffer: null,
    gainNode: null,
    analyserNode: null,
    sourceNode: null,
    muted: props.initialMutedStems?.includes('instrumental') === true,
    soloed: false,
    volume: 0.8,
  })

  const [vocal, setVocal] = createSignal<StemTrack>(vocalTrack())
  const [instrumental, setInstrumental] = createSignal<StemTrack>(instTrack())

  const midiTrack = (): StemTrack => ({
    label: 'MIDI',
    url: '',
    color: '#8b5cf6',
    buffer: null,
    gainNode: null,
    analyserNode: null,
    sourceNode: null,
    muted: props.initialMutedStems?.includes('vocal') === true,
    soloed: false,
    volume: 0.8,
  })
  const [midi, setMidi] = createSignal<StemTrack>(midiTrack())

  // Extra tracks (instrument parts). Mount-time snapshot, like the named
  // tracks above — the mixer remounts (keyed) for every mix request.
  const extraTracks = (): StemTrack[] =>
    (props.extraStems ?? []).map((e) => ({
      label: e.label,
      url: e.url,
      color: e.color,
      buffer: null,
      gainNode: null,
      analyserNode: null,
      sourceNode: null,
      muted: props.initialMutedStems?.some((key) => key === e.key) === true,
      soloed: false,
      volume: 0.8,
    }))
  const [extras, setExtras] = createSignal<StemTrack[]>(extraTracks())

  // ── Blob-URL ownership ──────────────────────────────────────────
  //
  // A blob URL pins its data for the life of the DOCUMENT, not of the
  // component that made it, so somebody has to let go — and it has to be
  // whoever minted it. Two mint here: UvrPanel's openMixerWithStems, which
  // hands the extras over saying exactly that ("The new StemMixer now owns
  // these blob URLs") and then never revoked them, and "Add stem" below.
  // A four-minute stem WAV is 20-60 MB apiece.
  //
  // They are held for the whole mount rather than released once decoded,
  // because decoding does not spend them: the track keeps its url and
  // re-fetches it on seek (useStemMixerAudioController.ts:588) and on
  // download (:1284). Revoking after decode would leave both dead.
  //
  // props.stems.vocal/instrumental are deliberately absent. Those are the
  // session store's runtime URLs, still in use by the panel behind us.
  const stemUrlOwner = createBlobUrlOwner(untrack(extras).map((t) => t.url))

  onCleanup(() => stemUrlOwner.releaseAll())

  const tracks = () => {
    const req = props.requestedStems
    const show = (stem: string) => {
      if (!req) return true
      return req[stem as keyof typeof req] === true
    }
    const t: StemTrack[] = []
    if (show('vocal')) t.push(vocal())
    if (show('instrumental')) t.push(instrumental())
    if (show('midi') && midi().buffer) t.push(midi())
    // Extras are not gated by requestedStems — being passed in IS the
    // request.
    t.push(...extras())
    return t.filter((tr) => !!(tr.url || tr.buffer))
  }

  const anySoloed = createMemo(() => stemMixHasSolo(tracks()))

  // Mutable holders for audio ctx — backfilled after audio controller is created.
  // Mic controller accesses these dynamically, resolving the circular dependency.
  const audioCtxForMic = {
    getAudioCtx: (() => undefined) as () => AudioContext | null | undefined,
    ensureAudioCtx: (() => ({}) as AudioContext) as () => AudioContext,
  }

  // Styled confirm modal, shared by the destructive lyrics actions below
  // (paste-overwrite, auto word-sync) in place of native window.confirm.
  const confirm = useConfirm()

  // ── Mic / Scoring controller ─────────────────────────────────
  const mic = useStemMixerMicController({
    getAudioCtx: () => audioCtxForMic.getAudioCtx(),
    ensureAudioCtx: () => audioCtxForMic.ensureAudioCtx(),
    // The key shifter delays what the singer hears; judge them against it.
    outputDelaySec: () => audio.keyShiftLatencySec(),
    artistLevel: () => stemTrackOutputLevel(vocal(), anySoloed()),
  })
  const scoreModalOpen = (): boolean =>
    mic.showScore() && (mic.score() !== null || mic.noScore() !== null)
  /** A card of the page's holds the song: before it starts, or after a verse. */
  const pageCardUp = (): boolean =>
    props.opening !== undefined || props.run?.open() === true

  // Escape exits focus mode only when the score dialog is not the active
  // surface. The dialog owns Escape while open, closes itself, and restores
  // focus to the control that launched it. The same goes for any dialog,
  // menu or listbox: one press closes the top layer only. On window, so
  // every document-level menu has had its turn and could claim the key with
  // preventDefault. The voice picker is modal: while it is up, Escape is
  // its own, even once the focus has fallen to the page behind it.
  createEffect(() => {
    if (!karaokeFocus() || scoreModalOpen()) return
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      if (scoreModalOpen() || key.voiceTypePickerOpen()) return
      if (isInsideOverlay(e.target)) return
      setKaraokeFocus(false)
    }
    window.addEventListener('keydown', handler)
    onCleanup(() => window.removeEventListener('keydown', handler))
  })

  let micGrantedReported = false
  createEffect(
    on(mic.micActive, (active) => {
      if (!active || micGrantedReported) return
      micGrantedReported = true
      props.onMicGranted?.()
    }),
  )

  // Karaoke sessions are keyed-remounted per song, so these two identifiers
  // intentionally snapshot the staged song for the lifetime of this mixer.
  /* eslint-disable solid/reactivity */
  const karaokeVoiceCapture = useKaraokeVoiceCaptureController({
    sessionId: props.sessionId,
    songTitle: props.songTitle,
    getStream: mic.getMicStream,
    getAudioContext: () => audioCtxForMic.getAudioCtx() ?? null,
  })
  /* eslint-enable solid/reactivity */
  onMount(() => {
    props.registerMusicGuard?.({
      blockedReason: () => {
        const state = karaokeVoiceCapture.state()
        if (state === 'recording' || state === 'paused')
          return 'Stop singing and review your take before replacing music.'
        if (state === 'saving' || state === 'processing')
          return 'Wait for your take to finish saving or processing.'
        return state === 'ready'
          ? 'Keep or dismiss your take in its review before replacing music.'
          : null
      },
    })
    onCleanup(() => props.registerMusicGuard?.(null))
  })
  useLocalSaveNavigationLock(
    () => karaokeVoiceCapture.state() === 'saving',
    'karaoke voice-take keep',
  )

  // Mutable holders — backfilled after canvas/lyrics controllers are created.
  // Audio controller accesses these dynamically (not at construction time), so
  // the indirection through mutable refs resolves the circular dependency.
  const canvasForAudio = {
    syncCanvasSizes: () => {},
    drawWaveformOverview: () => {},
    drawLiveWaveform: () => {},
    drawPitchCanvas: () => {},
    drawMidiCanvas: () => {},
  }
  let updateCurrentLineForAudio = () => {}
  let setCurrentLineIdxForAudio = (_idx: number) => {}
  let setUserScrolledForAudio = (_v: boolean) => {}
  let lyricsMappingActiveForAudio = false
  // Download MIDI saves the MIDI Melody panel's melody, built once Pitch
  // Studio's notes exist further down.
  let shownMelodyForAudio = (): PanelMelody | null => null

  // ── Key controller ───────────────────────────────────────────
  // The singer's key: this playlist entry's, else the song's own remembered
  // one. The melody and the detection are Pitch Studio's, built further
  // down: the melody is first read once the singer's range has been read,
  // which is never before this component has finished setting up.
  // Find my key's notices: toasts, or a line in the phone's key sheet while
  // that is open, where a phone's toasts would sit over it.
  const findKeyNotices = createFindMyKeyNotices({
    show: showNotification,
    remove: removeNotificationsByChannel,
  })
  const key = useStemMixerKeyController({
    sessionId: () => props.sessionId,
    queueEntry: () => {
      const entry = playlist.isPlaylistActive() ? playlist.currentSong() : null
      return entry?.sessionId === props.sessionId ? entry : null
    },
    playlistId: () =>
      playlist.isPlaylistActive() ? playlist.activePlaylistId() : null,
    melody: () => songMelody(pitchAnalysis.editableNotes(), midiNotes()),
    // Quiet: find my key reports the outcome itself, as one message. A
    // streamed vocal is gathered from its stream first.
    detectMelody: () =>
      vocalForNotes() ? pitchAnalysis.runAnalysis({ quiet: true }) : null,
    notify: findKeyNotices.notify,
    dismiss: findKeyNotices.dismiss,
    // Decoded or streamed, the melody can be found once the song is in, so
    // "still loading" promises a second press that works.
    melodyLoading: () => audio.loading(),
  })

  // ── Audio controller ─────────────────────────────────────────
  const audio = useStemMixerAudioController({
    vocal,
    setVocal,
    instrumental,
    setInstrumental,
    midi,
    setMidi,
    extras,
    setExtras,
    tracks,
    anySoloed,
    PITCH_WINDOW_FILL_RATIO,
    midiNotes,
    setMidiNotes,
    shownMelody: () => shownMelodyForAudio(),
    canvas: canvasForAudio,
    updateCurrentLine: () => updateCurrentLineForAudio(),
    setCurrentLineIdx: setCurrentLineIdxForAudio,
    setUserScrolled: setUserScrolledForAudio,
    lyricsMappingActive: () => lyricsMappingActiveForAudio,
    micActive: mic.micActive,
    getMicAnalyserNode: mic.getMicAnalyserNode,
    getMicPitchDetector: mic.getMicPitchDetector,
    getMicPitchHistory: mic.getMicPitchHistory,
    setMicPitch: mic.setMicPitch,
    comparisonData: mic.comparisonData,
    pushComparison: mic.pushComparison,
    markLoopIteration: mic.markLoopIteration,
    clearComparisonData: mic.clearComparisonData,
    resetMicPitchHistory: mic.resetMicPitchHistory,
    computeScore: mic.judgeRun,
    setScore: mic.setScore,
    setShowScore: mic.setShowScore,
    resetScore: mic.resetScore,
    /* eslint-disable solid/reactivity */
    stems: props.stems,
    practiceMode: props.practiceMode,
    requestedStems: props.requestedStems,
    songTitle: props.songTitle,
    /* eslint-enable solid/reactivity */
    karaokeReferenceVocal: () => props.karaokeReferenceVocal === true,
    onPlaybackEnded: () => handleSongEnded(),
    onValidMicPitch: () => props.onValidMicPitch?.(),
    onScoreCreated: (score) => {
      // The account's record that it sang today: every return count reads
      // sessionRecords, which a karaoke run never writes.
      void recordUserActivity('karaoke_scored', {
        refId: props.sessionId,
        meta: { accuracy: Math.round(score.accuracyPct), grade: score.grade },
      })
      props.onScoreCreated?.(score)
    },
    onPlaybackStarted: karaokeVoiceCapture.startPlayback,
    onPlaybackPaused: karaokeVoiceCapture.pausePlayback,
    onPlaybackStopped: (score) => {
      karaokeVoiceCapture.finishScoredPlayback(mic.partScore(score))
      if (!scoreModalOpen()) props.onStoppedUnscored?.()
    },
    onPlaybackDiscarded: karaokeVoiceCapture.dismiss,
    onMicFrame: karaokeVoiceCapture.pushMicFrame,
    keyShift: key.keyShift,
    keepDrums: karaokeKeyKeepDrums,
    // A muted guide vocal leaves its shifter disconnected, and costs nothing.
    vocalAudible: () => {
      const vocalTrack = tracks().find((track) => track.label === 'Vocal')
      return (
        vocalTrack !== undefined && stemTrackIsAudible(vocalTrack, anySoloed())
      )
    },
    // Pitch Studio edits the song's own notes, so it plays the song's key.
    keyShiftSuspended: () => pitchAnalysis.editMode(),
    showNotification,
    // The room streams whatever the user agent says (K9), on the one
    // context it lends (REQ-NRM-033).
    forceStream: hosted !== undefined,
    audioLease: hosted?.audio,
    // The room may keep its song playing behind another app; it still ends.
    followEndWhileHidden: hosted !== undefined,
    keepsPlayingHidden: hosted?.keepsPlayingHidden,
  })

  // Backfill audio ctx holders for mic controller
  audioCtxForMic.getAudioCtx = () => audio.getAudioCtx()
  audioCtxForMic.ensureAudioCtx = () => audio.ensureAudioCtx()

  // Singing along to a song with the mic on is a scored run: the comparison
  // engine is accumulating against the reference the whole time.
  onCleanup(
    micManager.registerRunGuard(
      'karaoke-take',
      () => mic.micActive() && audio.playing(),
    ),
  )

  // A singer may enable the scoring mic after playback has already started.
  // Join that run at the moment the mic becomes live. Disabling the mic ends
  // the current score window, so discard its matching replay too; re-enabling
  // during playback starts one fresh score-and-audio window.
  //
  // Under the page's card nobody can turn it off: it was unplugged, or given
  // back by a tab left for a while. The take is still there to be kept.
  createEffect(
    on(mic.micActive, (active) => {
      if (!active && props.run?.open() === true) stageRun.endRecording()
      else
        syncKaraokeCaptureWithMic(karaokeVoiceCapture, active, audio.playing())
    }),
  )

  // Mic feedback: "can't hear you" / "too quiet" while a song plays.
  const micInsights = useMicInsights({
    micActive: mic.micActive,
    isPlaying: audio.playing,
    getLevel: () => rmsOfAnalyser(mic.getMicAnalyserNode()),
    getMinAmplitude: () =>
      mic.getMicPitchDetector()?.getSettings().minAmplitude ?? 0.02,
    isDetecting: () => (mic.micPitch()?.frequency ?? 0) > 0,
  })

  // Each karaoke playback counts as real app usage (gates the survey).
  // Edge-triggered via on() so the effect depends only on the playing flag.
  createEffect(
    on(audio.playing, (playing) => {
      if (playing) recordActivity()
    }),
  )

  // ── Karaoke playlist integration ─────────────────────────────
  const [playlistSidebarOpen, setPlaylistSidebarOpen] = createPersistedSignal(
    'sm-karaoke-playlist-sidebar',
    false,
  )
  // Mount lazily on first use, then retain the drawer so closing/reopening it
  // keeps the per-song stem inventories and editor state already loaded.
  // Destroying it on every close re-ran every IndexedDB role query.
  const [playlistSidebarMounted, setPlaylistSidebarMounted] = createSignal(
    playlistSidebarOpen(),
  )
  // Zen-mode autoplay: when on, the next library song plays automatically at
  // end-of-song. Playlists run their own advance flow (scoring/summary), so
  // this governs free-library listening. Persisted as a per-user preference.
  const [autoplayEnabled, setAutoplayEnabled] = createPersistedSignal(
    'sm-zen-autoplay',
    false,
  )
  // True between a natural song end and the score modal being dismissed, so we
  // advance the playlist only after the user has seen their score.
  let pendingAdvance = false
  // The song that plays next by itself, held back while the score of the one
  // just sung is up. Playlists hold theirs in pendingAdvance.
  let nextAfterScore: (() => void) | undefined
  // Phone playlists advance immediately and show the result on the next-song
  // overlay; suppress the old song's late score modal after handleStop runs.
  let suppressZenScore = false
  let playStarted = false

  // `preset` is fixed for the lifetime of a StemMixer instance (the studio
  // mounts without it; the karaoke page remounts per song via a keyed <Show>),
  // and the controller options derived from it below are init-time-only by
  // design — they seed initial signal values and storage keys that the
  // controllers read exactly once. So this is an intentional static read, not
  // a missed reactive dependency. JSX/effect uses keep reading props.preset.
  // eslint-disable-next-line solid/reactivity
  const isPerformancePreset = props.preset === 'performance'

  // Whether opening a song may start downloading the Whisper model, or has to
  // wait to be asked. See `shouldPreloadWhisper` for why a phone waits.
  const eagerWhisper = shouldPreloadWhisper({
    // Static by design, like `isPerformancePreset` above: `preset` is fixed
    // for the lifetime of a StemMixer instance, and this is read once on mount.
    // eslint-disable-next-line solid/reactivity
    preset: props.preset,
    deviceClass: deviceClass(),
  })

  // Phones get the zen Apple-Music-style stage instead of the desktop
  // mixer — same controllers, different presentation. Narrow, or short and
  // touch on its side (not isMobile) so touch laptops and wide tablets keep
  // the full mixer. Reactive, so a rotation or resize swaps the presentation
  // without losing playback (the audio engine lives in setup, not in either
  // JSX tree).
  // Applies to EVERY preset now (mobile-native Phase 4): the in-app Karaoke
  // tab gets the same zen stage on phones as the standalone karaoke-night
  // page — the studio mixer is a desktop surface (decision D4).
  // karaokeZen() is the desktop opt-in — a wide-screen user can choose the
  // same clean lyrics stage the phone gets automatically.
  // Hosted by the Karaoke room it is zen at every width: an 852-wide phone
  // on its side is not narrow, and got the desktop mixer (K6). Off the room,
  // a phone on its side gets the stage too (owner decision 2, 2 October
  // 2026): short and touch, which keeps tablets and touch laptops on the
  // mixer. isPhoneStage asks both as one media query: as two, a turning
  // phone was neither for a moment, and the desktop mixer mounted.
  const phoneStage = isPhoneStage
  const zenStage = () => hosted !== undefined || phoneStage() || karaokeZen()

  // ── "Why did the music get quiet?" ───────────────────────────
  // Opening a mic makes iOS switch the whole page to `playAndRecord` and
  // engage its own noise cancelling, which turns the output down; jam's echo
  // cancellation attenuates for the same family of reasons. Nothing is lost
  // and nothing is muted — it is the platform being quieter, the app does no
  // ducking of its own (audited), and it cannot undo either. So the honest
  // answer is to name what happened and point at the control that takes the
  // level back. Once ever, not once a session.
  //
  // Only on the zen stage: that is where the control lives, and where the
  // report came from. Telling a desktop mixer user about a button that is
  // not on their screen is worse than saying nothing.
  const [musicLevelHintSeen, setMusicLevelHintSeen] = createPersistedSignal(
    'sm-music-level-hint-seen',
    false,
  )
  // Not over the page's opening either, which is counting the singer in: the
  // hint comes once the opening has gone and the quieter music is playing.
  createEffect(
    on(
      () => mic.micActive() && props.opening === undefined,
      (micOn) => {
        if (!micOn || !zenStage() || musicLevelHintSeen()) return
        setMusicLevelHintSeen(true)
        showNotification(KARAOKE_STAGE.micQuietens(deviceNoun()), 'info')
      },
    ),
  )

  // The mixer tour points at the desktop mixer: on the phone stage it has
  // nothing to show, and its toast sat over the scrubber. So it is offered
  // the first time this mount shows the mixer, never on the stage, which
  // also keeps the one-time offer for a screen that can take it. Not
  // mid-playlist either, where the focus is singing, not learning the UI.
  let tourOfferDone = false
  createEffect(
    on(zenStage, (zen) => {
      if (zen || tourOfferDone) return
      tourOfferDone = true
      if (!untrack(playlist.isPlaylistActive)) props.onOfferTour?.('mount')
    }),
  )

  // From a wide screen's zen to the mixer, the song still staged. Focus goes to
  // the Zen button that opens the stage. The button is a new one -- the mixer's
  // tree was swapped out for the stage -- so StageShell cannot find it, and
  // focus fell to <body>.
  const openMixer = (): void => {
    setKaraokeZen(false)
    queueMicrotask(() =>
      document
        .querySelector<HTMLButtonElement>('[data-testid="mixer-zen"]')
        ?.focus({ preventScroll: true }),
    )
  }
  const zenOverMixer = (): boolean => karaokeZen() && !phoneStage()

  // The zen stage's Back goes where the singer came from: the mixer, for a zen
  // opened from it, or the page, on a phone and for a song the page opened in
  // zen itself (`zenFirst`), until the mixer has been on screen.
  let mixerShown = false
  createEffect(() => {
    if (zenStage()) return
    mixerShown = true
    // The mixer has no "Keep these": lyrics that are only being tried go with
    // the stage that asks about them (a small tablet turned in the app's tab).
    untrack(lyricsChange.drop)
  })
  const handleZenBack = (): void => {
    const pageBehind = props.zenFirst === true && !mixerShown
    if (zenOverMixer() && !pageBehind) openMixer()
    else props.onBack?.()
  }

  // True when this StemMixer instance is the playlist's current song (guards
  // the brief window where a new song is loading and a stale instance lingers).
  const isCurrentPlaylistSong = () =>
    playlist.isPlaylistActive() &&
    playlist.currentSong()?.sessionId === props.sessionId

  /** Called by the audio controller when the track ends naturally. */
  const handlePlaylistSongEnded = () => {
    if (!isCurrentPlaylistSong() || playlist.phase() !== 'playing') return
    const action = playlistEndAction(
      zenStage(),
      mic.micActive(),
      mic.comparisonData().length,
    )
    if (action === 'defer-to-score-modal') {
      // Desktop mixer: handleStop() will show the score modal — advance when
      // it closes.
      pendingAdvance = true
    } else {
      // Phone playlists intentionally skip the old song's score modal: score
      // while comparison data is still intact, advance right away, and show
      // the result on the next song's overlay and in the summary instead.
      suppressZenScore = true
      playlist.reportSongScore(
        action === 'advance-with-score' ? mic.judgeRun() : null,
      )
      playlist.advance()
    }
  }

  // Phone playlists advance immediately and surface scores on their own
  // next-song/summary chrome, so suppress the old song's late modal. Manual
  // stops and non-playlist natural ends still get the shared keep prompt.
  createEffect(() => {
    if (
      !zenStage() ||
      !mic.showScore() ||
      (!suppressZenScore && !pendingAdvance)
    )
      return
    mic.setShowScore(false)
    karaokeVoiceCapture.dismiss()
    suppressZenScore = false
    if (playlist.isPlaylistActive() && pendingAdvance) {
      pendingAdvance = false
      playlist.reportSongScore(mic.score())
      playlist.advance()
    }
  })

  /** Overlay "Start": request the mic (user gesture) then run the countdown. */
  const handlePlaylistStart = () => {
    if (!mic.micActive()) {
      void mic.toggleMic().finally(() => playlist.beginCountdown())
    } else {
      playlist.beginCountdown()
    }
  }

  // Manual playlist transport (header controls). Pause first — without scoring —
  // so audio stops even when the action doesn't remount the mixer (skipping the
  // last song into the summary, or stopping the playlist).
  //
  // The song changes once the pause's fade has played, the key shifter's
  // tail included (releaseLeft): a playlist's next entry, or the library's
  // next song. Changed at once, the next entry's key re-routed the key graph
  // while the old song still sounded through it, and the remount closed the
  // clock under it: either cut the song off at full level, heard as a click.
  // Each press still counts: two quick Skips skip two.
  const songSwitches = new Set<ReturnType<typeof setTimeout>>()
  onCleanup(() => {
    for (const timer of songSwitches) clearTimeout(timer)
    songSwitches.clear()
  })
  const fadeThenSwitch = (change: () => void): void => {
    asPlaybackCause('playlist', audio.handlePause)
    const fading = audio.releaseLeft()
    if (fading <= 0) {
      change()
      return
    }
    const timer = setTimeout(() => {
      songSwitches.delete(timer)
      change()
    }, fading)
    songSwitches.add(timer)
  }
  const handlePlaylistPrev = () => fadeThenSwitch(playlist.prev)
  const handlePlaylistNext = () => fadeThenSwitch(playlist.advance)
  const handlePlaylistStopAll = () =>
    askToEndList(() => fadeThenSwitch(playlist.stopPlaylist))

  // ── Header ───────────────────────────────────────────────────
  // The playlist line under the title, while one runs.
  const headerPlaylist = (): MixerHeaderPlaylist | null => {
    if (!playlist.isPlaylistActive()) return null
    const current = playlist.currentSong()
    if (current === null || current === undefined) return null
    const next = playlist.nextSong()
    return {
      singer: current.singerName,
      song: current.songTitle,
      next:
        next === null || next === undefined
          ? undefined
          : { song: next.songTitle, singer: next.singerName },
      canGoBack: playlist.currentIndex() !== 0,
      onPrevious: handlePlaylistPrev,
      onNext: handlePlaylistNext,
      onStop: handlePlaylistStopAll,
    }
  }

  const headerStage = (): MixerHeaderStage | undefined => {
    if (props.showStageSettings === false) return undefined
    return {
      background,
      // The performance stage keeps the room's own transparency.
      transparency:
        props.preset === 'performance'
          ? undefined
          : {
              value: stageAlpha(),
              min: KARAOKE_STAGE_ALPHA.min,
              max: KARAOKE_STAGE_ALPHA.max,
              step: KARAOKE_STAGE_ALPHA.step,
              fillPercent: stageGlassFillPercent(),
              onInput: updateStageAlpha,
            },
    }
  }

  // Open in Karaoke Night: not where it has nothing to add. The native app
  // has no Karaoke Night page, and a hosted mixer (the Karaoke room) and
  // the performance stage (Karaoke Night itself) are already a stage.
  const offersKaraokeNight = (): boolean =>
    !IS_NATIVE_BUILD &&
    props.preset !== 'performance' &&
    hosted === undefined &&
    !isStandaloneKaraokeSurface()
  const headerKaraokeNight = (): MixerHeaderKaraokeNight | undefined => {
    if (!offersKaraokeNight()) return undefined
    return {
      href: mixerKaraokeNightUrl(props.sessionId),
      hrefNow: () =>
        mixerKaraokeNightUrl(props.sessionId, {
          startAtSec: audio.elapsed(),
        }),
      reason: karaokeNightReason({
        playlistRunning: playlist.isPlaylistActive(),
        separating: props.separationRunning?.() === true,
        takeSaving: isLocalSaveNavigationLocked(),
      }),
      // The page load takes longer than the fade, so the song fades out
      // under it rather than stopping mid-note when this page goes.
      onLeave: () => {
        if (audio.playing()) asPlaybackCause('leave', audio.handlePause)
      },
    }
  }

  // Share links are only useful once songs are cloud-synced across devices:
  // gated behind the premium flag (off by default).
  const shareSong = () => {
    const url = `${window.location.origin}/#/uvr/session/${props.sessionId}/mixer`
    // A blocked clipboard (iOS Safari, or any non-secure origin such as a
    // LAN dev host) must not become an unhandled rejection, which
    // AppErrorBoundary turns into the full-screen crash modal. Failing to
    // copy a link is a message, not a crash.
    void navigator.clipboard
      .writeText(url)
      .then(() => {
        setShareToast('Link copied')
      })
      .catch(() => {
        setShareToast('Could not copy. Press and hold the link.')
      })
      .finally(() => {
        setTimeout(() => setShareToast(''), 2500)
      })
  }
  const headerShare = () =>
    PREMIUM_FEATURES
      ? {
          label: shareToast() === '' ? 'Share' : shareToast(),
          onShare: shareSong,
        }
      : undefined

  // ── Zen transport: unified song navigation ───────────────────
  // The zen stage's back/next controls span whichever context is active: an
  // in-progress playlist/group (playlist store), or free browsing of the whole
  // library (step by createdAt order via onPickSession). Ordering matches the
  // zen song sheet so the controls track the visible list. Nav decisions are
  // the pure helpers in zen-navigation.ts (unit-tested).
  const orderedLibrary = () =>
    orderedLibrarySessions(getAllUvrSessionsReactive(), DEMO_SESSION_ID)
  const orderedLibraryIds = (): string[] =>
    orderedLibrary().map((session) => session.sessionId)
  const libraryDrawerSongs = (): KaraokeLibrarySong[] =>
    orderedLibrary().map((session) => ({
      sessionId: session.sessionId,
      title: extractTitle(session.originalFile?.name ?? session.sessionId),
      availableStems: [
        ...(session.outputs?.vocal !== undefined ||
        session.stemMeta?.vocal !== undefined
          ? (['vocal'] as const)
          : []),
        ...(session.outputs?.instrumental !== undefined ||
        session.stemMeta?.instrumental !== undefined
          ? (['instrumental'] as const)
          : []),
      ],
    }))
  const canLibraryNav = (): boolean => props.onPickSession !== undefined

  const hasPrevItem = (): boolean =>
    hosted !== undefined
      ? hosted.hasPrev()
      : playlist.isPlaylistActive()
        ? playlist.currentIndex() > 0
        : canLibraryNav() &&
          prevSessionId(orderedLibraryIds(), props.sessionId) !== null

  const hasNextItem = (): boolean =>
    hosted !== undefined
      ? hosted.hasNext()
      : playlist.isPlaylistActive()
        ? playlist.nextSong() !== null
        : canLibraryNav() &&
          nextSessionId(orderedLibraryIds(), props.sessionId) !== null

  const goPrevItem = (): void => {
    if (hosted !== undefined) {
      hosted.onPrev()
      return
    }
    if (playlist.isPlaylistActive()) {
      handlePlaylistPrev()
      return
    }
    const id = prevSessionId(orderedLibraryIds(), props.sessionId)
    const pick = props.onPickSession
    if (id !== null && pick !== undefined) fadeThenSwitch(() => pick(id))
  }

  const goNextItem = (): void => {
    if (hosted !== undefined) {
      hosted.onNext()
      return
    }
    if (playlist.isPlaylistActive()) {
      handlePlaylistNext()
      return
    }
    const id = nextSessionId(orderedLibraryIds(), props.sessionId)
    const pick = props.onPickSession
    if (id !== null && pick !== undefined) fadeThenSwitch(() => pick(id))
  }

  // The same retry the desktop card has carried all along. On a phone the
  // stage IS the mixer, so without it a failed load had no door but the
  // browser's reload button. A room's song refused for good (a phone that
  // cannot stream it) has none: loading it again lands on the same refusal,
  // and the library is the way on.
  /**
   * The Developer screen's Karaoke audio, for a song the room refused because
   * it cannot stream it: its "Force the no-streaming path" and its decode
   * past the guard are the switches that change that answer. Only where the
   * shell has a Developer screen (a test build); a store build has none.
   */
  const audioSettingsForRefusal = (): (() => void) | undefined => {
    if (audio.loadRefusal() === null) return undefined
    const open = nativeShellApi()?.openDeveloperSection
    return open === undefined ? undefined : () => open('karaoke-audio')
  }

  const retryLoad = (): (() => void) | undefined =>
    hosted !== undefined && !audio.loadErrorRetryable()
      ? undefined
      : () => {
          void audio.loadStems()
        }

  /** Start the next song, once the singer has seen the score of this one. */
  const goOnAfterScore = (next: () => void): void => {
    if (mic.micActive() && mic.comparisonData().length > 0) {
      nextAfterScore = next
      return
    }
    next()
  }

  // Played to its end with no list behind it, and not started since. A song
  // added now makes a list whose first song is over, so the list goes on.
  const [endedAlone, setEndedAlone] = createSignal(false)
  createEffect(
    on(audio.playing, (playing) => {
      if (playing) setEndedAlone(false)
    }),
  )
  createEffect(() => {
    if (!endedAlone() || !playlist.madeOnStage()) return
    untrack(() => {
      playlist.reportSongScore(mic.score())
      playlist.advance()
    })
  })

  // End-of-song: a running playlist advances through its own flow (scoring,
  // summary); free-library listening auto-advances only when autoplay is on.
  const handleSongEnded = (): void => {
    // The room decides what follows a song: its own library, its own
    // "Play the next song automatically".
    if (hosted !== undefined) {
      const next = hosted.onEnded()
      if (next !== undefined) goOnAfterScore(next)
      return
    }
    if (playlist.isPlaylistActive()) {
      handlePlaylistSongEnded()
      return
    }
    setEndedAlone(true)
    const target = autoAdvanceTarget(
      autoplayEnabled(),
      orderedLibraryIds(),
      props.sessionId,
    )
    if (target !== null)
      goOnAfterScore(() => props.onPickSession?.(target, true))
  }

  // Start playback once the countdown flips the phase to 'playing'. Wait for a
  // real duration too: if the countdown ends before this song's stems finish
  // decoding, starting at duration 0 makes the end-detector fire on the first
  // frame and the song is skipped instantly. The effect re-runs when duration
  // arrives, so a slow-loading song just starts a beat later. The song that
  // tonight's list was made around is never started here: it plays already, or
  // somebody paused it.
  createEffect(() => {
    if (playlist.madeOnStage()) playStarted = true
    if (
      isCurrentPlaylistSong() &&
      playlist.phase() === 'playing' &&
      !playStarted &&
      !audio.loading() &&
      !audio.loadError() &&
      audio.duration() > 0
    ) {
      playStarted = true
      // This singer's preferred backing-vocal level, saved on the playlist
      // entry — applied before play so the sources start at the right gain.
      const vocalPref = playlist.currentSong()?.vocalVolume
      if (vocalPref !== undefined) setTrackVolume('Vocal', vocalPref)
      asPlaybackCause('playlist', audio.handlePlay)
      // Get the playlist builder out of the way once the song is playing.
      setPlaylistSidebarOpen(false)
    }
  })

  // Reflect the playing song in the browser tab title.
  const baseDocTitle = typeof document !== 'undefined' ? document.title : ''
  createEffect(() => {
    if (typeof document === 'undefined') return
    const songName = stripAudioExtension(props.songTitle ?? '').trim()
    document.title =
      audio.playing() && songName ? `${songName} | MercuryPitch` : baseDocTitle
  })
  onCleanup(() => {
    if (typeof document !== 'undefined') document.title = baseDocTitle
  })

  // Engagement milestone: ~30s of cumulative listening (wall-clock while
  // playing, so seeking around can't fake it). Effect-scoped so the prop is
  // read reactively; the interval only exists while a consumer provides the
  // callback and disappears with it (or on unmount).
  createEffect(() => {
    if (props.onThirtySecondsPlayed === undefined) return
    let playedSeconds = 0
    const engagementTimer = setInterval(() => {
      if (!audio.playing()) return
      playedSeconds += 1
      if (playedSeconds >= 30) {
        clearInterval(engagementTimer)
        props.onThirtySecondsPlayed?.()
      }
    }, 1000)
    onCleanup(() => clearInterval(engagementTimer))
  })

  // A tapped lyric line's seek: the pitch window moves with the song.
  const seekToWithWindow = (t: number): void => {
    audio.seekTo(t)
    audio.setWindowStart(Math.max(0, t - audio.windowDuration() * 0.3))
  }

  // ── Lyrics controller ─────────────────────────────────────────
  const {
    // Signals
    lyricsAlign,
    setLyricsAlign,
    lyricsLines,
    lrcLines,
    currentLineIdx,
    lyricsSource,
    lyricsLoading,
    songMatches,
    songClosest,
    showSongPicker,
    setShowSongPicker,
    songPickerAutoFocus,
    songPickerQuery,
    setSongPickerQuery,
    lyricsFontSize,
    setLyricsFontSize,
    lyricsColumns,
    setLyricsColumns,
    editMode,
    setEditMode,
    setEditBuffer,
    editPopover,
    lrcGenMode,
    lrcGenLineIdx,
    lrcGenWordIdx,
    lrcGenInputMode,
    setLrcGenInputMode,
    lrcGenPass,
    setLrcGenPass,
    wordPassProgress,
    genShiftMs,
    shiftGenTimings,
    wordMarkers,
    activeWordMarker,
    showWordMarkers,
    setShowWordMarkers,
    focusGenWord,
    moveWordStart,
    letterMode,
    setLetterMode,
    letterTarget,
    openLetterTarget,
    closeLetterTarget,
    letterSplits,
    setLetterSplit,
    clearLetterSplit,
    suggestSyllableSplits,
    syllableSuggestState,
    previewLineIdx,
    liveHighlight,
    setLiveHighlight,
    highlightWord,
    toggleLinePreview,
    setPreviewLoop,
    lrcTimingOffsetMs,
    setLrcTimingOffsetMs,
    blocks,
    blockInstances,
    blockMarkMode,
    setBlockMarkMode,
    markStartLine,
    setMarkStartLine,
    markEndLine,
    setMarkEndLine,
    blockEditTarget,
    setBlockEditTarget,
    setUserScrolled,
    setCurrentLineIdx,
    wordTimings,

    // Memos
    canonicalLrcLines,
    stableParsedLyrics,
    blockStarts,
    displayLines,
    genViewData,

    // Actions — lyrics loading
    loadLyrics,
    cancelSearch,
    handleForceSearch,
    handleSongPickerRefine,
    handleSongPick,
    handleLyricsUpload,
    lyricsChange,
    handleLyricsChange,

    // Actions — playback tracking
    updateCurrentLine,
    computeActiveWord,

    // Actions — lyric line click
    handleLyricLineClick,

    // Actions — edit mode
    toggleEditMode,
    handleLineTimeEdit,
    getEditWordTime,
    getEditLineTime,
    handleSaveEdits,
    openWordPopover,
    closeWordPopover,
    commitPopoverValue,
    formatTimeMs,

    // Actions — lyrics text editing + "From vocal" generation
    textEditMode,
    beginTextEdit,
    cancelTextEdit,
    applyTextEdit,
    importWhisperLyrics,

    // Actions — LRC gen
    startLrcGen,
    handleNextLine,
    handleNextWord,
    handleMarkerSample,
    handleRedoCurrentLine,
    redoTargetLine,
    handleLrcGenFinish,
    applyAutoWordSync,
    handleLrcGenReset,
    handleDownloadLrc,
    handleDownloadEnhancedLrc,
    handleDownloadLyricsfile,
    getGenLines,

    // Lyric versions
    lyricsVersions,
    activeVersionKind,
    switchVersion,
    deleteVersion,
    clearLyrics,

    // Actions — block management
    handleMarkBlock,
    handleUnlinkInstance,
    handleDeleteBlock,
    handleAddInstance,
    handleEditBlock,
    getBlockColor,
    getBlockById,
    getBlockForLine,

    // Loop lyrics
    loopStartLyricIdx,
    setLoopStartLyricIdx,
    loopEndLyricIdx,
    setLoopEndLyricIdx,
    handleSetLoopLyric,

    // Helpers
    hasMultipleSections,
  } = useStemMixerLyricsController({
    /* eslint-disable solid/reactivity */
    sessionId: props.sessionId,
    songTitle: props.songTitle,
    /* eslint-enable solid/reactivity */
    duration: audio.duration,
    playing: audio.playing,
    elapsed: audio.audibleElapsed,
    // Lets the lyric display end lines when the vocal actually stops.
    // Lazy closure: pitchAnalysis is initialized after this controller,
    // and the accessor is only invoked from memos once setup completes.
    melodyNotes: () => pitchAnalysis.editableNotes(),
    // Untimed lyrics are timed against the notes as the analysis found them,
    // not the cleaned-up ones: those join a phrase into a few long notes,
    // and the breaths between lines go with them.
    vocalNotes: () => pitchAnalysis.offlineMergedNotes(),
    seekToWithWindow,
    // The standalone karaoke stage reads from across the room: big centered
    // lyrics by default, with page-local alignment prefs.
    ...(isPerformancePreset
      ? {
          defaultFontSize: 2.4,
          defaultAlign: 'center' as const,
          alignPrefsKey: 'pitchperfect_kn_lyrics_align',
        }
      : {}),
  })

  createEffect(() => {
    lyricsMappingActiveForAudio = lrcGenMode()
  })

  // Backfill holder refs that audio controller needs
  setUserScrolledForAudio = setUserScrolled

  // A seek the room asks for (the system's progress bar seeks through it)
  // lands as a tapped line does. The line sung there is found at once, not
  // on the next frame, which never comes while the app is behind another
  // one; and the stage puts that line back in the middle even if the singer
  // had scrolled away.
  const [lyricsRefollow, setLyricsRefollow] = createSignal(0)
  const seekLikeLine = (seconds: number): void => {
    seekToWithWindow(seconds)
    updateCurrentLine()
    setLyricsRefollow((count) => count + 1)
  }

  // ── Loop lyric → audio time sync ──────────────────────────────────
  const onSetLoopLyric = (idx: number) => {
    handleSetLoopLyric(idx)
    const a = loopStartLyricIdx()
    const b = loopEndLyricIdx()
    const parsed = stableParsedLyrics()
    if (a !== null) {
      const entryA = parsed.get(a)
      if (entryA) audio.setLoopStart(entryA.time)
    }
    if (b !== null) {
      const entryB = parsed.get(b)
      if (entryB) {
        audio.setLoopEnd(entryB.endTime)
        audio.setLoopEnabled(true)
      }
    } else {
      audio.setLoopEnd(null)
      audio.setLoopEnabled(false)
    }
  }

  // Set an A or B loop point at an explicit time. Shared by the transport A/B
  // buttons and the A/B keys (playhead time) and the waveform right-click
  // menu (clicked time). A point on the wrong side of the other one, or
  // within 0.1 s of it, is refused and the toast says why (loop-points.ts).
  // Setting B enables the loop; setting A alone just marks the start (drawn
  // immediately by the canvas overlay). A mark dragged or stepped along the
  // timeline is a 'move': same rule, and the loop stays on or off.
  const applyLoopPoint = (
    which: 'A' | 'B',
    time: number,
    how: 'set' | 'move' = 'set',
  ) => {
    const reason = placeLoopPointAt(which, time, how)
    if (reason !== null) {
      showNotification(reason, 'warning', { channel: LOOP_POINT_CHANNEL })
    }
  }
  /** Place a point; why it was refused, or null once it is placed. */
  const placeLoopPointAt = (
    which: 'A' | 'B',
    time: number,
    how: 'set' | 'move' = 'set',
  ): string | null => {
    const result =
      how === 'move'
        ? audio.moveLoopPoint(which, time)
        : audio.placeLoopPoint(which, time)
    if (!result.placed) return result.reason
    // A refusal still on screen no longer describes the loop.
    removeNotificationsByChannel(LOOP_POINT_CHANNEL)
    canvas.queueCanvasRedraw()
    return null
  }

  // Waveform/pitch-canvas right-click → a small loop menu at the clicked time
  // (mirrors the lyric-line right-click). The native context menu offered
  // nothing useful here.
  const [loopMenu, setLoopMenu] = createSignal<LoopPoint | null>(null)
  const openLoopMenu = (e: MouseEvent) => {
    e.preventDefault()
    const targetCanvas = e.currentTarget as HTMLCanvasElement | null
    if (!targetCanvas) return
    const time = Math.max(
      0,
      Math.min(
        audio.duration(),
        canvas.timelineTimeAtClientX(e.clientX, targetCanvas),
      ),
    )
    setLoopMenu({ x: e.clientX, y: e.clientY, time, anchor: targetCanvas })
  }
  const clearLoopFromMenu = () => {
    audio.clearLoop()
    setLoopStartLyricIdx(null)
    setLoopEndLyricIdx(null)
    canvas.queueCanvasRedraw()
  }

  // More's switch between the studio's word times and the song's old timing.
  const wordTimesSwitch = createWordTimesSwitch({
    versions: lyricsVersions,
    activeKind: activeVersionKind,
    hasHandWork: () =>
      blocks().length > 0 || hasSavedGenProgress(props.sessionId),
    switchTo: switchVersion,
  })

  // The phone stage's More (KaraokeMoreSheet): the capsule's speed and loop.
  // A refused point's reason goes back to the sheet, which shows it where
  // the singer is looking; the toggle follows the L key's rule.
  const phoneMore: KaraokeMoreBinding = {
    speed: audio.speed,
    onSpeed: audio.setSpeed,
    loopStart: audio.loopStart,
    loopEnd: audio.loopEnd,
    loopOn: audio.loopEnabled,
    onSetPoint: (which) => placeLoopPointAt(which, audio.elapsed()),
    onToggleLoop: () => {
      const ready = hasPlayableLoop(audio.loopStart(), audio.loopEnd())
      audio.setLoopEnabled((on) => !on && ready)
      canvas.queueCanvasRedraw()
    },
    onClearLoop: clearLoopFromMenu,
  }

  // ── What the analysers are allowed to read ─────────────────────
  //
  // `vocal().buffer` is not always audio. A streamed stem puts a peak
  // envelope there — a few kHz, one channel, built for the waveform lane to
  // draw and nothing else (see `stem-peak-envelope.ts`). Playback never
  // touches it; the stream does that. But a pitch detector, an onset detector
  // and Whisper would all read it quite happily and return confident nonsense,
  // so they ask for this instead and get null when there are no real samples.
  //
  // Not a hypothetical: the phone stage runs an analysis by itself the first
  // time the singer turns note glyphs on, and an iPad in landscape is
  // classified `mobile` and is wide enough to render the whole studio.
  const vocalIsStreamed = (): boolean => vocal().stream != null
  const analysableVocal = (): AudioBuffer | null => analysableBuffer(vocal())

  /** Say why an analysis cannot run here. True when it cannot. */
  const refuseStreamedAnalysis = (): boolean => {
    if (!vocalIsStreamed()) return false
    showNotification(
      'This device streams the song to stay within memory, and vocal analysis needs the whole thing decoded. Open this song on a computer to analyze it.',
      'warning',
    )
    return true
  }

  // ── Pitch Analysis controller ──────────────────────────────────
  const pitchAnalysis = useStemMixerPitchAnalysisController({
    // eslint-disable-next-line solid/reactivity
    sessionId: props.sessionId,
    vocalBuffer: () => analysableVocal(),
    // A phone streams the song: the analysis then gathers the vocal from its
    // stream instead (streamed-vocal-samples.ts). The other analyses (onsets,
    // Whisper) still need `analysableVocal`.
    vocalStream: () => vocal().stream ?? null,
    // The tempo reads best from the band: the instrumental when the song has
    // one (null until it decodes), else the vocal. A streamed stem has no
    // samples to read, and its song keeps the BPM box as it is.
    tempoSource: () =>
      (instrumental().url ?? '') !== ''
        ? analysableBuffer(instrumental())
        : analysableVocal(),
    sampleRate: () => audio.getAudioCtx()?.sampleRate ?? 44100,
    // The realtime history is kept as heard, so this joins it in that key.
    // Untracked: a key change must not re-send it over a running history.
    setPitchHistory: (h) => {
      audio.setPitchHistory(
        transposePitchReadings(h, untrack(audio.effectiveShift)),
      )
    },
    showNotification,
  })

  /** The pitch analysis can run: on a decoded vocal, or on a streamed one. */
  const vocalForNotes = (): boolean => pitchAnalysis.canAnalyse()

  // ── What the singer sees follows what they hear ────────────────
  const keyView = useStemMixerKeyView({
    key,
    heardShift: audio.effectiveShift,
    engineAvailable: audio.keyShiftAvailable,
    editMode: pitchAnalysis.editMode,
    detectedKey: pitchAnalysis.detectedKey,
    notify: findKeyNotices.notify,
  })
  // The key controls hold find my key's notices while open and say them
  // themselves: the phone's key sheet, and the rail's key panel.
  const keyBinding: KeyShiftBinding = {
    ...keyView.binding,
    notice: findKeyNotices.notice,
    holdNotices: findKeyNotices.hold,
  }
  const displayNotes = keyView.createShownNotes(pitchAnalysis.editableNotes)
  const displayBaseNotes = keyView.createShownNotes(pitchAnalysis.baseNotes)
  // ── The MIDI Melody panel's one melody ────────────────────────
  // Its roll, its Notes view and Download MIDI hold the same notes: Pitch
  // Studio's effective notes once an analysis exists, the raw detection
  // before (vocal-notation.ts). The roll and the staff show them as heard.
  const melody = createMemo(() =>
    panelMelody(
      pitchAnalysis.baseNotes().length > 0
        ? pitchAnalysis.editableNotes()
        : null,
      midiNotes(),
      pitchAnalysis.songBpm(),
    ),
  )
  const shownMelodyNotes = keyView.createShownNotes(() => melody().notes)
  // In the song's own key, as the stems download.
  shownMelodyForAudio = melody
  const [midiView, setMidiView] = createPersistedSignal<MidiMelodyView>(
    'mp_mixer_midi_view',
    'roll',
    {
      validator: (value): value is MidiMelodyView =>
        value === 'roll' || value === 'notes',
    },
  )
  /** The Notes view, in the key being heard, following the transport. */
  const midiNotesBody = (): JSX.Element => (
    <MidiMelodyNotes
      notes={shownMelodyNotes}
      bpm={() => melody().bpm}
      musicKey={() =>
        transposeKeyName(
          pitchAnalysis.songKey(),
          audio.effectiveShift(),
          pitchAnalysis.songScale().includes('minor') ? 'minor' : 'major',
        )
      }
      scaleType={pitchAnalysis.songScale}
      title={() => stripAudioExtension(props.songTitle ?? '').trim()}
      elapsed={audio.elapsed}
      playing={audio.playing}
      jumps={audio.jumps}
      onSeek={(seconds) => audio.seekTo(seconds)}
    />
  )
  const displaySegmentedNotes = keyView.createShownNotes(
    pitchAnalysis.offlineSegmentedNotes,
  )
  const displayOfflineHistory = keyView.createShownReadings(
    pitchAnalysis.offlinePitchHistory,
  )

  const closePitchTools = (): void => {
    pitchAnalysis.setPanelOpen(false)
    pitchAnalysis.setEditMode(false)
    pitchAnalysis.setSelectedNoteId(null)
  }

  // ── Canvas controller ──────────────────────────────────────────
  const [showNoteLabels, setShowNoteLabels] = createPersistedSignal<boolean>(
    'pitchperfect_show_note_labels',
    false,
  )
  const [showLyricLabels, setShowLyricLabels] = createPersistedSignal<boolean>(
    'pitchperfect_show_lyric_labels',
    false,
  )
  const [showLyricNoteLabels, setShowLyricNoteLabels] =
    createPersistedSignal<boolean>('pitchperfect_show_lyric_note_labels', false)
  // Plot the user's live mic pitch as a continuous violet line over the
  // orange vocal reference, and label the user's violet note layer.
  const [showMicLine, setShowMicLine] = createPersistedSignal<boolean>(
    'pitchperfect_show_mic_line',
    false,
  )
  const [showUserNoteLabels, setShowUserNoteLabels] =
    createPersistedSignal<boolean>('pitchperfect_show_user_note_labels', false)
  // Scoring diff bars (vertical sung-vs-reference connectors) are a debug
  // visual — noisy while actually singing, so off by default.
  const [showScoreDiffBars, setShowScoreDiffBars] =
    createPersistedSignal<boolean>('pitchperfect_show_score_diff_bars', false)

  const whisper = useWhisperTranscription({
    getAudioBuffer: () => analysableVocal(),
    logTag: 'StemMixer',
    // eslint-disable-next-line solid/reactivity
    sessionId: props.sessionId,
    // Song identity in every transcription log line (owner request).
    get label() {
      return props.songTitle
    },
    onTranscriptionComplete: (segments) => {
      // Log alignment comparison after transcription
      setTimeout(() => {
        const r = alignmentResult()
        const currentSegmented = pitchAnalysis.offlineSegmentedNotes()
        const currentMerged = pitchAnalysis.offlineMergedNotes()
        formatAlignmentDebugLog('StemMixer', r)
        logAlignmentComparison(
          'StemMixer',
          currentMerged,
          currentSegmented,
          segments,
        )

        // Show warnings if transcription was poor or failed — but stay quiet
        // during karaoke playlist playback, where the focus is singing, not
        // lyric-sync accuracy. (Still shown for single, non-playlist sessions.)
        if (!playlist.isPlaylistActive()) {
          if (segments.length === 0) {
            showNotification(
              'Transcription timed out or failed. You may need to provide better lyrics or sync manually.',
              'error',
            )
          } else if (r.totalWords > 0 && r.accuracy < 0.25) {
            showNotification(
              `Alignment accuracy is very low (${(r.accuracy * 100).toFixed(0)}%). The lyrics might be incorrect.`,
              'error',
            )
          }
        }
      }, 0)
    },
  })
  // Aliases for backward compatibility with prop-passing
  const whisperStatus = whisper.status
  const whisperProgress = whisper.progress
  const transcribeElapsed = whisper.elapsed
  const whisperLanguage = whisper.language
  const setWhisperLanguage = whisper.setLanguage

  // ── Alignment note source toggle ────────────────────────────────
  const [useDenoised, setUseDenoised] = createSignal(true)
  // Expose for console debugging: window.__stemMixerDebug.setUseDenoised(false)
  ;(globalThis as Record<string, unknown>).__stemMixerDebug = {
    ...(((globalThis as Record<string, unknown>).__stemMixerDebug as object) ??
      {}),
    useDenoised,
    setUseDenoised,
    performance: {
      start: audio.startPerformanceDebug,
      stop: audio.stopPerformanceDebug,
      snapshot: audio.getPerformanceSnapshot,
      help: 'Call start() before playback to log RAF, analysis, and canvas timings every 2 seconds; call stop() for the final sample.',
    },
  }

  // ── Pitch-word alignment memo ────────────────────────────────
  // The note-source ladder is selectAlignmentNotes() in
  // transcription-alignment-utils.ts (Slice C). What stays here is the part
  // that has to: reading the signals, and the diagnostics that name which
  // source won. `canonicalLrcLines()` in particular is read lazily, AFTER the
  // no-notes return — hoisting it would subscribe this memo to every lyric
  // edit even with nothing to align, and each recompute hands downstream a
  // fresh object.
  const alignmentResult = createMemo<AlignmentResult>(() => {
    // Always read both signals unconditionally for proper SolidJS tracking
    const segmentedNotes = pitchAnalysis.offlineSegmentedNotes()
    const mergedNotes = pitchAnalysis.offlineMergedNotes()
    const wsSegs = whisper.segments()

    const { notes: merged, noteSource } = selectAlignmentNotes({
      preferDenoised: useDenoised(),
      segmentedNotes,
      mergedNotes,
      // Kept as heard; the alignment works in the song's own key, and the
      // glyphs are moved back for display.
      realtimePitchHistory: transposePitchReadings(
        audio.getPitchHistory(),
        -untrack(audio.effectiveShift),
      ),
    })

    if (merged.length === 0) {
      console.log(
        `[StemMixer] Alignment: no notes available (denoised=${segmentedNotes.length}, raw-offline=${mergedNotes.length}, whisper=${wsSegs.length})`,
      )
      return emptyAlignmentResult()
    }

    // Word-window source priority: word-timed LRC (user taps / enhanced LRC)
    // beats whisper. Whisper beats line-only LRC provided Whisper match quality
    // is acceptable (>= 0.25); otherwise line-only LRC is preferred.
    const lrc = canonicalLrcLines()
    const { segments, wordSource } = selectAlignmentSegments(wsSegs, lrc)

    if (segments.length === 0) {
      console.log(
        `[StemMixer] Alignment: no word segments (${noteSource} has ${merged.length} notes but no whisper/LRC segments)`,
      )
      return emptyAlignmentResult()
    }

    console.log(
      `[StemMixer] Alignment using ${noteSource} notes x ${wordSource} words (${merged.length} notes, ${segments.length} word segments)`,
    )
    return computeAlignment(merged, segments)
  })
  const displayAlignedWords = keyView.createShownWords(
    () => alignmentResult().alignedWords,
  )

  const canvas = useStemMixerCanvasController({
    duration: audio.duration,
    elapsed: audio.elapsed,
    windowStart: audio.windowStart,
    windowDuration: audio.windowDuration,
    tracks,
    vocal,
    getPitchHistory: () =>
      pitchAnalysis.pitchSourceMode() === 'offline'
        ? displayOfflineHistory()
        : audio.getPitchHistory(),
    getMicPitchHistory: mic.getMicPitchHistory,
    micActive: mic.micActive,
    currentPitch: audio.currentPitch,
    melodyNotes: shownMelodyNotes,
    showNoteLabels,
    showLyricLabels,
    showMicLine,
    showUserNoteLabels,
    showScoreDiffBars,
    alignedWords: displayAlignedWords,
    seekTo: audio.seekTo,
    setWindowStart: audio.setWindowStart,
    setWindowDuration: audio.setWindowDuration,
    PITCH_WINDOW_FILL_RATIO,
    loopEnabled: audio.loopEnabled,
    loopStart: audio.loopStart,
    loopEnd: audio.loopEnd,
    setLoopStart: audio.setLoopStart,
    setLoopEnd: audio.setLoopEnd,
    onCanvasVerticalPinch: (canvasId, deltaY) => {
      // Pitch Studio's chart fills the screen: no height of its panel's.
      if (!pitchAnalysis.editMode()) layout.pinchFixedPanel(canvasId, deltaY)
    },
    // Pitch edit mode
    editMode: pitchAnalysis.editMode,
    editableNotes: displayNotes,
    baseNotes: displayBaseNotes,
    pitchView: pitchAnalysis.pitchView,
    selectedNoteId: pitchAnalysis.selectedNoteId,
    onSelectNote: pitchAnalysis.setSelectedNoteId,
    onBeginEdit: pitchAnalysis.beginEdit,
    onPreviewEdit: pitchAnalysis.previewEdit,
    onEndEdit: pitchAnalysis.endEdit,
    // Mapped word ticks on the overview — only while the mapper is open.
    wordMarkers,
    showWordMarkers: () => lrcGenMode() && showWordMarkers(),
    activeWordMarker: () => (lrcGenMode() ? activeWordMarker() : null),
    onWordMarkerPick: (lineIdx, wordIdx, time) => {
      audio.seekTo(time)
      focusGenWord(lineIdx, wordIdx)
    },
    onWordMarkerMove: (lineIdx, wordIdx, time) => {
      moveWordStart(lineIdx, wordIdx, time)
    },
  })

  // Backfill mutable holders so audio controller can reach canvas + lyrics
  Object.assign(canvasForAudio, {
    syncCanvasSizes: canvas.syncCanvasSizes,
    drawWaveformOverview: canvas.drawWaveformOverview,
    drawLiveWaveform: canvas.drawLiveWaveform,
    drawPitchCanvas: canvas.drawPitchCanvas,
    drawMidiCanvas: canvas.drawMidiCanvas,
    isUserPanning: canvas.isUserPanning,
  })

  // Repaint the pitch canvas when edit-mode state changes (toggle, selection,
  // or the effective notes after an edit).
  createEffect(() => {
    pitchAnalysis.editMode()
    pitchAnalysis.selectedNoteId()
    pitchAnalysis.editableNotes()
    pitchAnalysis.pitchView()
    pitchAnalysis.baseNotes()
    canvas.queueCanvasRedraw()
  })

  const exitPitchStudio = (): void => {
    pitchAnalysis.setEditMode(false)
    pitchAnalysis.setSelectedNoteId(null)
    canvas.queueCanvasRedraw()
  }

  const enterPitchStudio = (): void => {
    setShowPitch(true)
    pitchAnalysis.setSelectedNoteId(null)
    pitchAnalysis.setEditMode(true)
    canvas.queueCanvasRedraw()
  }

  const selectedPitchNote = () => {
    const selectedId = pitchAnalysis.selectedNoteId()
    if (selectedId === null) return null
    return (
      pitchAnalysis.editableNotes().find((note) => note.id === selectedId) ??
      null
    )
  }

  const nudgeSelectedPitch = (semitones: number): void => {
    const note = selectedPitchNote()
    if (note === null) return
    const midi = Math.max(0, Math.min(127, note.midi + semitones))
    if (midi === note.midi) return

    pitchAnalysis.beginEdit()
    pitchAnalysis.previewEdit(note, {
      midi,
    })
    pitchAnalysis.endEdit()
    canvas.queueCanvasRedraw()
  }

  const setPitchStudioWindow = (nextDuration: number): void => {
    const songDuration = audio.duration()
    if (songDuration <= 0) return
    const center = audio.windowStart() + audio.windowDuration() / 2
    const next = clampOverviewWindow(
      center - nextDuration / 2,
      nextDuration,
      songDuration,
    )
    audio.setWindowDuration(next.duration)
    audio.setWindowStart(next.start)
    canvas.queueCanvasRedraw()
  }

  const fitPitchStudio = (): void => {
    const songDuration = audio.duration()
    if (songDuration <= 0) return
    audio.setWindowStart(0)
    audio.setWindowDuration(songDuration)
    canvas.queueCanvasRedraw()
  }

  // ── Melody audition synth ──────────────────────────────────────
  const melodyAudition = useStemMixerMelodyAuditionController({
    audio,
    pitchAnalysis: { offlineSegmentedNotes: displaySegmentedNotes },
  })
  updateCurrentLineForAudio = updateCurrentLine
  setCurrentLineIdxForAudio = setCurrentLineIdx

  // ── Layout Management ──────────────────────────────────────────
  const layout = useStemMixerLayoutController({
    getWorkspaceRef: () => workspaceRef,
    canvas,
    // The standalone karaoke page opens on the performance stage (big
    // centered lyrics) and keeps its layout prefs apart from the studio's.
    ...(isPerformancePreset
      ? {
          prefsKey: 'pitchperfect_kn_workspace_prefs',
          defaultLayout: 'performance' as const,
        }
      : {}),
    tourRunning: () => props.tourRunning?.() === true,
    laneCount: () => tracks().filter((track) => track.buffer).length,
    midiShown: () => showMidi(),
  })
  // The tour's first step points at the stem controls, which live in the sidebar,
  // so the sidebar shows while the tour runs even if the singer hid it.
  // Hidden, the step had no target and spotlighted nothing. Derived, not
  // written: the saved choice is never touched, so the sidebar is hidden
  // again the moment the tour ends, however it ends and even if this mixer
  // was remounted under it.
  const sidebarHidden = (): boolean =>
    layout.sidebarHidden() && props.tourRunning?.() !== true

  // ── Derived helpers ───────────────────────────────────────────
  const showMidi = () =>
    props.practiceMode === 'midi' || props.requestedStems?.midi === true

  const onWorkspaceWheel = (e: WheelEvent) => {
    e.preventDefault()
    // Proportional step, clamped to the SONG — the old fixed 5s step
    // inside a hardcoded 10..150s range meant an 18-minute song snapped
    // to 150s on the first wheel tick and the window could overhang the
    // ending, which desynced the overview from the playhead.
    const prev = audio.windowDuration()
    const step = Math.max(5, prev * 0.12)
    const next = clampOverviewWindow(
      audio.windowStart(),
      prev + (e.deltaY > 0 ? step : -step),
      audio.duration(),
    )
    audio.setWindowDuration(next.duration)
    audio.setWindowStart(next.start)
  }

  // ── Lyrics panel props bundle ──────────────────────────────────
  const lyricsPanel = {
    lyricsAlign,
    lyricsLines,
    lrcLines,
    currentLineIdx,
    lyricsSource,
    lyricsLoading,
    songMatches,
    songClosest,
    showSongPicker,
    setShowSongPicker,
    songPickerAutoFocus,
    songPickerQuery,
    setSongPickerQuery,
    lyricsFontSize,
    setLyricsFontSize,
    lyricsColumns,
    setLyricsColumns,
    editMode,
    setEditMode,
    setEditBuffer,
    editPopover,
    textEditMode,
    onTextEditSave: applyTextEdit,
    onTextEditCancel: cancelTextEdit,
    lrcGenMode,
    lrcGenLineIdx,
    lrcGenWordIdx,
    lrcGenInputMode,
    setLrcGenInputMode,
    lrcGenPass,
    setLrcGenPass,
    wordPassProgress,
    genShiftMs,
    shiftGenTimings,
    showWordMarkers,
    setShowWordMarkers,
    letterMode,
    setLetterMode,
    letterTarget,
    openLetterTarget,
    closeLetterTarget,
    letterSplits,
    setLetterSplit,
    clearLetterSplit,
    suggestSyllableSplits,
    syllableSuggestState,
    previewLineIdx,
    liveHighlight,
    setLiveHighlight,
    highlightWord,
    toggleLinePreview,
    setPreviewLoop,
    lrcTimingOffsetMs,
    setLrcTimingOffsetMs,
    blocks,
    blockInstances,
    blockMarkMode,
    setBlockMarkMode,
    markStartLine,
    setMarkStartLine,
    markEndLine,
    setMarkEndLine,
    blockEditTarget,
    setBlockEditTarget,
    canonicalLrcLines,
    stableParsedLyrics,
    blockStarts,
    displayLines,
    genViewData,
    hasMultipleSections,
    handleNextLine,
    handleNextWord,
    handleMarkerSample,
    handleRedoCurrentLine,
    redoTargetLine,
    handleLrcGenFinish,
    handleLrcGenReset,
    handleSaveEdits,
    handleLineTimeEdit,
    getEditWordTime,
    getEditLineTime,
    openWordPopover,
    closeWordPopover,
    commitPopoverValue,
    formatTimeMs,
    handleLyricLineClick,
    handleMarkBlock,
    handleUnlinkInstance,
    handleDeleteBlock,
    handleAddInstance,
    handleEditBlock,
    getBlockColor,
    getBlockById,
    getBlockForLine,
    computeActiveWord,
    getGenLines,
    cancelSearch,
    handleLyricsUpload,
    handleSongPick,
    handleSongPickerRefine,
    playing: audio.playing,
    elapsed: audio.audibleElapsed,
    duration: audio.duration,
    handleSeekToTime: (t: number) => audio.seekTo(t),
    playbackSpeed: audio.speed,
    setPlaybackSpeed: audio.setSpeed,
    handlePlay: () => asPlaybackCause('button', audio.handlePlay),
    handlePause: () => asPlaybackCause('button', audio.handlePause),
    formatTime: canvas.formatTime,
    setCanvasRef: canvas.setCanvasRef,
    // eslint-disable-next-line solid/reactivity
    songTitle: props.songTitle,
    // eslint-disable-next-line solid/reactivity
    sessionId: props.sessionId,
    lrclibSearchUrl,
    triggerChangeFile: () => lyricsFileInputRef?.click(),
    handleRemoveLyrics: () => {
      confirm.request({
        title: 'Remove lyrics?',
        message:
          'This deletes the lyrics and word timings for this song and returns to the "no lyrics" screen. This cannot be undone.',
        confirmLabel: 'Remove',
        confirmIcon: <AlertTriangle />,
        onConfirm: () => clearLyrics(),
      })
    },
    handlePasteLyricsHeader: () => {
      void (async () => {
        try {
          const text = await navigator.clipboard.readText()
          if (!text || text.trim().length === 0) return
          confirm.request({
            title: 'Overwrite lyrics?',
            message:
              'This replaces the current lyrics and word timings with the clipboard content. This cannot be undone.',
            confirmLabel: 'Overwrite',
            confirmIcon: <AlertTriangle />,
            onConfirm: () => {
              const isLrc = /^\[\d{1,3}:\d{2}/.test(text.trim())
              const baseName = props.songTitle
                ? props.songTitle.replace(/[^a-zA-Z0-9_-]/g, '_')
                : 'clipboard'
              handleLyricsUpload({
                text,
                format: isLrc ? 'lrc' : 'txt',
                filename: `${baseName}.${isLrc ? 'lrc' : 'txt'}`,
              })
            },
          })
        } catch (err) {
          console.warn('Clipboard paste failed', err)
          import('@/stores/notifications-store').then(
            ({ showNotification }) => {
              showNotification(
                'Browser blocked clipboard access. Cannot paste from header.',
                'warning',
              )
            },
          )
        }
      })()
    },
    loopStartLyricIdx,
    loopEndLyricIdx,
    onSetLoopLyric,
  }

  // ── Auto word-sync ───────────────────────────────────────────
  // One click: detect onsets on the separated vocal stem and time every
  // lyric word automatically (docs/plans/lyrics-word-sync.md).
  const autoSyncWords = () => {
    if (refuseStreamedAnalysis()) return
    const buf = analysableVocal()
    if (!buf) {
      showNotification(
        'Wait for the song to finish loading, then try again',
        'warning',
      )
      return
    }
    const runSync = () => {
      const { linesSynced } = applyAutoWordSync(detectVocalOnsets(buf))
      if (linesSynced > 0) {
        showNotification(
          `Word sync drafted for ${linesSynced} lines. Words now light up as they're sung`,
          'success',
        )
      } else {
        showNotification(
          'Auto word-sync needs line-timed lyrics. Load an LRC or run LRC Gen first',
          'warning',
        )
      }
    }
    // Same data-loss guard as the lyrics paste path: existing word timings
    // (possibly hand-tapped) are replaced wholesale and there is no undo.
    if (Object.keys(wordTimings()).length > 0) {
      confirm.request({
        title: 'Replace word timings?',
        message:
          'Auto word-sync will replace the existing word timings for this song, including any you tapped by hand. This cannot be undone.',
        confirmLabel: 'Replace',
        confirmIcon: <AlertTriangle />,
        onConfirm: runSync,
      })
      return
    }
    runSync()
  }

  // ── Volume / Mute / Solo ─────────────────────────────────────
  // One label-keyed updater covers the named tracks AND the dynamic extras
  // (labels are unique: Vocal/Instrumental/MIDI vs Drums/Bass/Guitar/…).
  const setTrackByLabel = (
    label: string,
    update: (prev: StemTrack) => StemTrack,
  ) => {
    if (label === 'Vocal') setVocal(update)
    else if (label === 'Instrumental') setInstrumental(update)
    else if (label === 'MIDI') setMidi(update)
    else
      setExtras((list) => list.map((t) => (t.label === label ? update(t) : t)))
  }

  /** Commit one coherent mixer snapshot to both Solid state and Web Audio.
   *  Every control uses this path so mute, solo, and faders cannot disagree
   *  about which tracks should reach the master bus. */
  const commitStemMix = (nextTracks: readonly StemTrack[]) => {
    const hasSolo = stemMixHasSolo(nextTracks)
    batch(() => {
      for (const next of nextTracks) {
        if (next.gainNode) {
          audio.moveStemLevel(
            next.gainNode,
            sliderToGain(stemTrackOutputLevel(next, hasSolo)),
          )
        }
        setTrackByLabel(next.label, (prev) => ({
          ...prev,
          muted: next.muted,
          soloed: next.soloed,
          volume: next.volume,
        }))
      }
    })
  }

  const setTrackVolume = (label: string, volume: number) => {
    commitStemMix(setStemVolume(tracks(), label, volume))
  }

  const toggleMute = (label: string) => {
    commitStemMix(toggleStemMute(tracks(), label))
  }

  const toggleSolo = (label: string) => {
    commitStemMix(toggleStemSolo(tracks(), label))
  }

  // ── Voice commands (mixer-owned) ─────────────────────────────
  // Rebuilt whenever the track list changes so the phrase lists follow the
  // stems actually in the mix; registered for this mixer's lifetime and
  // gated to the Karaoke tab so the phrases go quiet elsewhere. Handlers
  // are the SAME functions the mixer's own buttons call.
  const stemVoiceCommands = createMemo(() =>
    createStemMixerVoiceCommands({
      playing: audio.playing,
      elapsed: audio.elapsed,
      duration: audio.duration,
      play: () => asPlaybackCause('voice', audio.handlePlay),
      pause: () => asPlaybackCause('voice', audio.handlePause),
      stop: () => asPlaybackCause('voice', audio.handleStop),
      seekToTime: audio.seekTo,
      tracks,
      toggleMute,
      toggleSolo,
      setTrackVolume,
      // Under a card of the page's the song waits: a spoken "play" too.
      available: () =>
        !pageCardUp() &&
        (activeTab() === TAB_KARAOKE || isStandaloneKaraokeSurface()),
      speed: audio.speed,
      setSpeed: audio.setSpeed,
      keyShift: key.keyShift,
      setKeyShift: key.setKeyShift,
      findMyKey: key.findMyKey,
      keyShiftDisabledReason: keyView.binding.disabledReason,
      loop: {
        enabled: audio.loopEnabled,
        setEnabled: audio.setLoopEnabled,
        start: audio.loopStart,
        setStart: audio.setLoopStart,
        end: audio.loopEnd,
        setEnd: audio.setLoopEnd,
        clear: audio.clearLoop,
      },
      songsSidebar: {
        isOpen: playlistSidebarOpen,
        // Mirrors the Songs button: mount on first open, pitch tools yield.
        open: () => {
          closePitchTools()
          setPlaylistSidebarMounted(true)
          setPlaylistSidebarOpen(true)
        },
        close: () => setPlaylistSidebarOpen(false),
      },
      playlist: {
        active: playlist.isPlaylistActive,
        next: handlePlaylistNext,
        prev: handlePlaylistPrev,
        random: () => {
          const entries = playlist.queue()
          if (entries.length === 0) return false
          let index = Math.floor(Math.random() * entries.length)
          if (entries.length > 1 && index === playlist.currentIndex()) {
            index = (index + 1) % entries.length
          }
          fadeThenSwitch(() => playlist.jumpTo(index))
          return true
        },
      },
    }),
  )
  // Read lazily per utterance by the voice dispatcher, deliberately outside
  // any tracked scope — commands are matched on demand, not re-rendered.
  // eslint-disable-next-line solid/reactivity
  onCleanup(registerVoiceCommands(() => stemVoiceCommands()))
  // The wake-word-required mode must treat karaoke playback as "music is
  // rolling" — this graph is invisible to App's own isPlaying.
  onCleanup(registerMusicPlayingSource(audio.playing))

  // ── Stem controls props bundle ─────────────────────────────────
  // ── Add-stem pills ───────────────────────────────────────────
  // Session part stems on this device but not yet in the mix. stemMeta
  // is stored metadata (no blob loads); the karaoke page especially
  // needs this — it stages vocal+instrumental with no stem-results view
  // to go back to.
  const [addingStem, setAddingStem] = createSignal<string | null>(null)
  // Part stems come from the stem BLOB table, not the session's
  // stemMeta: a full-band split writes its drums/bass/guitar/piano
  // blobs and never touches stemMeta (which describes the original
  // separation only), so the metadata read always returned nothing and
  // the pills never appeared. Metadata-only query, refreshed when a
  // background split lands.
  // A signal fed by an effect, NOT a createResource: the mixer mounts under
  // KaraokePage's Suspense boundary, and a resource read here suspends that
  // whole boundary — every song open flashed the entire Karaoke tab to the
  // skeleton, which reads as the app crashing and reloading. The pills can
  // simply appear when the metadata query lands.
  const [deviceStems, setDeviceStems] = createSignal<readonly UvrStemType[]>([])
  let deviceStemsLoad = 0
  onCleanup(() => {
    deviceStemsLoad += 1
  })
  // Tracked as a boolean, not as the registry itself: that record is replaced
  // on every progress tick of every session, and depending on it re-ran the
  // query below once per tick — a full read of this session's stem-blob rows
  // (whose legacy `data` is an ArrayBuffer, cloned out of IndexedDB whole)
  // just to look at a type string. Two runs is all the pills need: one on
  // open, one when a split for THIS session finishes.
  const splitRunning = createMemo(() => isStemSplitActive(props.sessionId))
  createEffect(() => {
    // A full-band split finishing mid-session adds parts under us.
    splitRunning()
    const sessionId = props.sessionId
    const load = (deviceStemsLoad += 1)
    void listStemTypes(sessionId).then((stems) => {
      if (load === deviceStemsLoad) setDeviceStems(stems)
    })
  })

  const addableStems = (): Array<{
    key: string
    label: string
    color: string
  }> => {
    const inMix = new Set(tracks().map((t) => t.label))
    return (deviceStems() ?? [])
      .filter((k): k is StemSplitPart => k in PART_STEM_DISPLAY)
      .filter((k) => !inMix.has(PART_STEM_DISPLAY[k].label))
      .map((k) => ({
        key: k,
        label: PART_STEM_DISPLAY[k].label,
        color: PART_STEM_DISPLAY[k].color,
      }))
  }

  const handleAddStem = async (key: string): Promise<void> => {
    if (addingStem() !== null) return
    setAddingStem(key)
    try {
      const part = key as StemSplitPart
      const url = await getStemBlobUrl(props.sessionId, part)
      if (url === null) {
        showNotification(
          "That stem isn't on this device anymore. Run the full-band split again to bring it back.",
          'warning',
        )
        return
      }
      const ok = await audio.addExtraStem({
        label: PART_STEM_DISPLAY[part].label,
        color: PART_STEM_DISPLAY[part].color,
        url,
      })
      if (!ok) {
        // Nothing holds it now, so let go immediately rather than carrying a
        // failed add's blob until unmount. Repeated retries are the case that
        // matters: each one mints another.
        revokeBlobUrl(url)
        showNotification("Couldn't load that stem. Try again.", 'error')
        return
      }
      stemUrlOwner.own(url)
    } finally {
      setAddingStem(null)
    }
  }

  const stemControls = {
    vocal,
    midi,
    instrumental,
    extras,
    anySoloed,
    toggleSolo,
    toggleMute,
    setTrackVolume,
    handleDownload: audio.handleDownload,
    addableStems,
    onAddStem: (key: string) => void handleAddStem(key),
    addingStem,
    /* eslint-disable solid/reactivity */
    practiceMode: props.practiceMode,
    requestedStems: props.requestedStems,
    /* eslint-enable solid/reactivity */
  }

  const micMonitor = {
    micActive: mic.micActive,
    monitorEnabled: mic.micMonitorEnabled,
    monitorVolume: mic.micMonitorVolume,
    onToggleMonitor: (enabled: boolean) => mic.setMicMonitor(enabled),
    onVolumeChange: (v: number) => mic.setMicMonitorVolume(v),
  }

  onMount(() => {
    audio.loadStems()
    loadLyrics()
    hosted?.attach({
      playing: audio.playing,
      interrupted: audio.interrupted,
      stalled: audio.stalled,
      loading: audio.loading,
      loadError: audio.loadError,
      overlayOpen: () => key.voiceTypePickerOpen() || mic.showScore(),
      elapsed: audio.elapsed,
      positionNow: () => audio.positionNow(),
      audibleElapsed: audio.audibleElapsed,
      jumps: audio.jumps,
      clockStarts: audio.clockStarts,
      speed: audio.speed,
      duration: audio.duration,
      hasNotes: () =>
        pitchAnalysis.offlineSegmentedNotes().length > 0 ||
        pitchAnalysis.offlineMergedNotes().length > 0,
      heardNoNotes: pitchAnalysis.heardNoNotes,
      // What the zen stage's lane draws (`ribbonNotes`), for a TV's stage.
      laneNotes: displayNotes,
      canFindNotes: () => canFindZenNotes(),
      findNotes: () => ensureZenNotes(),
      findingNotes: pitchAnalysis.isAnalyzing,
      notesProgress: pitchAnalysis.progress,
      musicLevel: audio.musicLevel,
      // A headset's play, or the lock screen's, while the next song waits for
      // the score to be closed: on to that one, not back to the old one.
      play: () => {
        if (nextAfterScore === undefined) audio.handlePlay()
        else handleScoreClose()
      },
      pause: () => audio.handlePause(),
      prepareToSuspend: () => audio.prepareToSuspend(),
      seek: seekLikeLine,
      resetMusicLevel: () => {
        audio.setMusicLevel(audio.musicLevelRange.defaultValue)
      },
      releaseMic: () => {
        if (mic.micActive()) void mic.toggleMic()
      },
      micOn: mic.micActive,
      resumeMic: () => {
        if (!mic.micActive()) void mic.toggleMic()
      },
      closeVoicePicker: () => {
        if (!key.voiceTypePickerOpen()) return false
        key.closeVoiceTypePicker()
        return true
      },
      closeScore: () => {
        if (!scoreModalOpen()) return false
        handleScoreClose()
        return true
      },
      guide: () => ({ volume: vocal().volume, muted: vocal().muted }),
      setGuide: (guide) => {
        setTrackVolume('Vocal', guide.volume)
        if (vocal().muted !== guide.muted) toggleMute('Vocal')
      },
      lyricGlance: () =>
        lyricGlance(
          stableParsedLyrics(),
          currentLineIdx(),
          audio.audibleElapsed(),
        ),
      lyricWindowScript: (title) =>
        lyricWindowScript({
          title,
          lines: stableParsedLyrics(),
          timed: canonicalLrcLines(),
          untimedCount: lyricsLines().length,
          duration: audio.duration(),
        }),
      key: keyBinding,
    })

    // Load cached data from IndexedDB in parallel:
    // 1. Whisper transcription (words + timestamps)
    // 2. Pitch analysis (denoised notes)
    // 3. Initialize whisper service (so re-transcription is possible) — see
    //    `eagerWhisper` for who skips the eager model download, and why a
    //    phone is one of them.
    void whisper.loadCachedTranscription()
    void pitchAnalysis.loadCachedAnalysis()
    // Named in the log because the model download is the largest allocation
    // opening a song can make, and it is invisible from the outside: it
    // happens in a worker, over the network, with no UI. A page that dies
    // shortly after mounting should say whether it had asked for it.
    if (IS_DIAGNOSTIC_BUILD) {
      console.info(
        `[stem-mixer] whisper eager=${String(eagerWhisper)} device=${deviceClass()} preset=${props.preset ?? 'studio'}`,
      )
    }
    if (eagerWhisper) whisper.initWhisper()

    canvas.initObserver()
    canvas.queueCanvasRedraw()

    // The import and score dialogs, the voice picker and the page's cards,
    // and any dialog, menu or listbox holding the focus, keep their own keys.
    // Without this the score dialog's keep-or-close decision had Space restart
    // playback and the letter shortcuts change the mixer behind it. The modal
    // ones keep them wherever the focus is: a press on a dialog's words can
    // drop it to the page behind.
    const layerAboveOwnsKeys = (
      target: EventTarget | null,
      ownStage?: string,
    ): boolean =>
      props.importOpen?.() === true ||
      pageCardUp() ||
      scoreModalOpen() ||
      key.voiceTypePickerOpen() ||
      isInsideOverlay(target, ownStage)

    // A card of the stage's own stands where the song would be: a playlist's,
    // before a song of it and after the last, the one for a song that did not
    // load, and in zen the one that shows it loading. Space is for its buttons.
    const cardForSong = (): boolean =>
      (isCurrentPlaylistSong() &&
        ['ready', 'countdown'].includes(playlist.phase())) ||
      playlist.phase() === 'summary' ||
      audio.loadError() !== '' ||
      (zenStage() && audio.loading())

    // Space plays and pauses from anywhere on the mixer, as in every room
    // (space-playback.ts): a focused button does not take it, a select or a
    // text field does. On the zen stage too, which is a dialog over the page
    // and the mixer's own screen: only a sheet or a menu over it keeps Space.
    onCleanup(
      installSpacePlaybackToggle({
        toggle: () => {
          if (audio.playing()) asPlaybackCause('key', audio.handlePause)
          else asPlaybackCause('key', audio.handlePlay)
        },
        ownsSpace: () =>
          !cardForSong() &&
          !layerAboveOwnsKeys(
            document.activeElement,
            '[data-testid="karaoke-mobile-stage"]',
          ),
        enabled: () => !audio.loading() && audio.loadError() === '',
      }),
    )

    // Letter shortcuts. Not while typing, and not in a modifier chord:
    // Ctrl+S saves the page, it does not seek.
    const handleKeyDown = (e: KeyboardEvent) => {
      if (layerAboveOwnsKeys(e.target) || isTypingTarget(e.target)) return
      if (e.ctrlKey || e.metaKey || e.altKey) return

      if (lrcGenMode() && lrcGenInputMode() === 'tap') {
        if (e.key === 'w' || e.key === 'W') {
          e.preventDefault()
          handleNextWord()
          return
        }
        if (e.key === 'l' || e.key === 'L') {
          e.preventDefault()
          handleNextLine()
          return
        }
      }

      if (e.key === 'm' || e.key === 'M') {
        if (layout.workspaceLayout() === 'fixed-2col') {
          layout.setSidebarHidden((prev) => !prev)
        }
      }

      // Loop shortcuts: A = set start, B = set end, S = seek to loop start,
      // L = toggle loop
      if (e.key === 'a' || e.key === 'A') {
        e.preventDefault()
        applyLoopPoint('A', audio.elapsed())
      }
      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault()
        applyLoopPoint('B', audio.elapsed())
      }
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault()
        const loopStart = audio.loopStart()
        if (audio.loopEnabled() && loopStart !== null) {
          audio.seekTo(loopStart)
        }
      }
      if (e.key === 'l' || e.key === 'L') {
        e.preventDefault()
        const ready = hasPlayableLoop(audio.loopStart(), audio.loopEnd())
        audio.setLoopEnabled((on) => !on && ready)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    ;(window as unknown as SmWindow).__smKeydown = handleKeyDown

    // Resize document-level listeners (grid + fixed)
    document.addEventListener('pointermove', layout.docResizeMove)
    document.addEventListener('pointerup', layout.docResizeEnd)
    ;(window as unknown as SmWindow).__smResizeMove = layout.docResizeMove
    ;(window as unknown as SmWindow).__smResizeEnd = layout.docResizeEnd
  })

  // SolidJS swaps canvas elements via Show blocks, so old observers are stale.
  createEffect(() => {
    layout.workspaceLayout() // track this signal
    canvas.reconnectObserver()
  })

  createEffect(() => {
    if (!audio.loading()) {
      canvas.queueCanvasRedraw()
    }
  })

  // Auto-seek + autoplay from Shazam match offset, or a one-shot voice
  // launch intent ("play a random song" should sing, not wait).
  let autoPlayHandled = false
  // A song left in the moment before it starts stays silent.
  let autoPlayTimer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(autoPlayTimer))
  createEffect(() => {
    if (autoPlayHandled) return
    if (audio.loading()) return
    if (audio.midiGenerating()) return
    if (audio.loadError()) return
    // The page's opening holds the song: it says when, and from where.
    if (props.opening !== undefined) return
    autoPlayHandled = true

    const voiceLaunch = consumeKaraokeAutoplayIntent()
    const seekSec = props.initialSeekSec
    console.log(
      '[StemMixer] Auto-play triggered. seekSec=',
      seekSec,
      'autoPlay=',
      props.autoPlay,
      'duration=',
      audio.duration(),
    )

    if (seekSec !== undefined && seekSec >= 0 && audio.duration() > 0) {
      const target = Math.min(seekSec, audio.duration() - 0.5)
      console.log(`[StemMixer] Seeking to match offset: ${target.toFixed(2)}s`)
      audio.seekTo(target)
    }
    if (props.autoPlay === true || voiceLaunch) {
      console.log('[StemMixer] Scheduling auto-play...')
      // Small delay to let the seek settle before starting playback
      autoPlayTimer = setTimeout(() => {
        // Read again as the timer fires: the host can take autoplay back in
        // between (the Karaoke room's Find by singing opening over a song
        // that has just loaded), and a song it no longer wants started must
        // not start under it. A voice launch was never the prop's to stop.
        if (!voiceLaunch && props.autoPlay !== true) return
        console.log('[StemMixer] Executing auto-play handlePlay()')
        asPlaybackCause('autoplay', audio.handlePlay)
      }, 150)
    }
  })

  // The visitor has gone on without the microphone since the page asked for it.
  let withoutMic = false
  /** A press on a microphone button of the stage's own, or the mixer's: they
      want it after all, should the browser still be asking. */
  const pressMic = async (): Promise<void> => {
    withoutMic = false
    await mic.toggleMic()
  }

  // Zen mic toggle: same engine the playlist scoring uses; surface a
  // denied/unavailable mic as a notification since the zen stage has no
  // inline error slot.
  const toggleZenMic = () => {
    void pressMic().then(() => {
      const err = mic.micError()
      if (err !== '') showNotification(err, 'error')
    })
  }

  // Zen note glyphs asked for notes with no analysis present — run the
  // denoised pipeline once; the alignment (and the glyphs) follow reactively.
  //
  // The stage is handed this only while calling it would start an analysis.
  // A vocal still loading cannot be analysed, nor a streamed one too long to
  // gather (streamed-vocal-samples.ts); a phone that streams a song of any
  // usual length now can (owner, 2026-10-23: an imported song never got its
  // pitch guide on iOS 27, which streams). Once the analysis has its notes
  // there is nothing left to ask for: a song with no word segments has no
  // notes to draw, and a tap would do nothing.
  const canFindZenNotes = (): boolean =>
    vocalForNotes() &&
    pitchAnalysis.offlineSegmentedNotes().length === 0 &&
    pitchAnalysis.offlineMergedNotes().length === 0
  const ensureZenNotes = () => {
    // Nobody asked for this one — the glyph toggle did — so it stays quiet
    // rather than toasting a limitation at a singer who was reaching for a
    // switch. The glyphs simply have nothing to draw.
    if (canFindZenNotes() && !pitchAnalysis.isAnalyzing()) {
      void pitchAnalysis.runAnalysis()
    }
  }

  // ── The page's opening ───────────────────────────────────────
  const stageOpening: StageOpening = {
    ready: () =>
      !audio.loading() && !audio.midiGenerating() && audio.loadError() === '',
    failed: () => audio.loadError() !== '',
    loadPercent: () =>
      audio.loadPhase() === 'downloading' && audio.totalBytes() !== null
        ? audio.loadProgress()
        : null,
    firstLine: () => firstSungLine(stableParsedLyrics().values()),
    micOn: mic.micActive,
    micLevel: mic.micLevel,
    openMic: async () => {
      withoutMic = false
      audio.ensureAudioCtx()
      if (!mic.micActive()) await mic.toggleMic()
      if (withoutMic && mic.micActive()) await mic.toggleMic()
      return mic.micActive()
    },
    wake: () => {
      withoutMic = true
      audio.ensureAudioCtx()
    },
  }
  const openingCard = (): JSX.Element => (
    <Show when={props.opening}>{(card) => card()(stageOpening)}</Show>
  )

  // ── The page's say in the run ────────────────────────────────
  const stageRun = createStageRun({
    audio,
    mic,
    capture: karaokeVoiceCapture,
    lines: () => stableParsedLyrics().values(),
    firstLine: stageOpening.firstLine,
    openMic: stageOpening.openMic,
  })

  // A song sung to in zen before anybody has found its notes is read for them,
  // so that the voice has something to ride. What counts is that the mic is
  // on, not how it came on: one turned on in the mixer, by a playlist's start
  // or while the song was loading drew nothing until it had been off and on.
  //
  // Quietly: the stage says how far the reading has got, and a toast stood
  // over Merc's count. The app's room asks for itself (its notes option, and
  // the stage's own mic button).
  const sungWithoutNotes = createMemo(
    () =>
      hosted === undefined &&
      zenStage() &&
      mic.micActive() &&
      stageOpening.ready() &&
      canFindZenNotes(),
  )
  createEffect(
    on(sungWithoutNotes, (unread) => {
      if (unread) void pitchAnalysis.runAnalysis({ quiet: true })
    }),
  )

  // ── "From vocal" lyrics generation ─────────────────────────────
  const {
    startWhisperTranscription,
    generateLyricsFromVocal,
    generatingFromVocal,
    generatingLabel,
  } = useStemMixerVocalLyricsController({
    pitchAnalysis,
    whisper,
    importWhisperLyrics,
    refuseTranscription: refuseStreamedAnalysis,
  })

  onCleanup(() => {
    audio.disconnectSources()
    cancelAnimationFrame(audio.getRafId())
    whisper.destroy()
    canvas.disconnectObserver()
    const smWin = window as unknown as SmWindow
    if (smWin.__smKeydown !== undefined) {
      window.removeEventListener('keydown', smWin.__smKeydown)
      delete smWin.__smKeydown
    }
    if (smWin.__smResizeMove !== undefined) {
      document.removeEventListener('pointermove', smWin.__smResizeMove)
      delete smWin.__smResizeMove
    }
    if (smWin.__smResizeEnd !== undefined) {
      document.removeEventListener('pointerup', smWin.__smResizeEnd)
      delete smWin.__smResizeEnd
    }
    // A lent context is the room's, and closing it would cost a gesture to
    // get back (REQ-NRM-038): the mixer takes its own nodes off it instead,
    // once the fade disconnectSources started has played out. Taken off at
    // once, a song left while it played stops mid-note: a click.
    if (hosted !== undefined) {
      const fading = audio.releaseLeft()
      if (fading > 0) {
        setTimeout(audio.detachGraph, fading)
      } else {
        audio.detachGraph()
      }
      return
    }
    // The mixer's own context: closing it stops it at once, so a song left
    // while it played closes it once that fade has played too. Closed under
    // the fade, the song stopped mid-note.
    const ctx = audio.getAudioCtx()
    const close = (): void => {
      ctx?.close().catch(() => {
        /* */
      })
      // Closing takes the nodes with it, but not the key graph's timers.
      audio.detachGraph()
    }
    const fading = audio.releaseLeft()
    if (fading > 0) {
      setTimeout(close, fading)
    } else {
      close()
    }
  })

  const handleKeepKaraokeVoiceTake = (): void => {
    void karaokeVoiceCapture.keep().then((kept) => {
      if (kept) {
        showNotification(KARAOKE_SCORE.takeKept, 'success')
      }
    })
  }

  const handleScoreClose = (): void => {
    if (karaokeVoiceCapture.state() === 'saving') return
    mic.setShowScore(false)
    karaokeVoiceCapture.dismiss()
    if (playlist.isPlaylistActive() && pendingAdvance) {
      pendingAdvance = false
      playlist.reportSongScore(mic.score())
      playlist.advance()
    }
    const next = nextAfterScore
    nextAfterScore = undefined
    next?.()
  }

  // "Find my key" opens it from either stage: for a first voice, and again
  // with the song already at the fit, to try another or go back.
  const voiceTypePicker = () => (
    <VoiceTypePicker
      open={key.voiceTypePickerOpen()}
      fits={key.voiceTypePickerFit()}
      current={key.pickedVoiceType()}
      onPick={keyView.pickVoiceType}
      onOriginalKey={key.backToOriginalKey}
      onCancel={key.closeVoiceTypePicker}
    />
  )

  // ── Render ───────────────────────────────────────────────────
  return (
    <Show
      when={!zenStage()}
      fallback={
        <>
          <KaraokeMobileStage
            songTitle={stripAudioExtension(props.songTitle)}
            sessionId={props.sessionId}
            hosted={hosted?.stage}
            onBack={handleZenBack}
            onMixer={zenOverMixer() ? openMixer : undefined}
            playing={audio.playing}
            loading={audio.loading}
            loadError={audio.loadError}
            // The same byte-based progress the desktop card shows. On a phone
            // this stage replaces that card entirely, so without these the whole
            // download is one static line of text.
            loadProgress={audio.loadProgress}
            loadPhase={audio.loadPhase}
            loadedBytes={audio.loadedBytes}
            totalBytes={audio.totalBytes}
            // A retry, or none for a song refused for good (retryLoad).
            onRetryLoad={retryLoad()}
            // A song refused because it cannot stream: the switches that
            // could change that, on a test build that has them.
            onOpenAudioSettings={audioSettingsForRefusal()}
            elapsed={audio.elapsed}
            lyricsElapsed={audio.audibleElapsed}
            duration={audio.duration}
            onPlay={() => asPlaybackCause('button', audio.handlePlay)}
            onPause={() => asPlaybackCause('button', audio.handlePause)}
            onSeekToStart={() => audio.seekTo(0)}
            seekTo={audio.seekTo}
            hasPrevItem={hasPrevItem}
            hasNextItem={hasNextItem}
            onPrevItem={goPrevItem}
            onNextItem={goNextItem}
            autoplayEnabled={autoplayEnabled}
            onToggleAutoplay={() => setAutoplayEnabled((v) => !v)}
            vocal={vocal}
            onToggleVocal={() => toggleMute('Vocal')}
            onVocalVolume={(v) => setTrackVolume('Vocal', v)}
            parsedLyrics={stableParsedLyrics}
            currentLineIdx={currentLineIdx}
            refollowLyrics={lyricsRefollow}
            lyricsLoading={lyricsLoading}
            computeActiveWord={computeActiveWord}
            onLineClick={handleLyricLineClick}
            playlistOverlayActive={isCurrentPlaylistSong}
            onPlaylistStart={handlePlaylistStart}
            onPlaylistSkip={() => {
              asPlaybackCause('playlist', audio.handlePause)
              playlist.advance()
            }}
            showStageSettings={props.showStageSettings !== false}
            onPickSession={props.onPickSession}
            onAddingSongs={props.onAddingSongs}
            onUploadLyrics={handleLyricsUpload}
            lyricsSuggestion={() => props.songTitle}
            lrclibSearchUrl={lrclibSearchUrl}
            songMatches={songMatches}
            songClosest={songClosest}
            songPickerQuery={songPickerQuery}
            onSongPickerQuery={setSongPickerQuery}
            onSongPickerRefine={() => void handleSongPickerRefine()}
            onSongPick={(m) => void handleSongPick(m)}
            lyricsChange={lyricsChange}
            alignedWords={displayAlignedWords}
            onEnsureNotes={canFindZenNotes() ? ensureZenNotes : undefined}
            notesAnalyzing={pitchAnalysis.isAnalyzing}
            notesProgress={pitchAnalysis.progress}
            micActive={mic.micActive}
            onToggleMic={toggleZenMic}
            // Beside the mic, because the mic is what makes it necessary.
            // The desktop mixer header carried this slider first and it was
            // unreachable from the one surface that needs it — the phone shows
            // only the zen stage.
            musicLevel={audio.musicLevel}
            onMusicLevel={audio.setMusicLevel}
            musicLevelRange={audio.musicLevelRange}
            micPitch={mic.micPitch}
            ribbonNotes={displayNotes}
            // Hosted, the key is a row in the room's options instead.
            keyControl={hosted ? undefined : keyBinding}
            more={hosted ? undefined : phoneMore}
            wordTimes={wordTimesSwitch}
            // Nobody is scored without a microphone.
            scrubberMark={() =>
              mic.micActive() ? (props.run?.mark() ?? null) : null
            }
            controlsHeld={() => key.voiceTypePickerOpen() || mic.showScore()}
          />
          <StemMixerScoreModal
            overStage
            underSheets={hosted !== undefined}
            showScore={mic.showScore}
            score={mic.score}
            noScore={mic.noScore}
            onViewed={(score) => props.onScorecardViewed?.(score)}
            onClosed={() => props.onScorecardClosed?.()}
            voiceTakeState={karaokeVoiceCapture.state()}
            voiceTakeMessage={karaokeVoiceCapture.message()}
            onKeepVoiceTake={handleKeepKaraokeVoiceTake}
            onClose={handleScoreClose}
          />
          {voiceTypePicker()}
          {openingCard()}
          <Show when={props.run?.card}>{(card) => card()(stageRun)}</Show>
        </>
      }
    >
      <div
        // The mixer is a stage in every preset: it always sits on a
        // photographic backdrop, and its panels are glass over that photo. A
        // light app palette faded to 57% over a dark photograph composites to
        // mid grey and drops its own ink to 2.9:1, so the stage owns its
        // palette here rather than inheriting the app's.
        class="stem-mixer mp-dark-stage"
        style={{
          ...background.resolvedStyle(),
          '--sm-stage-alpha':
            props.preset === 'performance'
              ? `var(--kn-alpha, ${KARAOKE_STAGE_ALPHA.defaultValue})`
              : String(stageAlpha()),
        }}
        classList={{
          'stem-mixer--performance': props.preset === 'performance',
          'stem-mixer--focus': karaokeFocus(),
          'stem-mixer--mapping': lrcGenMode(),
          'stem-mixer--pitch-studio':
            props.preset !== 'performance' && pitchAnalysis.editMode(),
          [`stem-mixer--focus-docked-${karaokeToolbarPosition()}`]:
            karaokeFocus(),
        }}
      >
        {/* Header */}
        <Show when={!karaokeFocus()}>
          <MixerHeader
            title={stripAudioExtension(props.songTitle)}
            onBack={props.onBack}
            playlist={headerPlaylist()}
            songsOpen={playlistSidebarOpen()}
            onToggleSongs={() => {
              const opening = !playlistSidebarOpen()
              if (opening) {
                closePitchTools()
                setPlaylistSidebarMounted(true)
              }
              setPlaylistSidebarOpen(opening)
            }}
            pitchOpen={pitchAnalysis.panelOpen()}
            onTogglePitch={() => {
              const opening = !pitchAnalysis.panelOpen()
              if (opening) {
                setPlaylistSidebarOpen(false)
                pitchAnalysis.setEditMode(false)
                pitchAnalysis.setSelectedNoteId(null)
              }
              pitchAnalysis.setPanelOpen(opening)
            }}
            stage={headerStage()}
            view={layout.viewControls}
            onZen={() => setKaraokeZen(true)}
            onFocus={() => setKaraokeFocus(true)}
            karaokeNight={headerKaraokeNight()}
            onTour={
              props.onOfferTour === undefined
                ? undefined
                : () => props.onOfferTour?.('button')
            }
            share={headerShare()}
          />
        </Show>

        {/* Focus-mode now-playing bar — the header (with the playlist subtitle and
          transport) is hidden in focus mode, so surface the current
          singer/song + Prev/Skip/Stop here when a playlist is running. */}
        <Show
          when={
            karaokeFocus() &&
            playlist.isPlaylistActive() &&
            playlist.currentSong()
          }
        >
          <div class="sm-focus-nowplaying">
            <div class="sm-focus-np-info">
              <Show when={playlist.currentSong()!.singerName}>
                <span class="sm-playlist-singer">
                  {playlist.currentSong()!.singerName}
                </span>
              </Show>
              <span class="sm-focus-song">
                {playlist.currentSong()!.songTitle}
              </span>
              <Show when={playlist.nextSong()}>
                <span class="sm-playlist-next">
                  · Next: {playlist.nextSong()!.songTitle}
                  <Show when={playlist.nextSong()!.singerName}>
                    {' '}
                    ({playlist.nextSong()!.singerName})
                  </Show>
                </span>
              </Show>
            </div>
            <span class="sm-playlist-controls">
              <button
                class="sm-playlist-ctrl-btn"
                title="Previous song"
                disabled={playlist.currentIndex() === 0}
                onClick={handlePlaylistPrev}
              >
                <SkipBack />
              </button>
              <button
                class="sm-playlist-ctrl-btn"
                title="Skip to next song"
                onClick={handlePlaylistNext}
              >
                <SkipForward />
              </button>
              <button
                class="sm-playlist-ctrl-btn"
                title="Stop playlist"
                onClick={handlePlaylistStopAll}
              >
                <X />
              </button>
            </span>
          </div>
        </Show>

        {/* Loading / Error */}
        <Show when={audio.loading() || audio.midiGenerating()}>
          <div class="sm-loading">
            <Show
              when={audio.midiGenerating()}
              fallback={
                <StemLoadProgress
                  pct={audio.loadProgress()}
                  phase={audio.loadPhase()}
                  loadedBytes={audio.loadedBytes()}
                  totalBytes={audio.totalBytes()}
                  // `songTitle` is the uploaded filename; the loading card is
                  // the first thing on screen, so it gets the cleaned-up title
                  // rather than "01 - Song (Remastered) [128kbps].mp3".
                  songTitle={extractTitle(props.songTitle ?? '')?.trim()}
                />
              }
            >
              <CircularProgress pct={audio.midiProgress()} size={40} />
              <span>
                {audio.midiPhase() === 'rendering'
                  ? 'Rendering MIDI audio...'
                  : audio.midiPhase() === 'synthesizing'
                    ? `Building MIDI graph... ${audio.midiProgress()}%`
                    : `Detecting pitches... ${audio.midiProgress()}%`}
              </span>
            </Show>
          </div>
        </Show>

        <Show when={audio.loadError()}>
          <div class="sm-error">
            <span>{audio.loadError()}</span>
            <Show when={audio.loadErrorRetryable()}>
              <button
                class="sm-error-retry"
                onClick={() => {
                  void audio.loadStems()
                }}
              >
                Retry
              </button>
            </Show>
          </div>
        </Show>

        <Show when={!audio.loading() && !audio.loadError()}>
          <StemMixerTransport
            playing={audio.playing}
            elapsed={audio.elapsed}
            duration={audio.duration}
            onStop={() => asPlaybackCause('button', audio.handleStop)}
            onRestart={() => asPlaybackCause('button', audio.handleRestart)}
            onPlay={() => asPlaybackCause('button', audio.handlePlay)}
            onPause={() => asPlaybackCause('button', audio.handlePause)}
            onSeek={(seconds) => audio.seekTo(seconds)}
            view={layout.viewControls}
            micActive={mic.micActive}
            micFault={mic.micFault}
            onToggleMic={() => void pressMic()}
            micMonitorEnabled={mic.micMonitorEnabled}
            onToggleMicMonitor={() =>
              mic.setMicMonitor(!mic.micMonitorEnabled())
            }
            formatTime={canvas.formatTime}
            speed={audio.speed}
            onSpeedChange={audio.setSpeed}
            keyControl={keyBinding}
            karaokeFocus={karaokeFocus}
            setKaraokeFocus={setKaraokeFocus}
            toolbarPosition={karaokeToolbarPosition}
            setToolbarPosition={setKaraokeToolbarPosition}
            showWaveform={showWaveform}
            setShowWaveform={setShowWaveform}
            showPitch={showPitch}
            setShowPitch={setShowPitch}
            showLyrics={showLyrics}
            setShowLyrics={setShowLyrics}
            loopEnabled={audio.loopEnabled}
            loopStart={audio.loopStart}
            loopEnd={audio.loopEnd}
            minimumLoopGap={audio.loopMinGap}
            onSetLoopA={() => applyLoopPoint('A', audio.elapsed())}
            onSetLoopB={() => applyLoopPoint('B', audio.elapsed())}
            onMoveLoopPoint={(which, seconds) =>
              applyLoopPoint(which, seconds, 'move')
            }
            onClearLoop={() => {
              audio.clearLoop()
              setLoopStartLyricIdx(null)
              setLoopEndLyricIdx(null)
              canvas.queueCanvasRedraw()
            }}
            onToggleLoop={() => {
              audio.setLoopEnabled(!audio.loopEnabled())
              canvas.queueCanvasRedraw()
            }}
          />

          <Show
            when={
              audio.loopEnabled() && audio.loopEnd() !== null && mic.micActive()
            }
          >
            <LoopMetricsBar
              comparisonData={mic.iterationComparisonData}
              loopCount={audio.loopCount}
            />
          </Show>

          <StemMixerGridWorkspace
            onCanvasContextMenu={openLoopMenu}
            workspaceLayout={layout.workspaceLayout}
            panelStyle={layout.panelStyle}
            getPanel={layout.getPanel}
            handlePanelDragStart={layout.handlePanelDragStart}
            handlePanelDragMove={layout.handlePanelDragMove}
            handlePanelDragEnd={layout.handlePanelDragEnd}
            handleResizeStart={layout.handleResizeStart}
            setCanvasRef={canvas.setCanvasRef}
            handleCanvasWheel={canvas.handleCanvasWheel}
            handleCanvasPointerDown={canvas.handleCanvasPointerDown}
            handleCanvasPointerMove={canvas.handleCanvasPointerMove}
            handleCanvasPointerUp={canvas.handleCanvasPointerUp}
            setWindowDuration={audio.setWindowDuration}
            stemControls={stemControls}
            micMonitor={micMonitor}
            setLyricsAlign={setLyricsAlign}
            lyricsPanel={lyricsPanel}
            handleForceSearch={() => void handleForceSearch()}
            toggleEditMode={toggleEditMode}
            beginTextEdit={beginTextEdit}
            startLrcGen={startLrcGen}
            autoSyncWords={autoSyncWords}
            lyricsVersions={lyricsVersions}
            activeVersionKind={activeVersionKind}
            switchVersion={switchVersion}
            deleteVersion={deleteVersion}
            onGenerateFromVocal={generateLyricsFromVocal}
            generatingFromVocal={generatingFromVocal}
            generatingLabel={generatingLabel}
            handleDownloadLrc={handleDownloadLrc}
            handleDownloadEnhancedLrc={handleDownloadEnhancedLrc}
            handleDownloadLyricsfile={handleDownloadLyricsfile}
            lyricsFileInputRef={(el) => {
              lyricsFileInputRef = el
            }}
            handleLyricsChange={handleLyricsChange}
            triggerChangeFile={() => lyricsFileInputRef?.click()}
            handlePasteLyricsHeader={lyricsPanel.handlePasteLyricsHeader}
            handleRemoveLyrics={lyricsPanel.handleRemoveLyrics}
            showMidi={showMidi}
            midiView={midiView}
            setMidiView={setMidiView}
            midiNotes={midiNotesBody}
            showNoteLabels={showNoteLabels}
            setShowNoteLabels={setShowNoteLabels}
            showLyricLabels={showLyricLabels}
            setShowLyricLabels={setShowLyricLabels}
            showLyricNoteLabels={showLyricNoteLabels}
            setShowLyricNoteLabels={setShowLyricNoteLabels}
            showScoreDiffBars={showScoreDiffBars}
            setShowScoreDiffBars={setShowScoreDiffBars}
            showMicLine={showMicLine}
            setShowMicLine={setShowMicLine}
            showUserNoteLabels={showUserNoteLabels}
            setShowUserNoteLabels={setShowUserNoteLabels}
            melodyAudio={melodyAudition.enabled}
            onToggleMelodyAudio={melodyAudition.toggle}
            whisperStatus={whisperStatus}
            whisperProgress={whisperProgress}
            transcribeElapsed={transcribeElapsed}
            alignmentResult={alignmentResult}
            startWhisperTranscription={startWhisperTranscription}
            whisperLanguage={whisperLanguage}
            setWhisperLanguage={setWhisperLanguage}
            workspaceRef={(el) => {
              workspaceRef = el
            }}
            onWorkspaceWheel={onWorkspaceWheel}
            showWaveform={showWaveform}
            showPitch={showPitch}
            showLyrics={showLyrics}
          />
          <StemMixerFixedWorkspace
            onCanvasContextMenu={openLoopMenu}
            workspaceLayout={layout.workspaceLayout}
            fixedPanelHeight={layout.fixedPanelHeight}
            handleFixedResizeStart={layout.handleFixedResizeStart}
            sidebarHidden={sidebarHidden}
            setCanvasRef={canvas.setCanvasRef}
            handleCanvasWheel={canvas.handleCanvasWheel}
            handleCanvasPointerDown={canvas.handleCanvasPointerDown}
            handleCanvasPointerMove={canvas.handleCanvasPointerMove}
            handleCanvasPointerUp={canvas.handleCanvasPointerUp}
            stemControls={stemControls}
            micMonitor={micMonitor}
            setLyricsAlign={setLyricsAlign}
            lyricsPanel={lyricsPanel}
            handleForceSearch={() => void handleForceSearch()}
            toggleEditMode={toggleEditMode}
            beginTextEdit={beginTextEdit}
            startLrcGen={startLrcGen}
            autoSyncWords={autoSyncWords}
            lyricsVersions={lyricsVersions}
            activeVersionKind={activeVersionKind}
            switchVersion={switchVersion}
            deleteVersion={deleteVersion}
            onGenerateFromVocal={generateLyricsFromVocal}
            generatingFromVocal={generatingFromVocal}
            generatingLabel={generatingLabel}
            handleDownloadLrc={handleDownloadLrc}
            handleDownloadEnhancedLrc={handleDownloadEnhancedLrc}
            handleDownloadLyricsfile={handleDownloadLyricsfile}
            lyricsFileInputRef={(el) => {
              lyricsFileInputRef = el
            }}
            handleLyricsChange={handleLyricsChange}
            triggerChangeFile={() => lyricsFileInputRef?.click()}
            handlePasteLyricsHeader={lyricsPanel.handlePasteLyricsHeader}
            handleRemoveLyrics={lyricsPanel.handleRemoveLyrics}
            showMidi={showMidi}
            midiView={midiView}
            setMidiView={setMidiView}
            midiNotes={midiNotesBody}
            showNoteLabels={showNoteLabels}
            setShowNoteLabels={setShowNoteLabels}
            showLyricLabels={showLyricLabels}
            setShowLyricLabels={setShowLyricLabels}
            showLyricNoteLabels={showLyricNoteLabels}
            setShowLyricNoteLabels={setShowLyricNoteLabels}
            showScoreDiffBars={showScoreDiffBars}
            setShowScoreDiffBars={setShowScoreDiffBars}
            melodyAudio={melodyAudition.enabled}
            onToggleMelodyAudio={melodyAudition.toggle}
            whisperStatus={whisperStatus}
            whisperProgress={whisperProgress}
            transcribeElapsed={transcribeElapsed}
            alignmentResult={alignmentResult}
            startWhisperTranscription={startWhisperTranscription}
            whisperLanguage={whisperLanguage}
            setWhisperLanguage={setWhisperLanguage}
            showMicLine={showMicLine}
            setShowMicLine={setShowMicLine}
            showUserNoteLabels={showUserNoteLabels}
            setShowUserNoteLabels={setShowUserNoteLabels}
            micMessage={micInsights.message}
            micInsight={micInsights.insight}
            micLevel={mic.micLevel}
            micActive={mic.micActive}
            showWaveform={showWaveform}
            showPitch={showPitch}
            showLyrics={showLyrics}
          />
          <StemMixerPerformanceWorkspace
            workspaceLayout={layout.workspaceLayout}
            sidebarHidden={sidebarHidden}
            setCanvasRef={canvas.setCanvasRef}
            handleCanvasPointerDown={canvas.handleCanvasPointerDown}
            handleCanvasPointerMove={canvas.handleCanvasPointerMove}
            handleCanvasPointerUp={canvas.handleCanvasPointerUp}
            stemControls={stemControls}
            micMonitor={micMonitor}
            lyricsPanel={lyricsPanel}
            showLyricNoteLabels={showLyricNoteLabels}
            alignmentResult={alignmentResult}
            lyricsAlign={lyricsAlign}
            setLyricsAlign={setLyricsAlign}
            handleForceSearch={() => void handleForceSearch()}
            triggerChangeFile={() => lyricsFileInputRef?.click()}
            handleRemoveLyrics={lyricsPanel.handleRemoveLyrics}
            showWaveform={showWaveform}
          />
        </Show>

        <StemMixerScoreModal
          showScore={mic.showScore}
          score={mic.score}
          noScore={mic.noScore}
          onViewed={(score) => props.onScorecardViewed?.(score)}
          onClosed={() => props.onScorecardClosed?.()}
          voiceTakeState={karaokeVoiceCapture.state()}
          voiceTakeMessage={karaokeVoiceCapture.message()}
          onKeepVoiceTake={handleKeepKaraokeVoiceTake}
          onClose={handleScoreClose}
        />

        {/* Pitch Studio elevates the existing canvas instead of mounting a
          second renderer, so audio, selection, persistence, and pointer
          editing continue to share one source of truth. */}
        <Show when={props.preset !== 'performance' && pitchAnalysis.editMode()}>
          <StemMixerPitchStudio
            songTitle={props.songTitle}
            elapsed={audio.elapsed()}
            duration={audio.duration()}
            playing={audio.playing()}
            noteCount={pitchAnalysis.editableNotes().length}
            selectedNote={selectedPitchNote()}
            pitchView={pitchAnalysis.pitchView()}
            setPitchView={pitchAnalysis.setPitchView}
            hasEdits={pitchAnalysis.hasEdits()}
            onDelete={() => pitchAnalysis.deleteSelectedNote()}
            onSplit={() => pitchAnalysis.splitSelectedNote()}
            onMerge={() => pitchAnalysis.mergeSelectedWithNext()}
            onUndo={() => pitchAnalysis.undoEdit()}
            onReset={() => pitchAnalysis.resetEdits()}
            onNudgePitch={nudgeSelectedPitch}
            onPlayPause={() => {
              if (audio.playing()) asPlaybackCause('button', audio.handlePause)
              else asPlaybackCause('button', audio.handlePlay)
            }}
            onSeekToStart={() => audio.seekTo(0)}
            onZoomIn={() => setPitchStudioWindow(audio.windowDuration() * 0.7)}
            onZoomOut={() => setPitchStudioWindow(audio.windowDuration() * 1.4)}
            onFit={fitPitchStudio}
            onDone={exitPitchStudio}
            formatTime={canvas.formatTime}
          />
        </Show>

        <Show when={pitchAnalysis.panelOpen() && !pitchAnalysis.editMode()}>
          <div class="sm-left-rail-wrap">
            <StemMixerPitchAnalysisPanel
              algorithm={pitchAnalysis.algorithm()}
              setAlgorithm={pitchAnalysis.setAlgorithm}
              bufferSize={pitchAnalysis.bufferSize()}
              setBufferSize={pitchAnalysis.setBufferSize}
              sensitivity={pitchAnalysis.sensitivity()}
              setSensitivity={pitchAnalysis.setSensitivity}
              minConfidence={pitchAnalysis.minConfidence()}
              setMinConfidence={pitchAnalysis.setMinConfidence}
              minAmplitude={pitchAnalysis.minAmplitude()}
              setMinAmplitude={pitchAnalysis.setMinAmplitude}
              isAnalyzing={pitchAnalysis.isAnalyzing()}
              progress={pitchAnalysis.progress()}
              pitchSourceMode={pitchAnalysis.pitchSourceMode()}
              setPitchSourceMode={(mode) => {
                pitchAnalysis.setPitchSourceMode(mode)
                canvas.queueCanvasRedraw()
              }}
              runAnalysis={() => {
                if (refuseStreamedAnalysis()) return
                void pitchAnalysis.runAnalysis().then(() => {
                  // After re-analysis with new settings, auto re-run whisper
                  // transcription so alignment stays in sync
                  if (whisper.segments().length > 0) {
                    showNotification(
                      'Re-running transcription with updated pitch...',
                      'info',
                    )
                    whisper.startTranscription()
                  }
                })
              }}
              cleanupAmount={pitchAnalysis.cleanupAmount()}
              setCleanupAmount={(n) => {
                pitchAnalysis.setCleanupAmount(n)
                canvas.queueCanvasRedraw()
              }}
              songKey={pitchAnalysis.songKey()}
              setSongKey={(k) => {
                pitchAnalysis.setSongKey(k)
                canvas.queueCanvasRedraw()
              }}
              songScale={pitchAnalysis.songScale()}
              setSongScale={(s) => {
                pitchAnalysis.setSongScale(s)
                canvas.queueCanvasRedraw()
              }}
              songBpm={pitchAnalysis.songBpm()}
              setSongBpm={(b) => {
                pitchAnalysis.typeSongBpm(b)
                canvas.queueCanvasRedraw()
              }}
              contourReady={pitchAnalysis.contourReady()}
              detectedKeyLabel={(() => {
                const k = pitchAnalysis.detectedKey()
                return k !== null
                  ? `${k.keyName} ${k.scaleType === 'major' ? 'major' : 'minor'}`
                  : ''
              })()}
              keyRegionCount={pitchAnalysis.keyRegions().length}
              editMode={pitchAnalysis.editMode()}
              onToggleEditMode={enterPitchStudio}
              canEdit={
                props.preset !== 'performance' &&
                pitchAnalysis.editableNotes().length > 0
              }
              hasEdits={pitchAnalysis.hasEdits()}
              pitchView={pitchAnalysis.pitchView()}
              setPitchView={pitchAnalysis.setPitchView}
              onClose={closePitchTools}
            />
          </div>
        </Show>

        {/* ── Karaoke playlist ─────────────────────────────────── */}
        <Show when={playlistSidebarMounted()}>
          <div class="sm-left-rail-wrap" hidden={!playlistSidebarOpen()}>
            <KaraokePlaylistSidebar
              songs={libraryDrawerSongs()}
              currentSessionId={props.sessionId}
              onPickSong={props.onPickSession}
              onPlayAlong={props.onPlayAlong}
              onClose={() => setPlaylistSidebarOpen(false)}
            />
          </div>
        </Show>

        {/* Only the StemMixer for the current song drives the overlay/Start, so a
          stale instance during a song switch can't begin the wrong song. */}
        <Show when={isCurrentPlaylistSong()}>
          <KaraokePlaylistOverlay
            onStart={handlePlaylistStart}
            onSkip={() => playlist.advance()}
            durationSec={audio.duration}
            loading={audio.loading}
          />
        </Show>
        <KaraokePlaylistSummary />
        <ConfirmDialog
          open={confirm.pending() !== null}
          title={confirm.pending()?.title ?? ''}
          message={confirm.pending()?.message ?? ''}
          confirmLabel={confirm.pending()?.confirmLabel}
          confirmIcon={confirm.pending()?.confirmIcon}
          onConfirm={confirm.accept}
          onCancel={confirm.cancel}
        />
        <LoopPointMenu
          point={loopMenu()}
          formatTime={canvas.formatTime}
          hasLoop={audio.loopStart() !== null || audio.loopEnd() !== null}
          onSetA={(time) => applyLoopPoint('A', time)}
          onSetB={(time) => applyLoopPoint('B', time)}
          onClear={clearLoopFromMenu}
          onClose={() => setLoopMenu(null)}
        />
        {voiceTypePicker()}
        {openingCard()}
      </div>
    </Show>
  )
}

// ============================================================
// LoopMetricsBar
// ============================================================

const LoopMetricsBar: Component<{
  comparisonData: Accessor<ComparisonPoint[]>
  loopCount: () => number
}> = (props) => {
  const accuracy = () => {
    const data = props.comparisonData()
    if (data.length === 0) return 0
    const inTol = data.filter((d) => d.inTolerance).length
    return Math.round((inTol / data.length) * 100)
  }
  const avgCents = () => {
    const data = props.comparisonData()
    if (data.length === 0) return 0
    const sum = data.reduce((a, d) => a + Math.abs(d.centsOff), 0)
    return Math.round(sum / data.length)
  }

  return (
    <div class="sm-loop-metrics">
      <span class="sm-loop-metrics-item">
        Accuracy:&nbsp;<strong>{accuracy()}%</strong>
      </span>
      <span class="sm-loop-metrics-item">
        Avg&nbsp;offset:&nbsp;<strong>{avgCents()}&cent;</strong>
      </span>
      <span class="sm-loop-metrics-item">
        Loop:&nbsp;<strong>{props.loopCount()}x</strong>
      </span>
    </div>
  )
}

// ============================================================
// CSS Styles
// ============================================================

export const StemMixerStyles: string = `
.stem-mixer {
  --sm-stage-alpha: ${KARAOKE_STAGE_ALPHA.defaultValue};
  /* The analysis canvas stays a dark plate in every theme (the waveform and
     pitch ink are drawn for it), but it is still stage glass, so it follows
     the slider a step behind the panels. */
  --sm-canvas-bg: rgba(
    13,
    17,
    23,
    min(1, calc(var(--sm-stage-alpha) + 0.12))
  );
  /* The lane names (Vocal, Instrumental, …) and the MONITORING badge are
     painted onto the canvas, so CSS cannot fade them — the canvas controller
     reads this variable on each redraw instead. It belongs to the base block,
     not the performance preset: the canvas stays deliberately dark in the
     studio too, and only here does the studio's own stage slider reach the
     lane rails the way Karaoke Night's --kn-alpha does. Carries more weight
     than the glass itself, because at the slider's floor a matching alpha
     would erase small mono type over a moving waveform. */
  --sm-lane-label-bg: rgba(
    5,
    8,
    18,
    min(1, calc(var(--sm-stage-alpha) + 0.2))
  );
  --sm-stage-surface: color-mix(
    in srgb,
    var(--bg-secondary, #161b22) calc(var(--sm-stage-alpha) * 100%),
    transparent
  );

  /* Stage glass, derived rather than hardcoded: the studio fades the active
     app theme, the performance preset fades the dark stage it already sits
     on. Each depth keeps the step the stage has always had, so the slider
     never flattens the panels into one sheet. */
  --sm-glass-primary: color-mix(
    in srgb,
    var(--bg-primary) calc(var(--sm-stage-alpha) * 100%),
    transparent
  );
  --sm-glass-secondary: color-mix(
    in srgb,
    var(--bg-secondary) calc(var(--sm-stage-alpha) * 100%),
    transparent
  );
  --sm-glass-tertiary: color-mix(
    in srgb,
    var(--bg-tertiary) min(100%, calc((var(--sm-stage-alpha) + 0.08) * 100%)),
    transparent
  );
  --sm-glass-card: color-mix(
    in srgb,
    var(--bg-card) min(100%, calc((var(--sm-stage-alpha) + 0.12) * 100%)),
    transparent
  );
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  background:
    linear-gradient(var(--sm-stage-surface), var(--sm-stage-surface)),
    var(--mp-stage-image) var(--mp-stage-position, 50% 50%) / cover no-repeat,
    var(--bg-secondary, #161b22);
  overflow: hidden;
}

/* The surfaces reach the panels here and not on .stem-mixer itself: a custom
   property cannot read the value it shadows on its own element, and the root
   is where the un-faded palette has to stay readable for the derivations
   above and for the backdrop's own base layer. */
.stem-mixer > * {
  --bg-primary: var(--sm-glass-primary);
  --bg-secondary: var(--sm-glass-secondary);
  --bg-tertiary: var(--sm-glass-tertiary);
  --bg-card: var(--sm-glass-card);
}

/* The standalone stage keeps translucent theatre glass. Studio mode never
   shadows app theme tokens: its header, panels and controls inherit the
   selected app palette, while only .sm-canvas remains deliberately dark. */
.stem-mixer--performance {
  /* Surfaces are not re-declared here. .mp-dark-stage already supplies this
     preset's palette and the base block fades it, so shadowing them again
     would run the glass through the slider twice. */
  background:
    linear-gradient(
      rgba(13, 8, 22, min(1, calc(var(--sm-stage-alpha) + 0.08))),
      rgba(13, 8, 22, min(1, calc(var(--sm-stage-alpha) + 0.18)))
    ),
    var(--mp-stage-image) var(--mp-stage-position, 50% 50%) / cover no-repeat,
    #161b22;
}

/* The playlist line in focus mode's now-playing bar. */
.sm-playlist-singer {
  font-weight: 600;
  color: #ffd166;
}
.sm-playlist-next {
  opacity: 0.7;
  font-style: italic;
}

.sm-playlist-controls {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  margin-left: 0.4rem;
  padding-left: 0.4rem;
  border-left: 1px solid var(--border, #30363d);
}
.sm-playlist-ctrl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.4rem;
  height: 1.4rem;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: var(--fg-tertiary, #768390);
  cursor: pointer;
}
.sm-playlist-ctrl-btn svg {
  width: 14px;
  height: 14px;
}
.sm-playlist-ctrl-btn:hover:not(:disabled) {
  background: color-mix(in srgb, var(--fg-primary, #c9d1d9) 10%, transparent);
  color: var(--fg-primary, #c9d1d9);
}
.sm-playlist-ctrl-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

/* Focus-mode now-playing bar */
.sm-focus-nowplaying {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  flex-shrink: 0;
  padding: 0.35rem 0.75rem;
  background: linear-gradient(
    90deg,
    rgba(88, 166, 255, 0.12),
    rgba(88, 166, 255, 0.03)
  );
  border-bottom: 1px solid var(--border, #30363d);
  font-size: 0.82rem;
}
.sm-focus-np-info {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  min-width: 0;
  overflow: hidden;
}
.sm-focus-song {
  font-weight: 600;
  color: var(--fg-primary, #c9d1d9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 40ch;
}

/* Shared left rail for playlists and pitch tools. Animate position rather
   than transform so native selects remain reliable on iOS Safari. */
.sm-left-rail-wrap {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 30;
  animation: sm-left-rail-in 0.18s ease-out;
}
.sm-left-rail-wrap[hidden] {
  display: none;
}
@keyframes sm-left-rail-in {
  from {
    left: -380px;
    opacity: 0.4;
  }
  to {
    left: 0;
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sm-left-rail-wrap {
    animation: none;
  }
}

/* Loading */
.sm-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  flex: 1;
  color: var(--fg-secondary, #8b949e);
  font-size: 0.9rem;
}

@keyframes sm-spin {
  to { transform: rotate(360deg); }
}

/* Stem download progress. Sized for the far end of a living room: this is the
   screen a television sits on for minutes at a time. */
.sm-load {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  width: min(30rem, 78vw);
}

.sm-load-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.sm-load-title {
  overflow: hidden;
  color: var(--fg-primary, #f0f6fc);
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.sm-load-pct {
  color: var(--accent, #58a6ff);
  font-size: 1rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.sm-load-track {
  position: relative;
  height: 0.5rem;
  overflow: hidden;
  background: var(--bg-tertiary, #21262d);
  border-radius: 999px;
}

.sm-load-fill {
  width: 0;
  height: 100%;
  background: linear-gradient(
    90deg,
    var(--accent, #58a6ff),
    var(--purple, #bc8cff)
  );
  border-radius: 999px;
  /* Bytes arrive in bursts; easing the width turns a stuttering bar into a
     steady crawl without pretending to know more than we do. */
  transition: width 0.28s ease-out;
}

/* No Content-Length, or a phase with nothing to measure: a stripe that keeps
   moving. The point is only to say "still working" — parking a bar at a number
   is what made the old version look hung. */
.sm-load-track.is-indeterminate .sm-load-fill {
  width: 38%;
  transition: none;
  animation: sm-load-slide 1.35s ease-in-out infinite;
}

@keyframes sm-load-slide {
  from { transform: translateX(-105%); }
  to { transform: translateX(275%); }
}

.sm-load-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  color: var(--fg-secondary, #8b949e);
  font-size: 0.78rem;
}

.sm-load-bytes {
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  .sm-load-fill {
    transition: none;
  }

  /* Still needs to read as active, so pulse opacity in place rather than
     sliding anything across the screen. */
  .sm-load-track.is-indeterminate .sm-load-fill {
    width: 100%;
    animation: sm-load-pulse 1.8s ease-in-out infinite;
  }

  @keyframes sm-load-pulse {
    0%, 100% { opacity: 0.35; }
    50% { opacity: 0.85; }
  }
}

/* Error */
.sm-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  flex: 1;
  color: var(--error, #f85149);
  font-size: 0.9rem;
}

.sm-error-retry {
  padding: 0.5rem 1.25rem;
  background: var(--accent, #58a6ff);
  color: var(--on-accent, #0d1117);
  border: none;
  border-radius: 0.4rem;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
}

.sm-error-retry:hover {
  opacity: 0.85;
}

/* Workspace grid */
.sm-workspace {
  display: grid;
  grid-auto-rows: auto;
  align-content: stretch;
  gap: 0.5rem;
  flex: 1;
  overflow: auto;
  padding: 0.5rem;
  min-height: 0;
}

.sm-workspace-panel {
  display: flex;
  flex-direction: column;
  position: relative;
  background: var(--bg-primary, #0d1117);
  border-radius: 0.5rem;
  overflow: hidden;
  min-height: 120px;
  transition: box-shadow 0.15s ease;
}

/* The panel that takes the column's leftover height. A class, not an inline
   style, so the floors below can still apply — see StemMixerFixedWorkspace. */
.sm-panel-fill {
  flex: 1;
  min-height: 0;
}

.sm-workspace-panel.dragging {
  opacity: 0.5;
  box-shadow: 0 0 0 2px var(--accent, #58a6ff);
}

.stem-mixer--mapping
  :is(
    [data-panel-id='live'],
    [data-panel-id='pitch'],
    [data-panel-id='midi'],
    [data-fixed-panel='live'],
    [data-fixed-panel='pitch'],
    [data-fixed-panel='midi']
  )::after {
  position: absolute;
  z-index: 5;
  inset: 1.95rem 0 0;
  display: grid;
  place-items: center;
  padding: 1rem;
  content: 'Paused for smoother lyric mapping';
  color: var(--fg-tertiary, #8b949e);
  background:
    linear-gradient(rgba(13, 17, 23, 0.9), rgba(13, 17, 23, 0.96)),
    repeating-linear-gradient(
      -18deg,
      transparent 0 10px,
      rgba(244, 211, 94, 0.04) 10px 11px
    );
  font: 600 0.68rem/1.4 monospace;
  letter-spacing: 0.02em;
  text-align: center;
  pointer-events: none;
}

/* Drag handle header */
.sm-panel-header {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.7rem;
  color: var(--fg-tertiary, #484f58);
  padding: 0.4rem 0.65rem;
  background: var(--bg-tertiary, #21262d);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  flex-shrink: 0;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}

.sm-panel-header:active {
  cursor: grabbing;
}

/* The lyrics heading holds more buttons than a narrow panel has room for: a
   second line, as every heading in the fixed layout takes, instead of a cut
   at the panel's edge. */
.sm-workspace > [data-panel-id='lyrics'] > .sm-panel-header {
  flex-wrap: wrap;
  row-gap: 0.3rem;
}

/* The fixed layout's floor as well: at the common 120px, the heading's second
   line came out of the lyrics. The search has a higher floor of its own. */
.sm-workspace > [data-panel-id='lyrics']:not(:has(> .sm-song-picker)) {
  min-height: 180px;
}

/* Live mic input-level "fill" meter in the Vocal Pitch header. */
.sm-mic-meter {
  width: 48px;
  height: 6px;
  border-radius: 999px;
  background: var(--bg-primary, #0d1117);
  border: 1px solid var(--border, #30363d);
  overflow: hidden;
  flex-shrink: 0;
}

.sm-mic-meter-fill {
  height: 100%;
  width: calc(var(--mic-level, 0) * 100%);
  background: var(--accent, #58a6ff);
  transition: width 0.06s linear;
}

/* Mic monitor (hear yourself) — sidebar control */
.sm-mic-monitor {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.55rem 0.65rem;
  border-top: 1px solid var(--border, #30363d);
}
.sm-mic-monitor-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.5rem;
  font-size: 0.78rem;
  color: var(--fg-secondary, #8b949e);
  background: var(--bg-tertiary, #21262d);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.375rem;
  cursor: pointer;
}
.sm-mic-monitor-toggle svg {
  width: 14px;
  height: 14px;
}
.sm-mic-monitor-toggle--active {
  color: var(--on-accent, #0d1117);
  background: var(--accent, #58a6ff);
  border-color: var(--accent, #58a6ff);
}
.sm-mic-monitor-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.sm-mic-monitor-slider {
  flex: 1;
  min-width: 0;
  accent-color: var(--accent, #58a6ff);
  cursor: pointer;
}
.sm-mic-monitor-slider:disabled {
  opacity: 0.4;
  cursor: default;
}
.sm-mic-monitor-pct {
  font-size: 0.7rem;
  font-variant-numeric: tabular-nums;
  color: var(--fg-tertiary, #768390);
  min-width: 2.4rem;
  text-align: right;
}
.sm-mic-monitor-hint {
  margin: 0;
  font-size: 0.65rem;
  color: var(--fg-tertiary, #768390);
}

/* Pitch Canvas Toolbar */
.pitch-canvas-toolbar {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-left: auto;
}

.pitch-canvas-toggle {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.15rem 0.4rem;
  font-size: 0.55rem;
  font-weight: 500;
  font-family: inherit;
  color: var(--fg-tertiary, #484f58);
  background: var(--bg-tertiary, #21262d);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  cursor: pointer;
  transition: all 0.15s;
  text-transform: none;
  letter-spacing: 0;
  white-space: nowrap;
}

.pitch-canvas-toggle:hover {
  color: var(--fg-secondary, #8b949e);
  border-color: var(--fg-tertiary, #484f58);
}

.pitch-canvas-toggle.active {
  background: var(--accent, #8b5cf6);
  border-color: var(--accent, #8b5cf6);
  color: var(--on-accent, #0d1117);
}

.pitch-canvas-toggle svg {
  flex-shrink: 0;
}

.pitch-alignment-stats {
  font-size: 0.55rem;
  padding: 0.05rem 0.3rem;
  border-radius: 0.2rem;
  background: var(--bg-tertiary, #21262d);
  color: var(--text-primary, #e6edf3);
  box-shadow: inset 2px 0 var(--success, #3fb950);
  text-transform: none;
  letter-spacing: 0;
  white-space: nowrap;
}

.pitch-alignment-stats.whisper-processing {
  background: var(--bg-tertiary, #21262d);
  color: var(--text-primary, #e6edf3);
  box-shadow: inset 2px 0 var(--warning, #d29922);
  animation: sm-pulse 1.5s ease-in-out infinite;
}

@keyframes sm-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.sm-drag-icon {
  flex-shrink: 0;
  opacity: 0.5;
  color: var(--fg-tertiary, #484f58);
}

.sm-canvas[hidden] {
  display: none;
}

.sm-canvas {
  /* CSS owns the layout size; JS only maintains the device-pixel backing
     store (see canvas-size-sync.ts). display:block kills the inline-canvas
     baseline gap; flex: 1 (basis 0) keeps the backing-store height from
     feeding back into the panel's intrinsic size. */
  display: block;
  flex: 1;
  min-height: 0;
  min-width: 0;
  width: 100%;
  touch-action: none;
  /* The canvas draws light-on-dark ink (#fff labels, dark gridlines), so its
     backdrop stays the same dark plate in EVERY theme — the old hard-coded
     #0d1117 fillRect. It is stage glass all the same, so --sm-canvas-bg
     follows the transparency slider a step behind the panels. */
  background: var(--sm-canvas-bg, #0d1117);
}

.sm-resize-handle {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 6px;
  cursor: ns-resize;
  background: transparent;
  z-index: 5;
  transition: background 0.15s;
  touch-action: none;
}
.sm-resize-handle:hover {
  background: var(--accent, #58a6ff);
}

/* Controls content — two views, toggled and persisted.
   compact:  vertical list, one horizontal row per stem
   expanded: fader deck, vertical sliders side by side (scrolls on overflow) */
.sm-strips {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
  padding: 0.4rem;
  container-type: inline-size;
}

/* "Add stem" pills — session parts on this device not yet in the mix. */
.sm-add-stem-row {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding-top: 0.45rem;
  margin-top: 0.15rem;
  border-top: 1px solid var(--border, #30363d);
}

/* The pills sit in their own centred row under the label. */
.sm-add-stem-pills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.3rem;
}

.sm-add-stem-label {
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--fg-tertiary, #484f58);
}

.sm-add-stem-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.55rem;
  border: 1px solid var(--border, #30363d);
  border-radius: 999px;
  background: var(--bg-tertiary, rgba(255, 255, 255, 0.04));
  color: var(--fg-secondary, #8b949e);
  font-size: 0.68rem;
  min-width: 6.25rem;
  justify-content: center;
  cursor: pointer;
  transition:
    border-color 0.15s,
    color 0.15s;
}

.sm-add-stem-pill:hover:not(:disabled) {
  border-color: var(--stem-color, var(--accent, #58a6ff));
  color: var(--fg-primary, #c9d1d9);
}

.sm-add-stem-pill:disabled {
  opacity: 0.55;
  cursor: default;
}

.sm-add-stem-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
}

/* View toggle lives in the panel HEADER row (all three workspaces). */
.sm-strip-view-toggle {
  margin-left: auto;
}

.sm-strips-body {
  display: flex;
  gap: 0.4rem;
  min-width: 0;
  min-height: 0;
  /* Grid workspaces may grow naturally, but still keep one bounded scroll
     area on short screens. Sidebars override this with their exact remaining
     height below. */
  max-height: min(60vh, 640px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
}

.sm-stem-strip {
  position: relative;
  display: flex;
  flex: 0 0 auto;
  gap: 0.5rem;
  padding: 0.75rem 0.4rem;
  overflow: hidden;
  background:
    linear-gradient(
      110deg,
      color-mix(in srgb, var(--stem-color) 7%, transparent),
      transparent 42%
    ),
    var(--bg-primary, #0d1117);
  border: 1px solid color-mix(in srgb, var(--stem-color) 16%, var(--border, #30363d));
  border-radius: 0.6rem;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.sm-stem-strip::before {
  position: absolute;
  inset: 0 auto 0 0;
  width: 2px;
  background: var(--stem-color);
  content: '';
  opacity: 0.76;
}

.sm-stem-suppressed {
  border-color: var(--border, #30363d);
  background: var(--bg-primary, #0d1117);
}

.sm-stem-suppressed::before {
  opacity: 0.22;
}

.sm-stem-suppressed .sm-stem-dot,
.sm-stem-suppressed .sm-stem-label {
  opacity: 0.52;
}

/* ── Expanded: the classic deck ── */
/* A real grid, not flex-wrap: with an odd strip count the leftover strip
   must sit exactly under the column above it — flex centers the last row
   and the lone fader looked misaligned. Wraps into extra rows first
   (vertical space is usually free in the side panel). */
.sm-strips-expanded .sm-strips-body {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(5rem, 1fr));
  grid-auto-rows: max-content;
  align-content: start;
  justify-items: center;
  overflow-x: auto;
  padding-bottom: 0.25rem;
  scrollbar-width: thin;
}

.sm-strips-expanded .sm-stem-strip {
  width: 100%;
  min-width: 5rem;
  max-width: 9rem;
  flex-direction: column;
  align-items: center;
}

/* Actions run top-to-bottom above the fader, per strip. */
.sm-strips-expanded .sm-stem-actions {
  flex-direction: column;
  gap: 0.25rem;
}

/* The controls wrapper only exists for the compact wrap rule — here the
   strip lays out header/actions/fader directly, so flatten it away. */
.sm-strips-expanded .sm-stem-controls {
  display: contents;
}

/* ── Compact: one row per stem ── */
.sm-strips-compact .sm-strips-body {
  flex-direction: column;
}

.sm-strips-many.sm-strips-compact .sm-stem-strip {
  gap: 0.4rem 0.6rem;
  padding-block: 0.55rem;
}

.sm-strips-many.sm-strips-expanded .sm-strips-body {
  gap: 0.5rem;
  max-height: min(64vh, 680px);
}

/* Fixed and performance layouts know their remaining height. Let the deck
   use all of it, then scroll the strips—not the whole sidebar—when a dense
   full-band mix genuinely exceeds the panel. */
.sm-sidebar .sm-workspace-panel > .sm-strips {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

.sm-sidebar .sm-strips-body,
.sm-sidebar .sm-strips-many.sm-strips-expanded .sm-strips-body {
  flex: 1 1 auto;
  min-height: 0;
  max-height: none;
}

@container (min-width: 42rem) {
  .sm-strips-many.sm-strips-compact .sm-strips-body {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }
}

.sm-strips-compact .sm-stem-strip {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.65rem;
  padding: 0.5rem 0.75rem;
}

.sm-strips-compact .sm-stem-header {
  flex-direction: row;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  margin-right: auto;
}

/* Buttons + slider move as ONE unit: inline after the name when the row is
   wide enough, otherwise together onto a full-width second line. Splitting
   them made the break point depend on the stem name's width — "Vocal" kept
   its buttons up top and orphaned the slider below. */
.sm-strips-compact .sm-stem-controls {
  display: flex;
  align-items: center;
  gap: 0.4rem 0.65rem;
  flex: 1 1 14rem;
  min-width: 0;
  /* A range thumb is wider than its 4px track and extends past the input's
     endpoint. Reserve half a thumb at the card edge so 100% remains visible. */
  padding-inline-end: 7px;
}

/* Fills whatever width the controls row gives it. */
.sm-strips-compact .sm-volume-slider {
  writing-mode: horizontal-tb;
  direction: ltr;
  flex: 1 1 5rem;
  width: auto;
  min-width: 3rem;
  /* The input is the touch target; the 4px line is drawn by the track. */
  height: 44px;
  margin: 0;
}

.sm-strips-compact .sm-volume-slider::-webkit-slider-runnable-track {
  width: 100%;
  height: 4px;
  background: linear-gradient(
    to right,
    var(--stem-color) 0 var(--stem-volume),
    var(--bg-tertiary, #21262d) var(--stem-volume) 100%
  );
}

.sm-strips-compact .sm-volume-slider::-webkit-slider-thumb {
  margin-left: 0;
  margin-top: -5px;
}

.sm-strips-compact .sm-volume-slider::-moz-range-track {
  width: 100%;
  height: 4px;
  background: linear-gradient(
    to right,
    var(--stem-color) 0 var(--stem-volume),
    var(--bg-tertiary, #21262d) var(--stem-volume) 100%
  );
}

.sm-stem-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
}

.sm-stem-dot {
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 50%;
  box-shadow: 0 0 0.55rem color-mix(in srgb, var(--stem-color) 48%, transparent);
  transition: opacity 0.15s ease;
}

.sm-stem-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--fg-primary, #c9d1d9);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: opacity 0.15s ease;
}

.sm-stem-vol-pct {
  font-size: 0.65rem;
  color: var(--fg-tertiary, #484f58);
  font-variant-numeric: tabular-nums;
}

.sm-stem-actions {
  display: flex;
  gap: 0.15rem;
}

.sm-action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.65rem;
  height: 1.65rem;
  padding: 0;
  background: var(--bg-tertiary, #21262d);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.35rem;
  color: var(--fg-secondary, #8b949e);
  cursor: pointer;
  transition:
    background-color 0.15s,
    border-color 0.15s,
    color 0.15s,
    box-shadow 0.15s;
}

.sm-action-btn svg {
  width: 0.8rem;
  height: 0.8rem;
}

.sm-action-btn:hover {
  background: var(--bg-hover, #30363d);
  color: var(--fg-primary, #c9d1d9);
}

.sm-action-btn:focus-visible,
.sm-volume-slider:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--stem-color, var(--accent, #58a6ff)) 72%, white);
  outline-offset: 2px;
}

.sm-action-btn.sm-active {
  background: color-mix(in srgb, var(--stem-color, #f59e0b) 16%, transparent);
  border-color: color-mix(in srgb, var(--stem-color, #f59e0b) 42%, transparent);
}

.sm-action-btn.sm-muted {
  color: var(--error, #f85149);
}

.sm-volume-slider {
  writing-mode: vertical-lr;
  direction: rtl;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  /* 44px wide to hit; the track paints the 4px line down the middle. */
  width: 44px;
  height: 100px;
  background: transparent;
  border-radius: 2px;
  outline: none;
  border: none;
  cursor: pointer;
}

/* WebKit track */
.sm-volume-slider::-webkit-slider-runnable-track {
  width: 4px;
  height: 100%;
  background: linear-gradient(
    to top,
    var(--stem-color) 0 var(--stem-volume),
    var(--bg-tertiary, #21262d) var(--stem-volume) 100%
  );
  border-radius: 2px;
  border: none;
}

.sm-volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  background: var(--stem-color, var(--accent, #58a6ff));
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid var(--on-accent, #0d1117);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
  margin-left: -5px;
}

/* Firefox track */
.sm-volume-slider::-moz-range-track {
  width: 4px;
  height: 100%;
  background: linear-gradient(
    to top,
    var(--stem-color) 0 var(--stem-volume),
    var(--bg-tertiary, #21262d) var(--stem-volume) 100%
  );
  border-radius: 2px;
  border: none;
}

.sm-volume-slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  background: var(--stem-color, var(--accent, #58a6ff));
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid var(--on-accent, #0d1117);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}

/* The deck on an engine that ignores writing-mode on a range (Chromium
   before 124: every TV browser). There the "vertical" fader stays a
   horizontal one inside its 44 x 100 box, its 4px track and thumb parked
   in the top-left corner, off the strip's centre line and impossible to
   drag. Lying flat across the strip it is centred and works.
   StemMixerStemControls adds the class from a measured probe
   (src/lib/vertical-range.ts). */
.sm-strips-flat-faders .sm-volume-slider {
  writing-mode: horizontal-tb;
  direction: ltr;
  width: 100%;
  height: 44px;
  margin: 0;
}

.sm-strips-flat-faders .sm-volume-slider::-webkit-slider-runnable-track {
  width: 100%;
  height: 4px;
  background: linear-gradient(
    to right,
    var(--stem-color) 0 var(--stem-volume),
    var(--bg-tertiary, #21262d) var(--stem-volume) 100%
  );
}

.sm-strips-flat-faders .sm-volume-slider::-webkit-slider-thumb {
  margin-left: 0;
  margin-top: -5px;
}

.sm-strips-flat-faders .sm-volume-slider::-moz-range-track {
  width: 100%;
  height: 4px;
  background: linear-gradient(
    to right,
    var(--stem-color) 0 var(--stem-volume),
    var(--bg-tertiary, #21262d) var(--stem-volume) 100%
  );
}


  /* MIDI sub-stem */
  .sm-midi-substem {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.5rem;
    margin: -0.25rem 0.25rem 0.25rem 1rem;
    background: rgba(245, 158, 11, 0.06);
    border: 1px solid rgba(245, 158, 11, 0.15);
    border-radius: 0.35rem;
    font-size: 0.65rem;
  }

  .sm-midi-icon {
    display: flex;
    align-items: center;
    color: rgba(245, 158, 11, 0.7);
  }

  .sm-midi-icon svg {
    width: 0.75rem;
    height: 0.75rem;
  }

  .sm-midi-label {
    color: rgba(245, 158, 11, 0.8);
    font-weight: 500;
    font-size: 0.6rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .sm-midi-dl-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.2rem;
    height: 1.2rem;
    padding: 0;
    margin-left: auto;
    background: transparent;
    border: 1px solid rgba(245, 158, 11, 0.2);
    border-radius: 0.25rem;
    color: rgba(245, 158, 11, 0.6);
    cursor: pointer;
    transition: all 0.15s;
  }

  .sm-midi-dl-btn:hover {
    background: rgba(245, 158, 11, 0.15);
    color: rgba(245, 158, 11, 0.9);
  }

  .sm-midi-dl-btn svg {
    width: 0.6rem;
    height: 0.6rem;
  }
.sm-lyrics-source {
  font-size: 0.55rem;
  padding: 0.05rem 0.3rem;
  border-radius: 0.2rem;
  background: var(--bg-tertiary, #21262d);
  color: var(--text-primary, #e6edf3);
  box-shadow: inset 2px 0 var(--success, #3fb950);
  text-transform: none;
  letter-spacing: 0;
}

.sm-lyrics-source-upload {
  background: var(--bg-tertiary, #21262d);
  color: var(--text-primary, #e6edf3);
  box-shadow: inset 2px 0 var(--purple, #bc8cff);
}

.sm-lyrics-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 160px;
  padding: 1rem;
}

.sm-lyrics-loading-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.sm-lyrics-loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border-primary, #30363d);
  border-top-color: var(--accent, #58a6ff);
  border-radius: 50%;
  animation: sm-spin 0.8s linear infinite;
}

@keyframes sm-spin {
  to { transform: rotate(360deg); }
}

.sm-lyrics-loading-text {
  font-size: 0.85rem;
  color: var(--fg-secondary, #c9d1d9);
  font-weight: 500;
}

.sm-lyrics-loading-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.25rem;
}

.sm-lyrics-loading-btn {
  padding: 0.35rem 0.75rem;
  border: 1px solid var(--border-primary, #30363d);
  border-radius: 6px;
  background: var(--bg-secondary, #161b22);
  color: var(--fg-secondary, #c9d1d9);
  font-size: 0.72rem;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}

.sm-lyrics-loading-btn:hover {
  background: var(--bg-tertiary, #21262d);
  border-color: var(--border-secondary, #484f58);
}

.sm-lyrics-loading-cancel {
  color: #f85149;
  border-color: rgba(248, 81, 73, 0.3);
}

.sm-lyrics-loading-cancel:hover {
  background: rgba(248, 81, 73, 0.1);
  border-color: rgba(248, 81, 73, 0.5);
}

.sm-lyrics-loading-upload {
  color: #8b5cf6;
  border-color: rgba(139, 92, 246, 0.3);
}

.sm-lyrics-loading-upload:hover {
  background: rgba(139, 92, 246, 0.1);
  border-color: rgba(139, 92, 246, 0.5);
}

.sm-lyrics-lines {
  flex: 1;
  overflow-y: auto;
  padding: 0.35rem 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.sm-lyrics-line {
  position: relative;
  color: var(--fg-tertiary, #484f58);
  padding: 0.12rem 0.3rem;
  border-radius: 0.2rem;
  cursor: pointer;
  transition: all 0.1s;
  line-height: 1.3;
}

/* Shrink-to-fit wrapper for a line's own content, so text-align on the
   list moves THIS box and anything anchored to it (the lead-in cue) travels
   with the words. The row itself must stay full width for the highlight. */
.sm-lyrics-line-body {
  display: inline-block;
  position: relative;
  max-width: 100%;
}

.sm-lyrics-line:hover {
  color: var(--fg-secondary, #8b949e);
  background: var(--bg-tertiary, #21262d);
}

.sm-lyrics-line-active {
  color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.1);
  font-weight: 500;
}

.sm-lyrics-line-spacer {
  width: 100%;
  min-height: 0.3rem;
}

.sm-lyrics-rest {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0;
  opacity: 0.5;
  user-select: none;
  -webkit-user-select: none;
}

.sm-lyrics-rest-pulse {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--fg-tertiary);
  animation: sm-rest-pulse 2s ease-in-out infinite;
}

.sm-lyrics-rest-label {
  font-style: italic;
  color: var(--fg-tertiary);
  font-size: 0.75em;
}

@keyframes sm-rest-pulse {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

/* Karaoke rest countdown — each dot fills as the wait elapses so the singer
   knows when to come back in (driven by playback time, so it stays correct
   under reduced-motion; only the per-dot fill easing is decorative). */
.sm-lyrics-rest--active {
  opacity: 1;
}

.sm-lyrics-rest-dots {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  max-width: calc(8 * 0.55em + 7 * 0.4em);
  gap: 0.4em;
}

/* Lead-in cue: the run-in to a line after a silence too short for a rest
   row. Sized in em so it tracks the lyric font. It used to sit inline before
   the first word, which shoved the line sideways for the run-in and read as
   punctuation; now it underlines the line's start the way the karaoke stage
   cue does — fixed width, absolute, zero layout shift when it appears.

   Anchored to .sm-lyrics-line-body, NOT to the row: the row is full width so
   the active highlight can span the panel, so a left offset against the row means
   the row's left edge — correct only for left-aligned lyrics. Centred and
   right-aligned lyrics left the cue stranded at the far left, pointing at
   nothing. The wrapper hugs the text, so left: 0 is the first word. */
.sm-lyrics-lead-in {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 2.4em;
  max-width: 100%;
  height: 0.22em;
  min-height: 2px;
  border-radius: 999px;
  background: var(--bg-tertiary, rgba(255, 255, 255, 0.15));
  pointer-events: none;
}

.sm-lyrics-lead-in-fill {
  display: block;
  width: var(--lead-in-progress, 0%);
  height: 100%;
  border-radius: 999px;
  background: var(--accent, #58a6ff);
}

.sm-lyrics-rest-dot {
  display: inline-block;
  flex: 0 0 auto;
  box-sizing: border-box;
  /* The interactive variant is a <button>, and buttons do NOT inherit
     font-size — without this the 0.55em below resolves against the UA's
     ~13px button default and the dots render as tiny squished ovals next
     to large lyrics (the zen-stage bug). font: inherit makes the em track
     the surrounding lyric text exactly like the non-interactive span. */
  appearance: none;
  font: inherit;
  width: 0.55em;
  height: 0.55em;
  padding: 0;
  border-radius: 50%;
  background: linear-gradient(
    to right,
    var(--accent, #58a6ff) var(--fill, 0%),
    var(--bg-tertiary, rgba(255, 255, 255, 0.15)) var(--fill, 0%)
  );
  border: 1px solid var(--border, rgba(255, 255, 255, 0.15));
  transition: background 0.12s linear;
}

.sm-lyrics-rest-dot--interactive {
  cursor: pointer;
}

.sm-lyrics-rest-dot--interactive:focus-visible {
  outline: 2px solid var(--accent, #58a6ff);
  outline-offset: 2px;
}

.sm-lyrics-time {
  display: inline-block;
  font-size: 0.55rem;
  font-family: monospace;
  color: var(--fg-tertiary, #484f58);
  background: var(--bg-tertiary, #21262d);
  padding: 0.05rem 0.3rem;
  border-radius: 0.2rem;
  margin-right: 0.35rem;
  vertical-align: middle;
  letter-spacing: 0.02em;
  flex-shrink: 0;
}

.sm-lyrics-line-active .sm-lyrics-time {
  color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.15);
}

.sm-lyrics-change-btn,
.sm-lyrics-paste-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.15rem;
  height: 1.15rem;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  margin-left: 0.15rem;
}

.sm-lyrics-change-btn:hover,
.sm-lyrics-paste-btn:hover {
  color: var(--accent, #58a6ff);
  border-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.08);
}

.sm-lyrics-upload-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.15rem;
  height: 1.15rem;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  margin-left: 0.15rem;
}

.sm-lyrics-upload-btn:hover {
  color: #8b5cf6;
  border-color: #8b5cf6;
  background: rgba(139, 92, 246, 0.08);
}

/* Lyrics toolbar (zoom + column toggle) */
.sm-lyrics-toolbar {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-left: auto;
}

.sm-lyrics-zoom {
  display: flex;
  gap: 1px;
  background: var(--bg-tertiary, #21262d);
  border-radius: 0.25rem;
  padding: 1px;
}

.sm-lyrics-zoom-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 1.2rem;
  height: 1rem;
  padding: 0 0.2rem;
  background: transparent;
  border: none;
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  font-size: 0.5rem;
  font-weight: 600;
  font-family: inherit;
  transition: all 0.15s;
}

.sm-lyrics-zoom-btn:hover {
  color: var(--fg-secondary, #8b949e);
  background: var(--bg-hover, #30363d);
}

.sm-lyrics-col-toggle {
  display: flex;
  gap: 1px;
  background: var(--bg-tertiary, #21262d);
  border-radius: 0.25rem;
  padding: 1px;
}

.sm-lyrics-col-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.15rem;
  height: 1rem;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  transition: all 0.15s;
}

.sm-lyrics-col-btn:hover {
  color: var(--fg-secondary, #8b949e);
}

.sm-lyrics-col-active {
  background: var(--accent, #58a6ff);
  color: var(--on-accent, #0d1117);
}

.sm-lyrics-col-active:hover {
  color: var(--on-accent, #0d1117);
}

/* Two-column lyrics layout with section-aware breaks */
.sm-lyrics-columns-2 {
  column-count: 2;
  column-gap: 1rem;
  display: block;
}

/* Per-word highlighting */
.sm-lyrics-word {
  transition: color 0.2s ease;
}

.sm-lyrics-line-active .sm-lyrics-word {
  color: var(--fg-secondary, #8b949e);
}

.sm-lyrics-line-active .sm-lyrics-word-done {
  color: var(--accent, #58a6ff);
}

.sm-lyrics-line-active .sm-lyrics-word-current {
  color: transparent;
  background: linear-gradient(
    90deg,
    var(--accent-lighter, #79c0ff) 0 var(--word-progress, 0%),
    var(--fg-secondary, #8b949e) var(--word-progress, 0%) 100%
  );
  background-clip: text;
  -webkit-background-clip: text;
}

.sm-lyrics-char-done {
  color: var(--accent-lighter, #79c0ff);
}

.sm-lyrics-char-remaining {
  color: var(--fg-secondary, #8b949e);
}

/* Word-with-note label (word-to-pitch mapping) */
.sm-lyrics-word-with-note {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  vertical-align: top;
}

.sm-lyrics-word-note {
  font-size: 0.5rem;
  font-weight: 600;
  color: var(--accent, #58a6ff);
  line-height: 1;
  white-space: nowrap;
  margin-bottom: 1px;
  opacity: 0.85;
}

.sm-lyrics-word-note-spacer {
  visibility: hidden;
}

/* Note label toggle in lyrics toolbar */
.sm-lyrics-note-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.2rem;
  height: 1.15rem;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  margin-left: 0.15rem;
}

.sm-lyrics-note-toggle:hover {
  color: var(--accent, #58a6ff);
  border-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.08);
}

.sm-lyrics-note-toggle.active {
  color: var(--accent, #58a6ff);
  border-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.12);
}

/* ── Edit mode ──────────────────────────────────────────── */

.sm-lyrics-edit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.2rem;
  height: 1.15rem;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  margin-left: 0.15rem;
}

.sm-lyrics-edit-btn:hover {
  color: var(--accent, #58a6ff);
  border-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.08);
}

.sm-lyrics-edit-toolbar {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.4rem;
  border-bottom: 1px solid var(--border, #30363d);
}

.sm-lyrics-save-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.5rem;
  height: 1.2rem;
  font-size: 0.55rem;
  font-weight: 600;
  font-family: inherit;
  background: var(--accent, #58a6ff);
  color: var(--on-accent, #0d1117);
  border: none;
  border-radius: 0.2rem;
  cursor: pointer;
  transition: opacity 0.15s;
}

.sm-lyrics-save-btn:hover {
  opacity: 0.85;
}

.sm-lyrics-cancel-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.5rem;
  height: 1.2rem;
  font-size: 0.55rem;
  font-weight: 500;
  font-family: inherit;
  background: transparent;
  color: var(--fg-tertiary, #484f58);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  cursor: pointer;
  transition: all 0.15s;
}

.sm-lyrics-cancel-btn:hover {
  color: var(--fg-primary, #c9d1d9);
  border-color: var(--fg-tertiary, #484f58);
}

/* ── Lyrics text editor ─────────────────────────────────── */

.sm-lyrics-textedit-toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.6rem;
  border-bottom: 1px solid var(--border, #30363d);
}

.sm-lyrics-textedit-title {
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--fg-secondary, #a8b3bf);
  margin-right: auto;
}

.sm-lyrics-textedit-list {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding: 0.5rem 0.6rem;
  overflow-y: auto;
}

.sm-lyrics-textedit-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.sm-lyrics-textedit-time {
  font-size: 0.62rem;
  font-family: monospace;
  color: var(--fg-tertiary, #484f58);
  min-width: 3.2em;
  flex-shrink: 0;
}

.sm-lyrics-textedit-input {
  flex: 1;
  min-width: 0;
  background: var(--bg-tertiary, #161b22);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.35rem;
  padding: 0.3rem 0.5rem;
  font-size: 0.78rem;
  font-family: inherit;
  color: var(--text-primary, #c9d1d9);
}

.sm-lyrics-textedit-input:focus {
  outline: none;
  border-color: var(--accent, #58a6ff);
}

.sm-lyrics-textedit-rest {
  flex: 1;
  min-width: 0;
  background: var(--bg-tertiary, #161b22);
  border: 1px solid transparent;
  border-radius: 0.35rem;
  padding: 0.3rem 0.5rem;
  font-size: 0.78rem;
  color: var(--fg-tertiary, #484f58);
  user-select: none;
  -webkit-user-select: none;
}

.sm-lyrics-textedit-del,
.sm-lyrics-textedit-add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.2rem;
  height: 1.15rem;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
}

.sm-lyrics-textedit-del:hover {
  color: var(--error, #f85149);
  border-color: var(--error, #f85149);
  background: rgba(248, 81, 73, 0.08);
}

.sm-lyrics-textedit-add:hover {
  color: var(--accent, #58a6ff);
  border-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.08);
}

.sm-lyrics-save-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.sm-lyrics-lines-edit {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.sm-lyrics-line-edit {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.15rem;
  padding: 0.2rem 0.3rem;
  border-bottom: 1px solid var(--border, #30363d);
}

.sm-lyrics-time-input {
  width: 3rem;
  height: 1.25rem;
  font-size: 0.55rem;
  font-family: monospace;
  background: var(--bg-tertiary, #21262d);
  color: var(--accent, #58a6ff);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  padding: 0 0.2rem;
  margin-right: 0.35rem;
  text-align: center;
}

.sm-lyrics-time-input:focus {
  outline: none;
  border-color: var(--accent, #58a6ff);
}

.sm-lyrics-word-edit {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
}

.sm-lyrics-word-text {
  font-size: inherit;
  line-height: 1.3;
}

.sm-lyrics-word-time-label {
  font-size: 0.45rem;
  font-family: monospace;
  color: var(--fg-tertiary, #484f58);
  background: var(--bg-tertiary, #21262d);
  border: 1px solid transparent;
  border-radius: 0.15rem;
  padding: 0 0.2rem;
  cursor: pointer;
  transition: all 0.15s;
  user-select: none;
  -webkit-user-select: none;
}

.sm-lyrics-word-time-label:hover {
  color: var(--accent, #58a6ff);
  border-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.08);
}

/* ── Edit popover ──────────────────────────────────────── */

.sm-lyrics-popover-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.sm-lyrics-popover-card {
  background: var(--bg-primary, #0d1117);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.4rem;
  padding: 0.75rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5);
  min-width: 10rem;
}

.sm-lyrics-popover-word {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--fg-primary, #c9d1d9);
}

.sm-lyrics-popover-input {
  width: 6rem;
  height: 1.8rem;
  font-size: 1.2rem;
  font-family: monospace;
  font-weight: 600;
  text-align: center;
  letter-spacing: 0.1em;
  background: var(--bg-tertiary, #21262d);
  color: var(--accent, #58a6ff);
  border: 2px solid var(--accent, #58a6ff);
  border-radius: 0.3rem;
  padding: 0 0.35rem;
  outline: none;
}

.sm-lyrics-popover-input:focus {
  border-color: var(--accent, #58a6ff);
  box-shadow: 0 0 0 3px rgba(88, 166, 255, 0.2);
}

.sm-lyrics-popover-hint {
  font-size: 0.5rem;
  color: var(--fg-tertiary, #484f58);
}

/* ── LRC Generator mode ─────────────────────────────────── */

.sm-lyrics-gen-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.2rem;
  height: 1.15rem;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  margin-left: 0.15rem;
}

/* Lyrics version switcher (Original / Edited / Auto-sync / Mapped) */
.sm-lyrics-version {
  position: relative;
  display: inline-flex;
  margin-left: 0.25rem;
}
.sm-lyrics-version-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  height: 1.15rem;
  padding: 0 0.4rem;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-secondary, #a8b3bf);
  font-size: 0.62rem;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
}
.sm-lyrics-version-btn:hover,
.sm-lyrics-version-btn--open {
  color: var(--accent, #58a6ff);
  border-color: color-mix(in srgb, var(--accent, #58a6ff) 45%, transparent);
}
.sm-lyrics-version-label {
  max-width: 5rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sm-lyrics-version-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
}
.sm-lyrics-version-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  z-index: 61;
  min-width: 160px;
  padding: 0.25rem;
  background: var(--bg-secondary, #161b22);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.45rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  animation: sm-loop-menu-in 0.1s ease-out;
}
.sm-lyrics-version-row {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  border-radius: 0.3rem;
}
.sm-lyrics-version-row--active {
  background: color-mix(in srgb, var(--accent, #58a6ff) 12%, transparent);
}
.sm-lyrics-version-pick {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex: 1;
  padding: 0.4rem 0.45rem;
  background: none;
  border: none;
  border-radius: 0.3rem;
  color: var(--fg-primary, #e6edf3);
  font-size: 0.78rem;
  text-align: left;
  cursor: pointer;
}
.sm-lyrics-version-pick:hover {
  background: var(--bg-tertiary, #21262d);
}
.sm-lyrics-version-check {
  display: inline-flex;
  width: 12px;
  color: var(--accent, #58a6ff);
  flex-shrink: 0;
}
.sm-lyrics-version-del {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.4rem;
  height: 1.4rem;
  padding: 0;
  margin-right: 0.15rem;
  background: none;
  border: none;
  border-radius: 0.3rem;
  color: var(--fg-tertiary, #8b949e);
  cursor: pointer;
}
.sm-lyrics-version-del:hover {
  color: var(--error, #f85149);
  background: color-mix(in srgb, var(--error, #f85149) 12%, transparent);
}
.sm-lyrics-version-sep {
  height: 1px;
  margin: 0.25rem 0.2rem;
  background: var(--border, #30363d);
}
.sm-lyrics-version-action {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
  padding: 0.4rem 0.45rem;
  background: none;
  border: none;
  border-radius: 0.3rem;
  color: var(--fg-primary, #e6edf3);
  font-size: 0.78rem;
  text-align: left;
  cursor: pointer;
}
.sm-lyrics-version-action:hover:not(:disabled) {
  background: var(--bg-tertiary, #21262d);
}
.sm-lyrics-version-action:disabled {
  color: var(--fg-tertiary, #8b949e);
  cursor: default;
}

.sm-lyrics-gen-btn:hover {
  color: var(--ok-green, #3fb950);
  border-color: var(--ok-green, #3fb950);
  background: rgba(63, 185, 80, 0.08);
}

.sm-lyrics-gen-label {
  font-size: 0.5rem;
  font-weight: 600;
  color: var(--ok-green, #3fb950);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-left: 0.35rem;
}

/* ── Mark Blocks mode ─────────────────────────────────────── */

.sm-lyrics-markmode-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.2rem;
  height: 1.15rem;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  margin-left: 0.15rem;
}

.sm-lyrics-markmode-btn:hover {
  color: var(--accent, #58a6ff);
  border-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.08);
}

/* ── Whisper Transcribe button ─────────────────────────────── */

.sm-transcribe-btn {
  padding: 0 0.45rem;
  height: 1.15rem;
  font-size: 0.5rem;
  font-weight: 600;
  font-family: inherit;
  background: transparent;
  border: 1px solid var(--accent, #58a6ff);
  border-radius: 0.2rem;
  color: var(--accent, #58a6ff);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  margin-left: 0.35rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.sm-transcribe-btn:hover {
  background: var(--accent, #58a6ff);
  color: var(--on-accent, #0d1117);
}

.sm-whisper-lang-select {
  height: 1.15rem;
  padding: 0 0.2rem;
  font-size: 0.5rem;
  font-weight: 600;
  font-family: inherit;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-secondary, #8b949e);
  cursor: pointer;
  flex-shrink: 0;
  margin-left: 0.35rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  appearance: none;
  -webkit-appearance: none;
  outline: none;
}

.sm-whisper-lang-select:hover,
.sm-whisper-lang-select:focus {
  border-color: var(--accent, #58a6ff);
  color: var(--accent, #58a6ff);
}

.sm-whisper-lang-select option {
  background: var(--bg-secondary, #161b22);
  color: var(--fg-primary, #c9d1d9);
}

.sm-lyrics-markmode-btn--active {
  background: var(--accent, #58a6ff);
  color: var(--on-accent, #0d1117);
  border-color: var(--accent, #58a6ff);
}

.sm-lyrics-markmode-btn--active:hover {
  background: var(--accent-hover, #79b8ff);
  color: var(--on-accent, #0d1117);
}

.sm-lyrics-download-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.2rem;
  height: 1.15rem;
  padding: 0;
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-tertiary, #484f58);
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
  margin-left: 0.15rem;
}

.sm-lyrics-download-btn:hover {
  color: var(--accent, #58a6ff);
  border-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.08);
}

.sm-lyrics-line-markable {
  cursor: pointer;
  border-radius: 0.2rem;
  transition: background 0.12s;
}

.sm-lyrics-line-markable:hover {
  background: var(--bg-tertiary);
}

.sm-lyrics-line-mark-selected {
  background: rgba(88, 166, 255, 0.1);
  outline: 1px solid rgba(88, 166, 255, 0.3);
}

/* ── Mark mode toolbar ─────────────────────────────────────── */

.sm-lyrics-lines--marking {
  border: 1px solid var(--accent, #58a6ff);
  border-radius: 0.35rem;
  padding: 0.35rem;
}

.sm-lyrics-mark-toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.5rem;
  background: rgba(88, 166, 255, 0.06);
  border: 1px solid rgba(88, 166, 255, 0.2);
  border-radius: 0.3rem;
  margin-bottom: 0.35rem;
  font-size: 0.7rem;
  flex-wrap: wrap;
}

.sm-lyrics-mark-status {
  color: var(--accent, #58a6ff);
  font-weight: 500;
  font-size: 0.68rem;
  white-space: nowrap;
}

.sm-lyrics-mark-actions {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  flex-wrap: wrap;
}

.sm-lyrics-mark-add-select {
  padding: 0.2rem 0.35rem;
  background: var(--bg-primary, #0d1117);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  color: var(--fg-primary, #c9d1d9);
  font-size: 0.65rem;
  font-family: inherit;
  cursor: pointer;
}

.sm-lyrics-mark-toolbar-cancel {
  padding: 0.2rem 0.6rem;
  background: var(--bg-tertiary, #21262d);
  color: var(--fg-secondary, #8b949e);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  font-size: 0.65rem;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
}

.sm-lyrics-mark-toolbar-cancel:hover {
  color: var(--fg-primary, #c9d1d9);
  background: var(--bg-hover, #30363d);
}

/* ── Block badges ──────────────────────────────────────────── */

.sm-lyrics-block-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.42rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.05rem 0.4rem;
  border-radius: 0.18rem;
  color: var(--block-color, var(--accent));
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  line-height: 1.4;
}

.sm-lyrics-block-badge--template {
  background: color-mix(in srgb, var(--block-color, #58a6ff) 16%, transparent);
  border: 1px solid var(--block-color, var(--accent));
  opacity: 0.9;
}

.sm-lyrics-block-badge--instance {
  background: transparent;
  border: 1px dashed var(--block-color, var(--accent));
  opacity: 0.65;
}

.sm-lyrics-block-repeat {
  font-size: 0.38rem;
  opacity: 0.7;
}

.sm-lyrics-block-badge:hover {
  opacity: 1;
}

/* ── Block line styling ────────────────────────────────────── */

.sm-lyrics-line--blocked {
  border-left: 3px solid var(--block-color, var(--accent));
  padding-left: 0.35rem;
}

.sm-lyrics-line--block-instance {
  border-left-style: dashed;
}

/* ── Loop A/B markers on lyric lines ───────────────────────── */

.sm-lyrics-line--loop-a {
  border-left-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.08);
}

.sm-lyrics-line--loop-b {
  border-left-color: var(--accent, #58a6ff);
  background: rgba(88, 166, 255, 0.12);
}

.sm-lyrics-line--loop-range {
  background: rgba(88, 166, 255, 0.04);
}

.sm-lyrics-loop-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 0.9rem;
  height: 0.9rem;
  border-radius: 3px;
  font-size: 0.5rem;
  font-weight: 700;
  margin-right: 0.3rem;
  vertical-align: middle;
  user-select: none;
  -webkit-user-select: none;
  flex-shrink: 0;
}

.sm-lyrics-loop-badge--a {
  background: var(--accent, #58a6ff);
  color: var(--on-accent, #0d1117);
}

.sm-lyrics-loop-badge--b {
  border: 1.5px solid var(--accent, #58a6ff);
  color: var(--accent, #58a6ff);
}

/* ── Block unlink ──────────────────────────────────────────── */

.sm-lyrics-block-unlink {
  opacity: 0;
  cursor: pointer;
  font-size: 0.48rem;
  font-weight: 700;
  line-height: 1;
  padding: 0 0.15rem;
  color: var(--fg-tertiary, #484f58);
  transition: all 0.12s;
  user-select: none;
  -webkit-user-select: none;
}

.sm-lyrics-line:hover .sm-lyrics-block-unlink,
.sm-lyrics-block-badge:hover .sm-lyrics-block-unlink {
  opacity: 0.5;
}

.sm-lyrics-block-unlink:hover {
  opacity: 1 !important;
  color: var(--danger, #f85149);
}

/* ── Block form ────────────────────────────────────────────── */

.sm-lyrics-block-form {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.25rem 0.4rem;
  background: var(--bg-tertiary);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  margin-bottom: 0.3rem;
}

.sm-lyrics-block-form-label {
  height: 1.2rem;
  width: 5rem;
  font-size: 0.55rem;
  background: var(--bg-primary, #0d1117);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.18rem;
  color: var(--fg-primary);
  padding: 0 0.3rem;
}

.sm-lyrics-block-form-label:focus {
  outline: none;
  border-color: var(--accent, #58a6ff);
}

.sm-lyrics-block-form-repeat {
  height: 1.2rem;
  width: 2.5rem;
  font-size: 0.55rem;
  background: var(--bg-primary, #0d1117);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.18rem;
  color: var(--fg-primary);
  padding: 0 0.2rem;
  text-align: center;
}

.sm-lyrics-block-form-repeat:focus {
  outline: none;
  border-color: var(--accent, #58a6ff);
}

.sm-lyrics-block-form-btn {
  height: 1.2rem;
  font-size: 0.55rem;
  font-weight: 600;
  background: var(--accent, #58a6ff);
  color: var(--on-accent, #0d1117);
  border: none;
  border-radius: 0.18rem;
  cursor: pointer;
  padding: 0 0.5rem;
  transition: opacity 0.12s;
}

.sm-lyrics-block-form-btn:hover {
  opacity: 0.85;
}

.sm-lyrics-block-form-cancel {
  height: 1.2rem;
  font-size: 0.5rem;
  background: transparent;
  color: var(--fg-tertiary, #484f58);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.18rem;
  cursor: pointer;
  padding: 0 0.4rem;
  transition: color 0.12s;
}

.sm-lyrics-block-form-cancel:hover {
  color: var(--fg-primary);
}

.sm-lyrics-block-delete-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 1.2rem;
  width: 1.2rem;
  background: transparent;
  color: var(--fg-tertiary, #484f58);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.18rem;
  cursor: pointer;
  padding: 0;
  margin-left: auto;
  transition: all 0.12s;
}

.sm-lyrics-block-delete-btn:hover {
  color: var(--danger, #f85149);
  border-color: var(--danger, #f85149);
}

/* ── Block edit popover ────────────────────────────────────── */

.sm-lyrics-block-edit-popover {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.25rem 0.4rem;
  background: var(--bg-tertiary);
  border: 1px solid var(--accent, #58a6ff);
  border-radius: 0.25rem;
  margin-bottom: 0.3rem;
}

/* ── LRC gen block instance indicator ──────────────────────── */

.sm-lyrics-gen-instance-badge {
  font-size: 0.5rem;
  color: var(--fg-tertiary, #484f58);
  margin: 0 0.2rem;
  padding: 0.08rem 0.3rem;
  background: var(--bg-tertiary);
  border-radius: 0.15rem;
  white-space: nowrap;
}

.sm-lyrics-gen-toolbar {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.35rem;
  padding: 0.4rem 0.5rem;
  border-bottom: 1px solid var(--border, #30363d);
}

.sm-lyrics-gen-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
}

/* Settings sit visually behind the mapping buttons: same row rhythm, quieter
   weight, so the eye lands on the controls that need a timed press. */
.sm-lyrics-gen-row--settings {
  gap: 0.5rem;
  padding-top: 0.35rem;
  border-top: 1px solid var(--border-subtle, rgba(139, 148, 158, 0.18));
}

/* Pushes Finish / Discard to the far end when there is room, and collapses to
   nothing once the row wraps. */
.sm-lyrics-gen-row-gap {
  flex: 1 1 0;
  min-width: 0;
}

.sm-lyrics-gen-field {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.sm-lyrics-gen-field-label {
  font-size: 0.52rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--fg-tertiary, #8b949e);
  opacity: 0.75;
}

.sm-lyrics-gen-play-btn,
.sm-lyrics-gen-pause-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.2rem;
  height: 1.8rem;
  padding: 0;
  background: var(--accent, #58a6ff);
  color: var(--on-accent, #0d1117);
  border: none;
  border-radius: 0.2rem;
  cursor: pointer;
  transition: opacity 0.15s;
  flex-shrink: 0;
}

.sm-lyrics-gen-play-btn:hover,
.sm-lyrics-gen-pause-btn:hover {
  opacity: 0.85;
}

.sm-lyrics-gen-progress {
  font-size: 0.65rem;
  font-family: monospace;
  color: var(--fg-secondary, #8b949e);
  margin: 0 0.5rem;
  flex-shrink: 0;
}

.sm-lyrics-gen-mode-switch {
  display: inline-flex;
  padding: 2px;
  background: var(--bg-tertiary, #21262d);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.35rem;
}

.sm-lyrics-gen-mode-btn {
  height: 1.45rem;
  padding: 0 0.55rem;
  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  color: var(--fg-tertiary, #8b949e);
  font: 600 0.62rem/1 inherit;
  cursor: pointer;
}

.sm-lyrics-gen-mode-btn--active {
  background: #f4d35e;
  color: #17140a;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.24);
}

.sm-lyrics-gen-speed,
.sm-lyrics-gen-offset {
  display: inline-flex;
  align-items: center;
  gap: 0.22rem;
  color: var(--fg-tertiary, #8b949e);
  font-size: 0.58rem;
}

/* The gauge stands in for the word "Speed". Its own line box is taller than
   the glyph, so a flex box centres it against the select rather than letting
   the label's baseline decide. */
.sm-lyrics-gen-speed-icon {
  display: inline-flex;
  align-items: center;
  color: var(--fg-tertiary, #8b949e);
}

.sm-lyrics-gen-speed-select {
  /* Was 5.6rem to fit "1x natural". The options are multipliers now. */
  min-width: 3.6rem;
  height: 1.45rem;
  color: var(--fg-primary, #c9d1d9);
  background: var(--bg-tertiary, #21262d);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  font: 0.6rem/1 monospace;
}

.sm-lyrics-gen-offset input {
  width: 3.2rem;
  height: 1.45rem;
  padding: 0 0.25rem;
  color: var(--fg-primary, #c9d1d9);
  background: var(--bg-tertiary, #21262d);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  font: 0.6rem/1 monospace;
}

.sm-lyrics-gen-calib-btn {
  height: 1.45rem;
  padding: 0 0.4rem;
  color: var(--fg-secondary, #8b949e);
  background: var(--bg-tertiary, #21262d);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  font: 600 0.58rem/1 inherit;
  cursor: pointer;
}

.sm-lyrics-gen-calib-btn:hover {
  color: var(--fg-primary, #c9d1d9);
  border-color: #f4d35e;
}

.sm-lyrics-gen-shift {
  display: inline-flex;
  align-items: center;
  gap: 0.22rem;
  color: var(--fg-tertiary, #8b949e);
  font-size: 0.58rem;
}

.sm-lyrics-gen-shift-btn {
  height: 1.45rem;
  padding: 0 0.35rem;
  color: var(--fg-secondary, #8b949e);
  background: var(--bg-tertiary, #21262d);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  font: 600 0.55rem/1 monospace;
  cursor: pointer;
}

.sm-lyrics-gen-shift-btn:hover:not(:disabled) {
  color: var(--fg-primary, #c9d1d9);
  border-color: var(--accent-lighter, #79c0ff);
}

.sm-lyrics-gen-shift-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

/* Tabular figures: the readout changes under the cursor as you nudge, and
   proportional digits make the buttons either side of it jump. */
.sm-lyrics-gen-shift-readout {
  min-width: 4.2rem;
  text-align: center;
  color: var(--fg-primary, #c9d1d9);
  font: 0.58rem/1 monospace;
  font-variant-numeric: tabular-nums;
}

.sm-lyrics-gen-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--fg-tertiary, #8b949e);
  font-size: 0.58rem;
  white-space: nowrap;
  cursor: pointer;
}

.sm-lyrics-gen-toggle input {
  width: 0.75rem;
  height: 0.75rem;
  accent-color: #f4d35e;
  cursor: pointer;
}

.sm-lyrics-gen-toggle:has(input:checked) {
  color: var(--fg-primary, #c9d1d9);
}

.sm-lyrics-gen-preview-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 1.15rem;
  height: 1.15rem;
  margin-right: 0.3rem;
  padding: 0;
  color: var(--fg-tertiary, #8b949e);
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.2rem;
  cursor: pointer;
}

.sm-lyrics-gen-preview-btn:hover:not(:disabled) {
  color: #f4d35e;
  border-color: #f4d35e;
}

.sm-lyrics-gen-preview-btn:disabled {
  opacity: 0.3;
  cursor: default;
}

.sm-lyrics-gen-preview-btn--on {
  color: #17140a;
  background: #f4d35e;
  border-color: #f4d35e;
}

/* ── Reaction calibration ─────────────────────────── */

.sm-lyrics-calib {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.65rem;
  background: rgba(244, 211, 94, 0.08);
  border-bottom: 1px solid rgba(244, 211, 94, 0.22);
}

.sm-lyrics-calib-head {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
}

.sm-lyrics-calib-title {
  color: var(--fg-primary, #c9d1d9);
  font: 600 0.65rem/1 inherit;
}

.sm-lyrics-calib-close {
  margin-left: auto;
  display: inline-flex;
  padding: 0.15rem;
  color: var(--fg-tertiary, #8b949e);
  background: transparent;
  border: 0;
  cursor: pointer;
}

.sm-lyrics-calib-copy {
  flex: 1 1 14rem;
  margin: 0;
  color: var(--fg-secondary, #8b949e);
  font-size: 0.6rem;
  line-height: 1.35;
}

.sm-lyrics-calib-start,
.sm-lyrics-calib-apply,
.sm-lyrics-calib-tap {
  height: 1.6rem;
  padding: 0 0.7rem;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  background: var(--bg-tertiary, #21262d);
  color: var(--fg-primary, #c9d1d9);
  font: 600 0.62rem/1 inherit;
  cursor: pointer;
}

.sm-lyrics-calib-tap {
  min-width: 5rem;
  height: 2rem;
}

.sm-lyrics-calib-apply {
  background: #f4d35e;
  border-color: #f4d35e;
  color: #17140a;
}

.sm-lyrics-calib-dots {
  display: inline-flex;
  gap: 0.22rem;
}

.sm-lyrics-calib-dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--border, #30363d);
}

.sm-lyrics-calib-dot--hit {
  background: #f4d35e;
}

.sm-lyrics-calib-count,
.sm-lyrics-calib-was,
.sm-lyrics-calib-spread {
  color: var(--fg-tertiary, #8b949e);
  font: 0.58rem/1 monospace;
}

.sm-lyrics-calib-result {
  display: inline-flex;
  align-items: baseline;
  gap: 0.4rem;
  margin: 0;
  color: var(--fg-primary, #c9d1d9);
  font-size: 0.7rem;
}

.sm-lyrics-calib-actions {
  display: inline-flex;
  gap: 0.35rem;
  margin-left: auto;
}

.sm-lyrics-gen-guidance {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.42rem 0.65rem;
  color: var(--fg-secondary, #8b949e);
  background: rgba(244, 211, 94, 0.06);
  border-bottom: 1px solid rgba(244, 211, 94, 0.18);
  font-size: 0.66rem;
  line-height: 1.4;
}

.sm-lyrics-gen-guidance-performance {
  color: var(--fg-tertiary, #6e7681);
  font-size: 0.58rem;
  text-align: right;
}

.sm-lyrics-gen-nextword-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem 0.8rem;
  height: 1.8rem;
  font-size: 0.7rem;
  font-weight: 600;
  font-family: inherit;
  background: var(--accent, #58a6ff);
  color: var(--on-accent, #0d1117);
  border: none;
  border-radius: 0.25rem;
  cursor: pointer;
  transition: opacity 0.15s;
}

.sm-lyrics-gen-nextword-btn:hover {
  opacity: 0.85;
}

.sm-lyrics-gen-nextline-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem 0.8rem;
  height: 1.8rem;
  font-size: 0.7rem;
  font-weight: 600;
  font-family: inherit;
  background: var(--bg-tertiary, #21262d);
  color: var(--fg-secondary, #8b949e);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  cursor: pointer;
  transition: all 0.15s;
}

.sm-lyrics-gen-nextline-btn:hover {
  color: var(--fg-primary, #c9d1d9);
  border-color: var(--fg-tertiary, #484f58);
}

.sm-lyrics-gen-redo-btn {
  height: 1.8rem;
  padding: 0.2rem 0.7rem;
  color: var(--fg-secondary, #8b949e);
  background: transparent;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  font: 600 0.65rem/1 inherit;
  cursor: pointer;
}

.sm-lyrics-gen-redo-btn:hover {
  color: var(--fg-primary, #c9d1d9);
  border-color: var(--fg-tertiary, #484f58);
}

.sm-lyrics-gen-expand-btn {
  display: inline-flex;
  height: 1.8rem;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.7rem;
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  color: var(--fg-secondary, #8b949e);
  background: transparent;
  font: 600 0.65rem/1 inherit;
  cursor: pointer;
}

.sm-lyrics-gen-expand-btn:hover {
  color: var(--fg-primary, #c9d1d9);
  border-color: var(--accent-lighter, #79c0ff);
}

.sm-lyrics-gen-finish-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem 0.8rem;
  height: 1.8rem;
  font-size: 0.7rem;
  font-weight: 600;
  font-family: inherit;
  background: var(--ok-green, #3fb950);
  color: var(--on-accent, #0d1117);
  border: none;
  border-radius: 0.25rem;
  cursor: pointer;
  transition: opacity 0.15s;
  margin-left: auto;
}

.sm-lyrics-gen-finish-btn:hover {
  opacity: 0.85;
}

.sm-lyrics-gen-reset-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem 0.8rem;
  height: 1.8rem;
  font-size: 0.7rem;
  font-weight: 500;
  font-family: inherit;
  background: transparent;
  color: var(--fg-tertiary, #484f58);
  border: 1px solid var(--border, #30363d);
  border-radius: 0.25rem;
  cursor: pointer;
  transition: all 0.15s;
}

.sm-lyrics-gen-reset-btn:hover {
  color: var(--error-red, #f85149);
  border-color: var(--error-red, #f85149);
}

.sm-lyrics-gen-lines {
  display: flex;
  flex-direction: column;
}

.sm-lyrics-gen-line {
  display: flex;
  align-items: flex-start;
  gap: 0.3rem;
  padding: 0.15rem 0.3rem;
  border-bottom: 1px solid transparent;
  transition: background 0.2s;
  /* A row in a scrolling list never gives up height. .sm-lyrics-gen-lines is
     a column flex container, so its children default to flex-shrink:1 — and
     the marker-mode variant below sets an explicit min-height, which REPLACES
     the automatic min-content floor a flex item would otherwise have. That
     combination let a zoomed-in line that wrapped to two rows be squashed
     back to one row's worth of box, with its text painting over the lines
     above and below it. */
  flex-shrink: 0;
}

.sm-lyrics-gen-line-done {
  color: var(--fg-secondary, #8b949e);
}

.sm-lyrics-gen-line-current {
  background: rgba(63, 185, 80, 0.12);
  border-bottom-color: var(--ok-green, #3fb950);
  color: var(--fg-primary, #c9d1d9);
}

.sm-lyrics-gen-line-marker-mode {
  min-height: 4rem;
  align-items: center;
  padding-block: 0.55rem;
  /* Breathing room from the neighbouring lines, and wrapped rows of
     2.75rem marker targets get their own separation. */
  margin-block: 0.25rem;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: crosshair !important;
}

.sm-lyrics-gen-line-marker-mode .sm-lyrics-gen-line-text {
  row-gap: 0.55rem;
}

.sm-lyrics-gen-line-future {
  color: var(--fg-tertiary, #484f58);
}

/* A line ahead of the cursor that already carries timings is not the same
   thing as an unmapped one, and dimming both to tertiary claimed it was.
   Ordered after -future so it wins on the lines they share; :not() keeps it
   off the current line, whose brighter colour is set at equal specificity
   further up and would otherwise lose to source order. */
.sm-lyrics-gen-line-mapped:not(.sm-lyrics-gen-line-current) {
  color: var(--fg-secondary, #8b949e);
}

.sm-lyrics-gen-line-mapped:not(.sm-lyrics-gen-line-current)
  .sm-lyrics-gen-line-time {
  color: var(--fg-secondary, #8b949e);
}

/* Mapped in this sitting, as opposed to inherited from the song. After a
   resume most of the times on screen are not yours, and only this says
   which are. */
.sm-lyrics-gen-line-session:not(.sm-lyrics-gen-line-current)
  .sm-lyrics-gen-line-time {
  color: var(--accent-lighter, #79c0ff);
  background: rgba(56, 139, 253, 0.12);
}

.sm-lyrics-gen-line-time {
  display: inline-block;
  font-size: 0.5rem;
  font-family: monospace;
  color: var(--fg-tertiary, #484f58);
  background: var(--bg-tertiary, #21262d);
  padding: 0.05rem 0.25rem;
  border-radius: 0.15rem;
  flex-shrink: 0;
  min-width: 2.8rem;
  text-align: center;
}

.sm-lyrics-gen-line-current .sm-lyrics-gen-line-time {
  color: var(--ok-green, #3fb950);
  background: rgba(63, 185, 80, 0.12);
}

.sm-lyrics-gen-line-text {
  line-height: 1.4;
  display: flex;
  flex-wrap: wrap;
  /* The row gap is load-bearing: each word is a stacked time+text
     block, so on a WRAPPED long line a zero row gap put the second
     row's time labels flush under the first row's text — the line read
     as squeezed and, in marker mode, the touch targets overlapped and
     became unhittable after auto-advance (owner testing). */
  gap: 0.4rem 0.3rem;
}

.sm-lyrics-gen-word {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  position: relative;
}

.sm-lyrics-gen-word-time {
  font-size: 0.4rem;
  font-family: monospace;
  color: var(--fg-tertiary, #484f58);
  min-height: 0.6rem;
}

.sm-lyrics-gen-word-done .sm-lyrics-gen-word-time {
  color: var(--accent, #58a6ff);
}

.sm-lyrics-gen-word-current .sm-lyrics-gen-word-time {
  color: var(--ok-green, #3fb950);
}

.sm-lyrics-gen-word-text {
  font-size: inherit;
}

.sm-lyrics-gen-word-current .sm-lyrics-gen-word-text {
  color: var(--ok-green, #3fb950);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.sm-lyrics-gen-word-marker {
  min-height: 2.75rem;
  min-width: 2rem;
  justify-content: center;
  padding: 0 0.12rem;
}

.sm-lyrics-gen-word-marker .sm-lyrics-gen-word-text {
  position: relative;
  z-index: 1;
  padding: 0.08rem 0.06rem;
}

.sm-lyrics-gen-word-marker .sm-lyrics-gen-word-text::before {
  position: absolute;
  z-index: -1;
  inset: 48% 0 5%;
  width: var(--marker-progress, 0%);
  content: '';
  background: rgba(244, 211, 94, 0.68);
  border-radius: 0.18rem 0.04rem 0.12rem 0.15rem;
  box-shadow: 0 0 0.3rem rgba(244, 211, 94, 0.16);
  transform: rotate(-0.8deg) skewX(-4deg);
  transform-origin: left center;
  pointer-events: none;
}

.sm-lyrics-gen-word-current.sm-lyrics-gen-word-marker .sm-lyrics-gen-word-text {
  color: var(--fg-primary, #f0f6fc);
  text-decoration-color: #f4d35e;
}

.sm-lyrics-gen-word-done.sm-lyrics-gen-word-marker .sm-lyrics-gen-word-text::before {
  width: 100%;
  opacity: 0.48;
}

@media (prefers-reduced-motion: reduce) {
  .sm-lyrics-word,
  .sm-lyrics-gen-line {
    transition: none;
  }
}

.sm-lyrics-gen-word-done .sm-lyrics-gen-word-text {
  color: var(--fg-secondary, #8b949e);
}

/* The line the playhead is inside, which is not necessarily the line the
   mapping cursor is standing on — that is the whole point of watching
   playback from in here. */
.sm-lyrics-gen-line-lit {
  background: rgba(88, 166, 255, 0.07);
  box-shadow: inset 2px 0 0 var(--accent, #58a6ff);
}

/* Playback highlighting inside the mapper — Live highlight, and the per-line
   preview. Deliberately mirrors the runtime renderer
   (.sm-lyrics-line-active .sm-lyrics-word-current) instead of the marker's
   highlighter-pen fill: the whole point is to show what the timings will look
   like once they ship. It also has to render in Tap mode, where no marker fill
   exists at all — which is why it is its own class and not a marker variant.

   Last in the cascade on purpose: every rule it overrides
   (--word-current green, --word-done grey) has the same specificity, so source
   order is what decides. */
.sm-lyrics-gen-word-lit .sm-lyrics-gen-word-text {
  color: transparent;
  background: linear-gradient(
    90deg,
    var(--accent-lighter, #79c0ff) 0 var(--marker-progress, 0%),
    var(--fg-secondary, #8b949e) var(--marker-progress, 0%) 100%
  );
  background-clip: text;
  -webkit-background-clip: text;
  text-decoration: none;
}

/* ── Letter mode: sub-word split points ─────────────────────────
   Only the word the user opened renders as glyphs; every other word keeps
   its single span. See src/components/lrc-mapper/LrcWordLetters.tsx. */

/* Words read as targets while letter mode is on, because the click means
   something different from the click that selects a line. */
.sm-lyrics-gen-word-splittable {
  cursor: pointer;
}

.sm-lyrics-gen-word-splittable .sm-lyrics-gen-word-text {
  text-decoration: underline dotted;
  text-decoration-color: var(--fg-tertiary, #484f58);
  text-underline-offset: 3px;
}

.sm-lyrics-gen-word-split {
  border-radius: 4px;
  outline: 1px solid var(--accent, #58a6ff);
  outline-offset: 2px;
}

.sm-lyrics-letters {
  display: inline-flex;
  align-items: center;
  /* Room for the split times, which hang below their boundary. */
  padding-bottom: 0.7rem;
}

.sm-lyrics-letter-glyph {
  font-size: inherit;
  pointer-events: none;
}

/* The highlighter, swept per glyph.

   The word-level rule paints .sm-lyrics-gen-word-text, which does not exist
   once a word is expanded — so without this the whole point of opening a word
   (watching the fill cross the letter you are timing) is the one thing you
   cannot see. Per glyph rather than one gradient across the row because
   progress is measured in grapheme space: a single sweep would drift from the
   letter it claims to be on, and drift is exactly what this editor is for. */
.sm-lyrics-gen-word-lit .sm-lyrics-letter-glyph,
.sm-lyrics-gen-word-current .sm-lyrics-letter-glyph {
  color: transparent;
  background: linear-gradient(
    90deg,
    var(--accent-lighter, #79c0ff) 0 var(--glyph-fill, 0%),
    var(--fg-secondary, #8b949e) var(--glyph-fill, 0%) 100%
  );
  background-clip: text;
  -webkit-background-clip: text;
}

/* Close, and the syllable pre-fill. Sat at the end of the row rather than in
   the toolbar because the row is what you are looking at, and hunting for the
   way out of a mode is the fastest way to make it feel like a trap. */
.sm-lyrics-letter-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  margin-left: 0.35rem;
}

.sm-lyrics-letter-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* 24px, so it clears the touch-target minimum even at 0.45rem text. */
  width: 1.5rem;
  height: 1.5rem;
  padding: 0;
  border: 1px solid var(--border, #30363d);
  border-radius: 4px;
  background: var(--bg-tertiary, #21262d);
  color: var(--fg-secondary, #8b949e);
  font-size: 0.5rem;
  line-height: 1;
  cursor: pointer;
}

.sm-lyrics-letter-action:hover:not(:disabled) {
  border-color: var(--accent, #58a6ff);
  color: var(--fg-primary, #e6edf3);
}

/* The syllable suggestion has nothing to offer on a one-syllable word, which
   is most of a lyric. Kept in place rather than hidden so the row does not
   reflow word to word. */
.sm-lyrics-letter-action:disabled {
  opacity: 0.4;
  cursor: default;
}

.sm-lyrics-letter-action svg {
  width: 0.7rem;
  height: 0.7rem;
}

.sm-lyrics-letter-action-glyph {
  font-family: monospace;
  letter-spacing: -0.03em;
}

/* A boundary is a join, not a glyph, so it is drawn as a rule between two
   letters rather than as a box around one. The button is deliberately wider
   than the rule it shows — at 0.45rem text the rule alone is unhittable. */
.sm-lyrics-letter-boundary {
  position: relative;
  width: 0.85rem;
  align-self: stretch;
  min-height: 1.2em;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

.sm-lyrics-letter-boundary::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 0.1em;
  bottom: 0.1em;
  width: 1px;
  transform: translateX(-50%);
  background: var(--fg-tertiary, #484f58);
  opacity: 0.4;
}

.sm-lyrics-letter-boundary:hover::before {
  opacity: 1;
  background: var(--accent, #58a6ff);
}

.sm-lyrics-letter-boundary--set::before {
  width: 2px;
  opacity: 1;
  background: var(--ok-green, #3fb950);
}

/* A set interior boundary can be dropped again — right-click, or hold. The
   context-menu cursor is the only hint CSS can give for a gesture that has no
   visible control, and the hold has none at all, so the title carries it. */
.sm-lyrics-letter-boundary--clearable {
  cursor: context-menu;
}

/* The word's own two edges. Timed like any other boundary, but they are the
   word's bounds rather than splits inside it, so they read as brackets. */
.sm-lyrics-letter-boundary--edge::before {
  top: 0;
  bottom: 0;
  opacity: 0.7;
  background: var(--accent, #58a6ff);
}

.sm-lyrics-letter-time {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.38rem;
  font-family: monospace;
  line-height: 1.2;
  white-space: nowrap;
  color: var(--ok-green, #3fb950);
}

.sm-lyrics-letter-boundary--edge .sm-lyrics-letter-time {
  color: var(--accent, #58a6ff);
}

/* Block placeholders in gen view */
.sm-lyrics-gen-line-placeholder {
  border-left: 3px solid var(--block-color, #58a6ff);
  background: color-mix(in srgb, var(--block-color, #58a6ff) 8%, transparent);
  opacity: 0.75;
  font-style: italic;
}

.sm-lyrics-gen-line-placeholder .sm-lyrics-gen-line-time {
  color: var(--block-color, #58a6ff);
}

.sm-lyrics-gen-placeholder-text {
  font-size: 0.55rem;
  color: var(--fg-tertiary, #8b949e);
}

/* Template line indicator in gen view */
.sm-lyrics-gen-line-template {
  border-left: 2px solid var(--block-color, #58a6ff);
}

/* Block instance badge in gen toolbar */
.sm-lyrics-gen-instance-badge {
  display: inline-flex;
  align-items: center;
  font-size: 0.5rem;
  color: var(--fg-tertiary, #8b949e);
  margin: 0 0.3rem;
  white-space: nowrap;
}

/* Let uploader and lyrics picker fill the panel with one deliberate scroll area. */
.sm-workspace-panel > .lu-root,
.sm-workspace-panel > .sm-song-picker,
.sm-perf-lyrics > .sm-song-picker {
  flex: 1;
  min-height: 0;
}

/* auto, not hidden. Every box between the panel and the results list is
   flex: 1 with min-height: 0, so a deficit is passed straight down and the
   list — the only element left that can shrink — absorbs all of it. On a
   short window that measured 40px at 1280x800 and 0px at 1280x660: the search
   box was there, the results were laid out, and nothing could reach them,
   because the one scroll container in the chain had no height to scroll.
   Clipping is only safe when something above guaranteed the room first.
   (No backticks in here: this stylesheet is a template literal.) */
.sm-workspace-panel > .sm-song-picker,
.sm-perf-lyrics > .sm-song-picker {
  overflow-y: auto;
  overflow-x: hidden;
}

/* The panel drops the 320px cap so the list can fill a tall panel — which
   also removed the only thing stopping it collapsing in a short one. A floor
   of roughly two rows replaces it: the list still grows to fill, and when the
   panel cannot spare even that, the picker above scrolls to it. */
.sm-workspace-panel > .sm-song-picker .sm-song-picker-list,
.sm-perf-lyrics > .sm-song-picker .sm-song-picker-list {
  max-height: none;
  min-height: 6rem;
}

/* A panel holding the picker is not "whatever space is left" — it is a task
   with a search box, results and a footer. Claim the height that needs, and
   let the column scroll if the window cannot spare it. Only applies while the
   picker is open, so the lyrics panel is free to be short the rest of the
   time. This must be a floor in CSS rather than a bigger flex-basis: the
   panel's height arrives as an inline style (a resize the singer chose, or a
   plain flex: 1), and min-height is the one thing that outranks inline. */
.sm-workspace-panel:has(> .sm-song-picker),
.sm-perf-lyrics:has(> .sm-song-picker) {
  min-height: 22rem;
}

/* Loop metrics bar (appears above transport when loop is active) */
.sm-loop-metrics {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.4rem 1.25rem;
  background: rgba(88, 166, 255, 0.06);
  border-top: 1px solid var(--border, #30363d);
  font-size: 0.72rem;
  color: var(--text-secondary, #8b949e);
  flex-shrink: 0;
}

.sm-loop-metrics span {
  white-space: nowrap;
}

.sm-loop-metrics strong {
  color: var(--accent, #58a6ff);
}

/* The lyrics version menu's entrance (.sm-lyrics-version-menu). It began as
   the waveform loop menu's, which is LoopPointMenu now. */
@keyframes sm-loop-menu-in {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}

/* Score modal overlay */
.sm-mic-score-overlay {
  position: absolute;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(8, 11, 16, 0.72);
  backdrop-filter: blur(6px);
  animation: sm-score-overlay-in 0.25s ease-out;
}
/* Over the Zen stage (StemMixerScoreModal's overStage): portalled to <body>
   beside the stage, so it covers the viewport above it. The card stays clear
   of a phone's status bar, its notch and its home indicator. */
.sm-mic-score-overlay--over-stage {
  position: fixed;
  z-index: var(--z-modal, 1000);
  padding: var(--safe-top, 0px) var(--safe-right, 0px) var(--safe-bottom, 0px)
    var(--safe-left, 0px);
}
/* In the app's Karaoke room (underSheets): above the shell's bar and tab bar
   (--z-rail), below its sheets (--z-sheet). */
.sm-mic-score-overlay--under-sheets {
  z-index: var(--z-focus, 500);
}
@keyframes sm-score-overlay-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
.sm-mic-score-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(560px, 94%);
  max-height: calc(100% - 2rem);
  overflow: auto;
  padding: 2.25rem 2rem 2rem;
  border-radius: 20px;
  background: linear-gradient(
    160deg,
    rgba(28, 34, 46, 0.98),
    rgba(15, 19, 27, 0.98)
  );
  border: 1px solid var(--border, #30363d);
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.55);
  text-align: center;
  animation: sm-score-in 0.3s ease-out;
}
@keyframes sm-score-in {
  from { opacity: 0; transform: translateY(-0.75rem) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.sm-mic-score-close {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  background: none;
  border: none;
  border-radius: 0.4rem;
  color: var(--fg-tertiary, #8b949e);
  cursor: pointer;
}
.sm-mic-score-close:hover {
  color: var(--fg-primary, #e6edf3);
  background: rgba(255, 255, 255, 0.06);
}
.sm-mic-grade {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 6.5rem;
  height: 6.5rem;
  border-radius: 50%;
  font-size: 3.4rem;
  font-weight: 800;
  line-height: 1;
  flex-shrink: 0;
}
.sm-mic-grade--s {
  background: linear-gradient(135deg, #ffd166, #f4a52e);
  color: #1a1510;
  box-shadow: 0 0 42px rgba(255, 209, 102, 0.45);
}
.sm-mic-grade--a {
  background: linear-gradient(135deg, #6ee7b7, #34d399);
  color: #05261b;
  box-shadow: 0 0 42px rgba(110, 231, 183, 0.4);
}
.sm-mic-grade--b {
  background: linear-gradient(135deg, #60a5fa, #3b82f6);
  color: #0d1117;
  box-shadow: 0 0 42px rgba(96, 165, 250, 0.4);
}
.sm-mic-grade--c {
  background: linear-gradient(135deg, #fbbf24, #d97706);
  color: #1a1510;
  box-shadow: 0 0 42px rgba(251, 191, 36, 0.35);
}
.sm-mic-grade--d {
  background: linear-gradient(135deg, #f87171, #ef4444);
  color: #0d1117;
  box-shadow: 0 0 42px rgba(248, 113, 113, 0.35);
}
/* No grade: what would have helped, in the letter's place */
.sm-mic-grade--none {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border, #30363d);
  color: var(--fg-secondary, #a8b3bf);
}
.sm-mic-grade--none svg {
  width: 2.75rem;
  height: 2.75rem;
}
.sm-mic-score-why {
  max-width: 22rem;
  margin: 0.6rem 0 1.6rem;
  color: var(--fg-primary, #e6edf3);
  font-size: 1rem;
  line-height: 1.5;
  text-wrap: balance;
}
.sm-mic-score-verdict {
  margin-top: 0.9rem;
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--fg-secondary, #a8b3bf);
  text-transform: uppercase;
}
.sm-mic-score-accuracy {
  margin-top: 0.35rem;
  font-size: 3.6rem;
  font-weight: 800;
  line-height: 1.05;
  color: var(--fg-primary, #e6edf3);
  font-variant-numeric: tabular-nums;
}
.sm-mic-score-accuracy-unit {
  font-size: 1.9rem;
  font-weight: 700;
  color: var(--fg-secondary, #a8b3bf);
  margin-left: 0.15rem;
}
.sm-mic-score-accuracy-label {
  font-size: 0.9rem;
  color: var(--fg-tertiary, #8b949e);
  margin-bottom: 1.4rem;
}
.sm-mic-score-pills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
  margin-bottom: 1.6rem;
}
.sm-mic-score-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border, #30363d);
  font-size: 0.9rem;
  color: var(--fg-secondary, #a8b3bf);
  white-space: nowrap;
}
.sm-mic-score-pill svg {
  color: var(--accent, #58a6ff);
  flex-shrink: 0;
}
.sm-mic-score-pill strong {
  color: var(--fg-primary, #e6edf3);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.sm-mic-score-take {
  width: 100%;
  margin: -0.35rem 0 1.25rem;
  padding: 0.9rem 1rem;
  border: 1px solid rgba(110, 231, 220, 0.22);
  border-radius: 0.8rem;
  background: linear-gradient(135deg, rgba(21, 88, 94, 0.18), rgba(68, 46, 112, 0.16));
  text-align: left;
}
.sm-mic-score-take-kicker {
  margin-bottom: 0.25rem;
  color: #7ee7dd;
  font-size: 0.68rem;
  font-weight: 750;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.sm-mic-score-take p {
  margin: 0;
  color: var(--fg-secondary, #a8b3bf);
  font-size: 0.82rem;
  line-height: 1.45;
}
.sm-mic-score-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7rem;
}
.sm-mic-score-keep-btn,
.sm-mic-score-ok-btn {
  min-height: 2.75rem;
  padding: 0.7rem 1.4rem;
  border-radius: 999px;
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.15s, border-color 0.15s;
}
.sm-mic-score-keep-btn {
  min-width: 13.75rem;
  background: linear-gradient(135deg, var(--accent, #58a6ff), var(--purple, #bc8cff));
  color: var(--on-accent, #0d1117);
  border: none;
}
.sm-mic-score-ok-btn {
  background: transparent;
  color: var(--fg-secondary, #a8b3bf);
  border: 1px solid var(--border, #30363d);
}
.sm-mic-score-keep-btn:hover:not(:disabled),
.sm-mic-score-ok-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}
.sm-mic-score-ok-btn:hover {
  border-color: var(--fg-tertiary, #8b949e);
}
.sm-mic-score-keep-btn:disabled {
  cursor: default;
  opacity: 0.55;
}

/* Fixed 2-Column Layout */
.sm-fixed-layout {
  display: flex;
  flex: 1;
  overflow: auto;
  min-height: 0;
}

.sm-fixed-main {
  display: flex;
  flex: 1;
  gap: 0.5rem;
  padding: 0.5rem;
  overflow: hidden;
  min-height: 0;
}

.sm-fixed-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-height: 0;
  overflow: auto;
}

/* Right Sidebar */
/* Performance ("karaoke stage") layout — big centred lyrics + mixer */
.sm-perf-layout {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  gap: 0.5rem;
  padding: 0.5rem;
}
.sm-perf-waveform {
  height: 84px;
  flex-shrink: 0;
}
.sm-perf-waveform .sm-canvas {
  width: 100%;
  height: 100%;
}
.sm-perf-main {
  display: flex;
  flex: 1;
  min-height: 0;
  gap: 0.5rem;
}
.sm-perf-lyrics {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.sm-perf-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.sm-perf-title {
  font-weight: 600;
}
/* Lyric alignment (.sm-lyrics-align-select) is styled by the component
   itself now — LyricsAlignSelect.css, imported from LyricsAlignSelect.tsx.
   It lived here while the mixer was its only host, which meant the chip
   rendered unstyled anywhere the mixer was not mounted; a jam room's lyric
   column is such a place. Same class name, so every mixer layout is
   unchanged. */

.sm-sidebar {
  width: 240px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.5rem 0.5rem 0.5rem 0;
  overflow-y: auto;
  transition: width 0.25s ease, opacity 0.2s ease, padding 0.25s ease;
}

.sm-sidebar-hidden {
  width: 0 !important;
  min-width: 0 !important;
  padding: 0 !important;
  overflow: hidden !important;
  opacity: 0;
}

/* ── Lyrics finder: LRCLIB search picker (glass) ──────────────────
   Shared by the studio panel and the zen stage. Accent tracks the ambient
   theme (blue in the studio); the zen stage sets --lyf-accent to its purple.
   Surfaces derive from the foreground so it reads on any dark stage. */
.sm-song-picker {
  --lyf-acc: var(--lyf-accent, var(--accent, #8b5cf6));
  --lyf-acc-rgb: var(--lyf-accent-rgb, 139, 92, 246);
  --lyf-surface: color-mix(in srgb, var(--fg-primary, #e6edf3) 6%, transparent);
  --lyf-surface-2: color-mix(in srgb, var(--fg-primary, #e6edf3) 11%, transparent);
  --lyf-border: color-mix(in srgb, var(--fg-primary, #e6edf3) 14%, transparent);
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 1rem;
  min-height: 0;
}

.sm-song-picker--inline {
  padding: 0;
  gap: 0.6rem;
}

.sm-song-picker-header {
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--fg-primary, #e6edf3);
  flex-shrink: 0;
}

.sm-song-picker-search {
  display: flex;
  gap: 0.5rem;
  align-items: stretch;
  flex-shrink: 0;
}

.sm-song-picker-input {
  flex: 1;
  min-width: 0;
  height: 44px;
  padding: 0 0.9rem;
  /* 16 px: iOS zooms the page into any field set smaller on focus. */
  font-size: 1rem;
  font-family: inherit;
  color: var(--fg-primary, #e6edf3);
  background: var(--lyf-surface);
  border: 1px solid var(--lyf-border);
  border-radius: 12px;
  outline: none;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease;
}

.sm-song-picker-input::placeholder {
  color: var(--fg-tertiary, #6e7681);
}

.sm-song-picker-input:focus {
  background: var(--lyf-surface-2);
  border-color: rgba(var(--lyf-acc-rgb), 0.7);
  box-shadow: 0 0 0 3px rgba(var(--lyf-acc-rgb), 0.2);
}

.sm-song-picker-search-btn {
  flex: none;
  height: 44px;
  padding: 0 1.05rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.9rem;
  font-weight: 600;
  font-family: inherit;
  color: var(--on-accent, #0d1117);
  background: var(--lyf-acc);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition:
    filter 0.16s ease,
    transform 0.06s ease;
}

.sm-song-picker-search-btn:hover {
  filter: brightness(1.08);
}

.sm-song-picker-search-btn:active {
  transform: scale(0.97);
}

.sm-song-picker-search-btn svg {
  width: 0.95rem;
  height: 0.95rem;
}

.sm-song-picker-paste-btn {
  flex: none;
  height: 44px;
  padding: 0 0.9rem;
  font-size: 0.9rem;
  font-weight: 500;
  font-family: inherit;
  color: var(--fg-secondary, #8b949e);
  background: var(--lyf-surface);
  border: 1px solid var(--lyf-border);
  border-radius: 12px;
  cursor: pointer;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.sm-song-picker-paste-btn:hover {
  color: var(--fg-primary, #e6edf3);
  background: var(--lyf-surface-2);
}

.sm-song-picker-count {
  font-size: 0.72rem;
  letter-spacing: 0.02em;
  color: var(--fg-tertiary, #6e7681);
  padding: 0 0.15rem;
  flex-shrink: 0;
}

.sm-song-picker-list {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  max-height: 320px;
  overflow-y: auto;
  border: 1px solid var(--lyf-border);
  border-radius: 14px;
  background: var(--lyf-surface);
  -webkit-backdrop-filter: var(--glass-blur, blur(18px) saturate(1.35));
  backdrop-filter: var(--glass-blur, blur(18px) saturate(1.35));
}

.sm-song-picker-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 48px;
  padding: 0.5rem 0.85rem;
  border: none;
  border-bottom: 1px solid color-mix(in srgb, var(--fg-primary, #e6edf3) 7%, transparent);
  background: transparent;
  color: var(--fg-primary, #e6edf3);
  font-size: 0.9rem;
  font-family: inherit;
  cursor: pointer;
  text-align: left;
  transition: background 0.14s ease;
}

/* With a second line: the name on the first, cut short where it has to be. */
.sm-song-picker-row--told {
  display: grid;
  grid-template-columns: fit-content(50%) auto minmax(0, 1fr);
  row-gap: 0.1rem;
}

.sm-song-picker-told {
  grid-column: 1 / -1;
  color: var(--fg-secondary, #8b949e);
  font-size: 0.78rem;
}

.sm-song-picker-row:last-child {
  border-bottom: none;
}

.sm-song-picker-row:hover {
  background: rgba(var(--lyf-acc-rgb), 0.12);
}

.sm-song-picker-artist {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sm-song-picker-sep {
  color: var(--fg-tertiary, #6e7681);
  flex-shrink: 0;
}

.sm-song-picker-title {
  color: var(--fg-secondary, #8b949e);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sm-song-picker-badge {
  margin-left: auto;
  flex-shrink: 0;
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
  color: var(--lyf-acc);
  background: rgba(var(--lyf-acc-rgb), 0.16);
  border: 1px solid rgba(var(--lyf-acc-rgb), 0.3);
}

.sm-song-picker-no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1.5rem 1rem;
  text-align: center;
  border: 1px dashed var(--lyf-border);
  border-radius: 14px;
  background: var(--lyf-surface);
}

.sm-song-picker-no-results-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--fg-primary, #e6edf3);
}

.sm-song-picker-no-results-hint {
  font-size: 0.78rem;
  color: var(--fg-tertiary, #6e7681);
  max-width: 22rem;
}

.sm-song-picker-lrclib-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.15rem;
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--lyf-acc);
  text-decoration: none;
  padding: 0.45rem 0.9rem;
  border-radius: 12px;
  background: rgba(var(--lyf-acc-rgb), 0.1);
  border: 1px solid rgba(var(--lyf-acc-rgb), 0.28);
  transition:
    background 0.16s ease,
    border-color 0.16s ease;
}

.sm-song-picker-lrclib-link:hover {
  background: rgba(var(--lyf-acc-rgb), 0.16);
  border-color: rgba(var(--lyf-acc-rgb), 0.45);
}

.sm-song-picker-lrclib-link svg {
  width: 0.9rem;
  height: 0.9rem;
  flex-shrink: 0;
}

.sm-song-picker-footer-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.15rem;
  flex-shrink: 0;
}

.sm-song-picker-footer-btn {
  height: 40px;
  padding: 0 1rem;
  font-size: 0.85rem;
  font-weight: 500;
  font-family: inherit;
  color: var(--fg-secondary, #8b949e);
  background: var(--lyf-surface);
  border: 1px solid var(--lyf-border);
  border-radius: 12px;
  cursor: pointer;
  transition:
    color 0.16s ease,
    background 0.16s ease;
}

.sm-song-picker-footer-btn:hover {
  color: var(--fg-primary, #e6edf3);
  background: var(--lyf-surface-2);
}

.sm-song-picker-footer-btn--primary {
  color: var(--on-accent, #0d1117);
  background: var(--lyf-acc);
  border-color: transparent;
}

.sm-song-picker-footer-btn--primary:hover {
  filter: brightness(1.08);
  background: var(--lyf-acc);
}

@media (prefers-reduced-motion: reduce) {
  .sm-song-picker-input,
  .sm-song-picker-search-btn,
  .sm-song-picker-paste-btn,
  .sm-song-picker-row,
  .sm-song-picker-lrclib-link,
  .sm-song-picker-footer-btn {
    transition: none;
  }
}
`
