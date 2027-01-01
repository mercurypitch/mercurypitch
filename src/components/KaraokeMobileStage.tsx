// ============================================================
// KaraokeMobileStage — zen full-screen karaoke for phones
// ============================================================
//
// The Apple-Music-style presentation of the stem mixer: auto-scrolling
// synced lyrics fill the screen, a bottom bar carries the basic transport,
// and a vertical "sing" pill (tap = vocals on/off, drag = vocal level)
// floats above it. Rendered by StemMixer INSTEAD of its desktop tree when
// the karaoke page is viewed on a mobile screen — it reuses the mixer's
// audio + lyrics controllers, so playlists, hydration and demo tracking
// keep working unchanged. No mic/scoring in v1 (the pitch overlay comes
// later); playlists simply advance song to song.
//
// Built on the mobile kit (docs/plans/mobile-native/mobile-kit.md):
// StageShell owns the viewport mechanics + scroll lock, Sheet/PillControl/
// Scrubber carry the touch behavior, and this file keeps only the karaoke
// skin (purple stage tokens in the module CSS) and the lyrics logic.

import type { Component, JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show, } from 'solid-js'
import { Plus } from '@/components/icons'
import { KaraokePlaylistOverlay } from '@/components/KaraokePlaylistOverlay'
import { KaraokePlaylistSummary } from '@/components/KaraokePlaylistSummary'
import type { KeyShiftBinding } from '@/components/key-shift/KeyShiftControl'
import { LyricsSongPicker } from '@/components/LyricsSongPicker'
import type { LyricsUploadResult } from '@/components/LyricsUploader'
import { LyricsUploader, LyricsUploaderStyles, } from '@/components/LyricsUploader'
import { ChangeLyricsSheet } from '@/components/mobile/ChangeLyricsSheet'
import type { OverTheWords } from '@/components/mobile/cut-lines'
import { createFrameTask, markCutLines, scrollClearOfEdge, } from '@/components/mobile/cut-lines'
import { GuideVocalMic } from '@/components/mobile/GuideVocalMic'
import { ChevronLeftIcon, EllipsisIcon, MicIcon, MusicLevelIcon, NextIcon, PauseIcon, PlayGlyphIcon, PlayIcon, PrevIcon, SongListIcon, TvIcon, } from '@/components/mobile/icons'
import { KaraokeKey } from '@/components/mobile/KaraokeKey'
import type { KaraokeMoreBinding, KaraokeMoreLyrics, } from '@/components/mobile/KaraokeMoreSheet'
import { KaraokeMoreSheet } from '@/components/mobile/KaraokeMoreSheet'
import { LyricsTrialBar } from '@/components/mobile/LyricsTrialBar'
import { PillControl } from '@/components/mobile/PillControl'
import { Scrubber } from '@/components/mobile/Scrubber'
import { Sheet } from '@/components/mobile/Sheet'
import { StageShell } from '@/components/mobile/StageShell'
import { leaveLyricsOnTv } from '@/components/mobile/tv-lyrics-keys'
import { TvSheetClose } from '@/components/mobile/TvSheetClose'
import { RestCountdownDots } from '@/components/RestCountdownDots'
import type { StageSongs } from '@/components/tonight/sing-now'
import { singSongNow } from '@/components/tonight/sing-now'
import { TONIGHT_COPY } from '@/components/tonight/tonight.messages'
import { askToEndList, leaving, openTonight, standOnStage, tonightOpen, } from '@/components/tonight/tonight-stage'
import { PremiumBackgroundPicker } from '@/features/backgrounds/PremiumBackgroundPicker'
import { DEMO_SESSION_ID } from '@/features/karaoke-night/demo-song'
import type { WordSweepPoint } from '@/features/stem-mixer/types'
import type { StemLoadPhase } from '@/features/stem-mixer/useStemMixerAudioController'
import type { ZenLyricsSize } from '@/features/stem-mixer/zen-navigation'
import { orderedLibrarySessions, resolveBackIntent, stepLyricsSize, vocalDragUnmutes, ZEN_LYRICS_SCALE, ZEN_LYRICS_SIZE_LABELS, ZEN_LYRICS_SIZES, } from '@/features/stem-mixer/zen-navigation'
import { buildWordNoteIndex, hasWordNotes, noteForWord, } from '@/features/stem-mixer/zen-note-glyphs'
import type { RibbonNote } from '@/features/stem-mixer/zen-pitch-ribbon'
import { useBackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import { getRestDotCount, leadInProgress } from '@/lib/canonical-lrc'
import { deviceNoun } from '@/lib/device-noun'
import { isTvDevice } from '@/lib/device-tier'
import { formatBytes } from '@/lib/fetch-progress'
import { PAGE_COLUMN_SPACE, PAGE_DOCK_SPACE, publishFootSpace, } from '@/lib/foot-space'
import { formatHundredths, percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { formatKeyShift } from '@/lib/key-shift/key-shift'
import type { LyricsChange } from '@/lib/lyrics-change'
import type { LyricsSearchMatch } from '@/lib/lyrics-service'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { DetectedPitch } from '@/lib/pitch-detector'
import type { AlignedWord } from '@/lib/pitch-word-alignment'
import { shownSongName } from '@/lib/saved-names'
import type { Press } from '@/lib/second-press'
import { byHand, isSecondPress } from '@/lib/second-press'
import type { ClosestSong } from '@/lib/song-name/find-song'
import { createStageControlsHider } from '@/lib/stage-controls-hider'
import { createPersistedSignal } from '@/lib/storage'
import { createReactiveMatch, isNarrow, isShortTouchLandscape, } from '@/lib/use-viewport'
import { currentIndex, getPlaylistsReactive, isPlaylistActive, nextSong, perSongScores, phase, queue, startPlaylist, } from '@/stores/karaoke-playlist-store'
import { holdNativeControls, nativeControlsHidden, } from '@/stores/native-shell-store'
import { notifications, toastsBesideStage } from '@/stores/notifications-store'
import { hideControlsWhileSinging, setHideControlsWhileSinging, } from '@/stores/settings-store'
import { getAllUvrSessionsReactive } from '@/stores/uvr-store'
import { KARAOKE_STAGE } from './karaoke-stage.messages'
import styles from './KaraokeMobileStage.module.css'
import { ZenPitchRibbon } from './ZenPitchRibbon'

// The uploader's CSS is a plain string injected once. The standalone host
// injects it too (same key → deduped); this covers the in-app karaoke tab,
// where the zen stage renders without that host.
if (
  typeof document !== 'undefined' &&
  document.head.querySelector('style[data-kn="lyrics-uploader"]') === null
) {
  const el = document.createElement('style')
  el.setAttribute('data-kn', 'lyrics-uploader')
  el.textContent = LyricsUploaderStyles
  document.head.appendChild(el)
}

interface ParsedLine {
  time: number
  endTime: number
  words: string[]
  key: string
  wordTimes?: number[]
  wordEndTimes?: number[]
  wordSweeps?: Record<number, WordSweepPoint[]>
  /** Start of this line's run-in cue, when the gap before it earns one. */
  leadInFrom?: number
}

/**
 * The stage hosted by the native Karaoke room (REQ-NRM-023), declared rather
 * than forked. The room's shell owns the Back, the room's name and picture
 * and the gear (REQ-NRM-032); the room's sheets own the toggles and the
 * library. So, hosted, the stage draws inside the room's box instead of as a
 * portal over the viewport (REQ-NRM-004), and its header is one line: the
 * song, its credit, and the way into the library. Absent everywhere else —
 * the web's phone stage and Karaoke Night are exactly what they were.
 */
export interface KaraokeStageHosting {
  /** Under the title: the artist, and the credit a licence asks for. */
  byline: () => string | null
  /** The song line's tap: the room's library. */
  onOpenLibrary: () => void
  /** A party on a TV, beside the song: its word, its whole name and the way
   *  in. Null where there is none, or while one runs. */
  party?: () => { short: string; label: string; open: () => void } | null
  /** Set in the room's Options, not by a header button. */
  lyricsSize: () => ZenLyricsSize
  /** Notes over the lyrics, set in the room's Options. */
  noteGlyphs: () => boolean
  /** A short count beside the title while songs are on their way. */
  badge?: () => string | null
  /**
   * The song the room opened with. Its stage stays out of sight until the
   * song is ready, so the room arrives without a loading card cutting in over
   * its picture. A song changed in the room shows at once: it replaces a
   * stage the singer was already using.
   */
  arriving?: boolean
}

export interface KaraokeMobileStageProps {
  /** The song's name as shown, its audio file extension already gone. */
  songTitle: string
  /** Its id in the library, for a list made around it (`onPickSession`). */
  sessionId?: string
  onBack?: () => void
  /** A wide screen's way from the lyrics to the whole mixer. */
  onMixer?: () => void
  /** Hosted by the native Karaoke room; see `KaraokeStageHosting`. */
  hosted?: KaraokeStageHosting

  // Audio (stem-mixer audio controller)
  playing: () => boolean
  loading: () => boolean
  loadError: () => string
  elapsed: () => number
  /** Output-device-aligned position used only for lyric highlighting. */
  lyricsElapsed?: () => number
  duration: () => number
  onPlay: () => void
  onPause: () => void
  /** Seek the current song to its start (the back control's first press). */
  onSeekToStart: () => void
  seekTo: (t: number) => void

  // Song navigation — spans the active playlist/group or the whole library.
  /** A previous item exists to step back to (drives the back-then-prev gesture). */
  hasPrevItem: () => boolean
  /** A next item exists (enables the next button). */
  hasNextItem: () => boolean
  /** Go to the previous item (playlist prev, or previous library song). */
  onPrevItem: () => void
  /** Go to the next item (playlist advance, or next library song). */
  onNextItem: () => void
  /** Autoplay: when on, the next item plays automatically at end-of-song. */
  autoplayEnabled: () => boolean
  onToggleAutoplay: () => void

  // Vocal pill
  vocal: () => { muted: boolean; volume: number }
  onToggleVocal: () => void
  onVocalVolume: (v: number) => void

  // Lyrics (stem-mixer lyrics controller)
  parsedLyrics: () => Map<number, ParsedLine>
  currentLineIdx: () => number
  /**
   * Goes up by one when the song was moved from outside the stage the way a
   * tapped line moves it (the room's seek, for the system's progress bar):
   * the stage lets go of a manual scroll and puts the current line back in
   * the middle. Absent, nothing outside the stage does that.
   */
  refollowLyrics?: () => number
  lyricsLoading: () => boolean
  computeActiveWord: (
    words: string[],
    startTime: number,
    endTime: number,
    wordTimes: number[] | undefined,
    elapsedTime: number,
    wordEndTimes?: number[],
    wordSweeps?: Record<number, WordSweepPoint[]>,
  ) => { activeUpTo: number; charProgress: number; fraction: number }
  onLineClick: (idx: number) => void

  // Playlist chrome (only the current playlist song drives the overlay)
  playlistOverlayActive: () => boolean
  onPlaylistStart: () => void
  onPlaylistSkip: () => void

  /** Stage another library song from the in-stage song sheet. */
  onPickSession?: (sessionId: string) => void
  /** The plus is about to list the library: a page with songs of its own puts
      them in it now. */
  onAddingSongs?: () => void
  /** Hide the embedded picker when the page shell owns stage settings. */
  showStageSettings?: boolean

  // Sing-this-note glyphs (chord-chart labels over the words). More offers the
  // notes switch for a song that has its notes and, while the host gives
  // `onEnsureNotes` (only when a tap can start the pitch analysis, which
  // `notesAnalyzing` reports), for one that has none yet.
  alignedWords?: () => AlignedWord[]
  onEnsureNotes?: () => void
  notesAnalyzing?: () => boolean
  notesProgress?: () => number

  // Live pitch coach: mic on/off plus the ribbon of target notes the
  // singer's pitch rides. All optional — hosts without a mic engine
  // simply don't get the button.
  micActive?: () => boolean
  onToggleMic?: () => void

  /** How loud the backing runs, and how to change it.
   *
   *  This sits beside the mic on purpose. Opening a mic on iOS switches the
   *  page to `playAndRecord` and the whole output drops — a platform
   *  behaviour the app cannot turn off — so the control that gets the level
   *  back belongs at the moment and the place the level goes. All three are
   *  optional together; a host without them simply has no button. */
  musicLevel?: () => number
  onMusicLevel?: (value: number) => void
  musicLevelRange?: {
    min: number
    max: number
    step: number
    defaultValue: number
  }
  micPitch?: () => DetectedPitch | null
  ribbonNotes?: () => RibbonNote[]

  /** The singer's key. The bar has no room for a stepper — the mic and the
      music level fill the left slot — so the right slot carries one button
      that opens a sheet with the stepper and "Find my key". An upright phone
      has the plus there, and the key in More. With neither, the right slot
      stays empty spacing. */
  keyControl?: KeyShiftBinding

  /** A place on the progress bar the page gives a name: Karaoke Night's score
      after the first verse. */
  scrubberMark?: () => { at: number; label: string } | null

  /** Speed and the A/B loop, in the header's More (owner decision 1,
      2 October 2026) with the lyrics' text size and notes and autoplay,
      grouped as the room's options are. Absent, More holds the rest; a
      hosted room has its own options and no More. */
  more?: KaraokeMoreBinding

  /** The studio's word times, a switch among More's lyrics options. */
  wordTimes?: KaraokeMoreLyrics['wordTimes']

  /** Attach user-supplied lyrics when none were found (paste or file).
      Reuses the studio's lyrics controller, so they parse, sync, persist,
      and show in the studio too. When omitted, the no-lyrics state is a
      plain message (e.g. read-only contexts). */
  onUploadLyrics?: (result: LyricsUploadResult) => void
  lyricsSuggestion?: () => string
  lrclibSearchUrl?: () => string

  /** LRCLIB search wiring. When present, the no-lyrics state shows the same
      inline search + match list the studio uses (always visible, even with no
      matches), with the manual uploader beneath it. Omit for a plain prompt. */
  songMatches?: () => LyricsSearchMatch[]
  songClosest?: () => ClosestSong | null
  songPickerQuery?: () => string
  onSongPickerQuery?: (v: string) => void
  onSongPickerRefine?: () => void
  onSongPick?: (match: LyricsSearchMatch) => void
  /** Other lyrics for the song, tried on the stage: a row in More, with the
      search wiring above. Hosted there is no More, and no such row. */
  lyricsChange?: LyricsChange

  /** Stem download progress, mirrored from the mixer's audio controller.
      Optional: a host that cannot measure the load still gets the overlay,
      just without the numbers. */
  loadProgress?: () => number
  loadPhase?: () => StemLoadPhase
  loadedBytes?: () => number
  totalBytes?: () => number | null
  /** Start the download over. A phone that locked its screen mid-load comes
      back to a dead session and a message about it; without this the only
      way on is the browser's own reload. Omit where a retry is meaningless
      (stems that were never remote in the first place). */
  onRetryLoad?: () => void
  /** The switches that could let a refused song play: a test build's
      Developer screen, at Karaoke audio. Given only for a song refused
      because it cannot stream, and only where there is such a screen. */
  onOpenAudioSettings?: () => void
  /** The host has something of its own over the stage (the voice picker, the
      score card): the controls stay meanwhile. */
  controlsHeld?: () => boolean
}

const DEFAULT_VOCAL_VOLUME = 0.8

/** A window the stage fills as it fills a television: a computer's, or a
    tablet's lying down. Any lower is a phone on its side. */
const WIDE_STAGE_QUERY =
  '(min-width: 1024px) and (min-height: 480px) and (orientation: landscape)'

/** The app's stage keeps its two columns on a phone's side
    (KaraokeMobileStage.module.css asks the same). */
const HOSTED_COLUMNS_QUERY = '(orientation: landscape) and (max-height: 500px)'

/** How far down that stage's head reaches, as `.wide` lays it out: the
    notices in the same corner stand under it (Notifications.module.css). */
const WIDE_HEAD_SPACE =
  'max(calc(min(100vw / 1920, 100vh / 1080) * 54 + 44px), calc(min(100vw / 1920, 100vh / 1080) * 134))'

/**
 * How long an arriving stage waits out of sight for its song before it shows
 * the load anyway. Most songs are ready well inside it, so the singer never sees a
 * loading card; one that is still downloading after it shows its progress.
 */
export const HOSTED_REVEAL_GRACE_MS = 600

function formatTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) sec = 0
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export const KaraokeMobileStage: Component<KaraokeMobileStageProps> = (
  props,
) => {
  const background = useBackgroundSurfaceController('karaoke')
  // Fixed for the stage's lifetime: a room hosts it from mount to unmount.
  // eslint-disable-next-line solid/reactivity
  const hosting = props.hosted
  /** The stage's own way out. Hosted, the room header's Back is the only one. */
  const backHandler = (): (() => void) | undefined =>
    hosting === undefined ? props.onBack : undefined

  /**
   * Two microphones on one screen, and visitors took the singer's for their
   * own. On the web each wears a word that says whose it is, and its name to a
   * screen reader starts with that word, so a voice command can ask for what
   * the screen shows. In the app the room's Options name them.
   */
  const nameWithOwner = (owner: string, name: string): string =>
    hosting === undefined ? `${owner}: ${name}` : name

  /**
   * Whether the stage is in view. The room draws its picture and the dimming
   * over it from its first frame; the song it arrives with mounts this stage
   * once it is cued, and showing it straight away put the loading card, and
   * the lyric sheet's first empty frame, over that picture for a tenth of a
   * second on the way in. An arriving stage shows once the song is ready,
   * after the grace on a slow download, or at once with an error. Once shown
   * it stays: a retry keeps its own loading card in view.
   */
  const [revealed, setRevealed] = createSignal(hosting?.arriving !== true)
  if (hosting?.arriving === true) {
    const grace = setTimeout(() => setRevealed(true), HOSTED_REVEAL_GRACE_MS)
    onCleanup(() => clearTimeout(grace))
    createEffect(() => {
      if (!props.loading() || props.loadError() !== '') setRevealed(true)
    })
  }

  /**
   * The clock for anything the singer follows by ear.
   *
   * `elapsed` is where the transport is. `lyricsElapsed` is where the sound
   * has actually reached the speakers, which over Bluetooth is a fifth of a
   * second behind it. The word sweep already ran on that one; the pitch
   * ribbon, the run-in and the rest countdown did not, so on the one surface
   * where all four sit together the notes arrived ahead of the sound they
   * were drawn for.
   *
   * The scrubber and the time readout keep `elapsed` deliberately: they
   * report the transport's position, not the performance's.
   */
  const earElapsed = (): number => props.lyricsElapsed?.() ?? props.elapsed()

  // ── Load progress ─────────────────────────────────────────────
  //
  // Mirrors the mixer's contract rather than inventing a second one: only the
  // download has a measurable share, so connecting and decoding run the
  // indeterminate stripe instead of parking a number that isn't moving. A host
  // that passes no progress at all lands on the same indeterminate path.
  const loadPct = (): number => props.loadProgress?.() ?? 0
  const loadPhase = (): StemLoadPhase => props.loadPhase?.() ?? 'connecting'
  const determinate = (): boolean =>
    loadPhase() === 'downloading' && (props.totalBytes?.() ?? null) !== null

  const loadHeadline = (): string => {
    if (loadPhase() === 'decoding') return KARAOKE_STAGE.almostReady
    return KARAOKE_STAGE.curtain
  }

  const loadDetail = (): string => {
    if (loadPhase() === 'connecting') return KARAOKE_STAGE.reaching
    if (loadPhase() === 'decoding') return KARAOKE_STAGE.decoding
    const total = props.totalBytes?.() ?? null
    const bytes = props.loadedBytes?.() ?? 0
    const loaded = formatBytes(bytes)
    if (total !== null)
      return KARAOKE_STAGE.downloaded({ loaded, total: formatBytes(total) })
    // No Content-Length: a climbing byte count still says "working".
    return bytes > 0 ? loaded : KARAOKE_STAGE.downloading
  }

  // ── Lyrics ────────────────────────────────────────────────────
  const lines = createMemo(() =>
    [...props.parsedLyrics().entries()].sort((a, b) => a[0] - b[0]),
  )

  /**
   * The loading and the error card are see-through and stand where the lyrics
   * are, so the lyrics wait until the song is there. Some of it can be there
   * under an error (MIDI picked with the vocal or the music, on a phone that
   * streams): that plays, and whoever sings it needs the words.
   */
  const lyricsWait = (): boolean =>
    props.loading() || (props.loadError() !== '' && props.duration() === 0)

  let scrollerRef: HTMLDivElement | undefined
  let playRef: HTMLButtonElement | undefined
  /** The last press of Play. In the phone app the tab bar leaves with it and
   *  this row drops into its place, the time bar to where the button was: a
   *  second quick press there would jump into the middle of the song. */
  let playPress: Press | undefined
  const lineEls = new Map<number, HTMLParagraphElement>()
  onCleanup(() => lineEls.clear())

  // Manual scrolling pauses auto-follow, then it re-locks after a beat.
  const [userScrolled, setUserScrolled] = createSignal(false)
  let scrollIdleTimer: ReturnType<typeof setTimeout> | undefined
  const noteUserScroll = (): void => {
    setUserScrolled(true)
    if (scrollIdleTimer) clearTimeout(scrollIdleTimer)
    scrollIdleTimer = setTimeout(() => setUserScrolled(false), 3500)
  }
  onCleanup(() => {
    if (scrollIdleTimer) clearTimeout(scrollIdleTimer)
  })

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // What lies over the words: no sung line stands half under it, and the one
  // being sung never does (cut-lines.ts).
  let headRef: HTMLDivElement | undefined
  let stripRef: HTMLDivElement | undefined
  const overTheWords = (): OverTheWords => ({
    scroller: scrollerRef,
    head: overlaid() ? headRef : undefined,
    headAway: controlsHidden(),
    strip: ribbonVisible() ? stripRef : undefined,
  })

  const centerLine = (idx: number, smooth: boolean): void => {
    const el = lineEls.get(idx)
    if (el === undefined) return
    const behavior = smooth && !prefersReducedMotion ? 'smooth' : 'auto'
    const top = scrollClearOfEdge(overTheWords(), el)
    if (top === null) el.scrollIntoView({ block: 'center', behavior })
    else scrollerRef?.scrollTo({ top, behavior })
  }

  const scrollLyricsToTop = (): void => {
    scrollerRef?.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  createEffect(
    on(
      () => props.currentLineIdx(),
      (idx, prev) => {
        if (userScrolled()) return
        // Before the first line (restart, scrub back into the intro) there is
        // no element to centre — glide the whole sheet back to the top.
        if (idx < 0) {
          scrollLyricsToTop()
          return
        }
        centerLine(idx, prev !== undefined)
      },
    ),
  )

  const markCut = (): void => {
    markCutLines(overTheWords(), lineEls, props.currentLineIdx())
  }
  const cutLines = createFrameTask(markCut)
  onCleanup(cutLines.stop)
  createEffect(
    on(
      () => [
        overlaid(),
        controlsHidden(),
        ribbonVisible(),
        props.currentLineIdx(),
        lines(),
        lyricsSize(),
      ],
      cutLines.ask,
    ),
  )
  // The strip comes in the middle of a line, with the microphone.
  createEffect(
    on(
      () => ribbonVisible(),
      () => {
        if (!userScrolled()) centerLine(props.currentLineIdx(), true)
      },
      { defer: true },
    ),
  )

  // A resize leaves the sheet where its old size put it. Back from Android's
  // picture-in-picture window, where it was a few centimetres tall, the line
  // being sung sat off screen until the next line started (owner, 3 Oct); a
  // phone turned on its side does the same. So when the sheet changes size it
  // puts the current line back in the middle at once: no glide, because the
  // jump is the fix, and not while the singer has scrolled away on purpose.
  // The first report is the sheet's starting size, which the effect above
  // has already handled.
  let sizeWatch: ResizeObserver | undefined
  onCleanup(() => sizeWatch?.disconnect())
  const followResize = (scroller: HTMLDivElement): void => {
    if (typeof ResizeObserver === 'undefined') return
    sizeWatch?.disconnect()
    let width = -1
    let height = -1
    sizeWatch = new ResizeObserver((records) => {
      const box = records[records.length - 1]?.contentRect
      if (box === undefined) return
      const first = width < 0
      const changed = box.width !== width || box.height !== height
      width = box.width
      height = box.height
      cutLines.ask()
      if (first || !changed || userScrolled()) return
      const idx = props.currentLineIdx()
      if (idx < 0) scroller.scrollTo({ top: 0, behavior: 'auto' })
      else centerLine(idx, false)
    })
    sizeWatch.observe(scroller)
  }

  // Back-to-beginning control (position-based, like a phone music player): a
  // first press seeks the current song to its start; a second press while
  // already near the start steps to the previous item. See resolveBackIntent.
  // The seek path also clears any manual-scroll override and glides the sheet
  // up immediately — the currentLineIdx effect alone can't cover a seek while
  // paused (no RAF tick to change the index).
  const handleBack = (): void => {
    if (resolveBackIntent(props.elapsed(), props.hasPrevItem()) === 'prev') {
      props.onPrevItem()
      return
    }
    props.onSeekToStart()
    if (scrollIdleTimer) clearTimeout(scrollIdleTimer)
    setUserScrolled(false)
    scrollLyricsToTop()
  }

  // Word-level progress for the current line only.
  const activeWord = createMemo(() => {
    const entry = props.parsedLyrics().get(props.currentLineIdx())
    if (!entry) return { activeUpTo: -1, charProgress: 0, fraction: 0 }
    return props.computeActiveWord(
      entry.words,
      entry.time,
      entry.endTime,
      entry.wordTimes,
      earElapsed(),
      entry.wordEndTimes,
      entry.wordSweeps,
    )
  })

  const seekToLine = (idx: number): void => {
    setUserScrolled(false)
    props.onLineClick(idx)
  }

  const dropSecondPress = (press: MouseEvent): void => {
    if (isSecondPress(press, playPress)) press.stopPropagation()
  }

  // ── Vocal pill (kit PillControl; toggle semantics stay here) ──
  const vocalsOff = (): boolean =>
    props.vocal().muted || props.vocal().volume === 0

  const pillTapToggle = (): void => {
    const v = props.vocal()
    if (v.muted || v.volume === 0) {
      // Bring the vocals back — restore a sane level if they were dragged out.
      if (v.volume < 0.05) props.onVocalVolume(DEFAULT_VOCAL_VOLUME)
      else props.onToggleVocal()
    } else {
      props.onToggleVocal()
    }
  }

  const pillLevel = (): number => (vocalsOff() ? 0 : props.vocal().volume)
  const pillTitle = (): string =>
    vocalsOff() ? KARAOKE_STAGE.vocalsBack : KARAOKE_STAGE.vocalsOut

  // Dragging the level up while muted brings the vocals back first — the
  // decision rule (and why) lives in zen-navigation with the other pure
  // transport decisions.
  const pillSetLevel = (v: number): void => {
    if (vocalDragUnmutes(props.vocal().muted, v)) props.onToggleVocal()
    props.onVocalVolume(v)
  }

  // ── Progress / transport ──────────────────────────────────────
  // Mirrors the Scrubber's preview so the time readouts track the finger.
  const [scrub, setScrub] = createSignal<number | null>(null)

  const displayTitle = (): string =>
    shownSongName(props.songTitle.trim()) || KARAOKE_STAGE.untitled

  // ── In-stage song sheet ───────────────────────────────────────
  const [sheetOpen, setSheetOpen] = createSignal(false)
  const [keySheetOpen, setKeySheetOpen] = createSignal(false)
  const [moreOpen, setMoreOpen] = createSignal(false)
  const [changeOpen, setChangeOpen] = createSignal(false)
  let moreRef: HTMLButtonElement | undefined
  const triedLyrics = () => props.lyricsChange?.tried() ?? null
  const keepTried = async (): Promise<void> => {
    await props.lyricsChange?.keep()
    // Kept, the bar went with the button in focus, and the header is back.
    if (moreRef?.isConnected === true) moreRef.focus({ preventScroll: true })
  }
  const [pickerOpen, setPickerOpen] = createSignal(false)
  let plusRef: HTMLButtonElement | undefined
  let songsRef: HTMLButtonElement | undefined

  const wideWindow = createReactiveMatch(WIDE_STAGE_QUERY)
  const wide = (): boolean =>
    hosting === undefined && (isTvDevice() || wideWindow())
  // An upright phone adds songs with the plus, at the thumb's end of the row.
  // It does the song list's work and has the key button's place, so there the
  // list's button goes and the key is in More. A tablet has room for both.
  const plusShown = (): boolean =>
    hosting === undefined &&
    props.onPickSession !== undefined &&
    isNarrow() &&
    !wide() &&
    !isShortTouchLandscape()

  // Open, the sheet with the key in it holds "find my key"'s notices and says
  // them itself: a phone's toasts sit where the sheet is. Let go as it shuts,
  // and as the stage goes with it open (a phone turned to the desktop mixer).
  const keyOpen = createMemo(
    () => keySheetOpen() || (moreOpen() && plusShown()),
  )
  createEffect(
    on(keyOpen, (open, wasOpen) => {
      if (open || wasOpen === true) props.keyControl?.holdNotices?.(open)
    }),
  )
  onCleanup(() => {
    if (keyOpen()) props.keyControl?.holdNotices?.(false)
  })

  // ── Add-lyrics fallback sheet (shown from the no-lyrics state) ──
  const [addLyricsOpen, setAddLyricsOpen] = createSignal(false)

  // ── Controls that hide while a song plays ────────────────────
  // With lyrics the controls lie over them, and go. Without, the finder has
  // the stage between them: nothing lies over it, and nothing goes. The
  // website's stage has a hider of its own; the app's room goes by its
  // shell's, which takes the shell's header away in the same moment.
  const finderShown = (): boolean =>
    lines().length === 0 && !props.lyricsLoading()
  /** On its side the stage's row goes with the controls, and the words have the
      room. Upright it stays, and in the app. */
  const rowGoes = (): boolean =>
    wide() || (hosting === undefined && isShortTouchLandscape())
  /** Marks a button that stays, and works at once, while the controls hide. */
  const stays = (): '' | undefined => (rowGoes() ? undefined : '')
  const hostedColumns = createReactiveMatch(HOSTED_COLUMNS_QUERY)
  const overlaid = (): boolean =>
    !finderShown() && (hosting === undefined || !hostedColumns())
  // A playlist's own cards: "get ready" and the count-in before a song of it,
  // and the sum after the last. While a song of it plays there is none.
  const playlistCardUp = (): boolean =>
    phase() === 'summary' ||
    (props.playlistOverlayActive() &&
      (phase() === 'ready' || phase() === 'countdown'))
  const sheetUp = (): boolean =>
    moreOpen() ||
    changeOpen() ||
    keySheetOpen() ||
    sheetOpen() ||
    tonightOpen() ||
    addLyricsOpen() ||
    pickerOpen() ||
    playlistCardUp() ||
    props.controlsHeld?.() === true
  // Lyrics being tried are kept or not in the header: it stays.
  const stageBusy = (): boolean =>
    finderShown() || sheetUp() || triedLyrics() !== null

  const hider =
    hosting === undefined
      ? createStageControlsHider({
          enabled: hideControlsWhileSinging,
          playing: () => props.playing(),
          tv: isTvDevice,
          sheetOpen: stageBusy,
          loading: () => props.loading(),
          errorOrNotice: () =>
            props.loadError() !== '' ||
            notifications().length > 0 ||
            toastsBesideStage().length > 0,
        })
      : null
  const controlsHidden = (): boolean =>
    hider === null ? nativeControlsHidden() : hider.hidden()
  const holdControls = (why: string, held: boolean): void => {
    if (hider === null) holdNativeControls(`karaoke-${why}`, held)
    else hider.hold(why, held)
  }
  if (hider === null) {
    createEffect(() => holdControls('stage', stageBusy()))
    onCleanup(() => {
      holdControls('stage', false)
      holdControls('scrubber', false)
    })
  }

  createEffect(() => {
    if (!overlaid() || !wide()) return
    const root = document.documentElement.style
    root.setProperty('--page-head-space', WIDE_HEAD_SPACE)
    onCleanup(() => root.removeProperty('--page-head-space'))
  })

  let unbindStage: (() => void) | undefined
  onCleanup(() => unbindStage?.())
  const bindStage = (stage: HTMLDivElement): void => {
    unbindStage?.()
    unbindStage = hider?.bindStage(stage)
  }

  // A remote's Play/Pause key. It pauses at any time, and starts no song that a
  // card, a sheet or an error stands in front of.
  if (hosting === undefined) {
    const onMediaKey = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.key !== 'MediaPlayPause') return
      if (props.loading()) return
      event.preventDefault()
      if (props.playing()) props.onPause()
      else if (!sheetUp() && props.loadError() === '') props.onPlay()
    }
    window.addEventListener('keydown', onMediaKey)
    onCleanup(() => window.removeEventListener('keydown', onMediaKey))
  }

  // The library in display order — shared with StemMixer's prev/next stepping
  // (zen-navigation.ts) so the song sheet and the transport agree on order.
  const librarySongs = createMemo(() =>
    orderedLibrarySessions(getAllUvrSessionsReactive(), DEMO_SESSION_ID),
  )

  const stageSongs: StageSongs = {
    onStage: () => ({
      sessionId: props.sessionId ?? '',
      songTitle: displayTitle(),
    }),
    pickSong: (sessionId) => props.onPickSession?.(sessionId),
    pickPlaylist: (id) => startPlaylist(id),
    next: () => props.onNextItem(),
  }

  onMount(() => {
    if (hosting !== undefined || props.onPickSession === undefined) return
    standOnStage({
      ...stageSongs,
      songs: librarySongs,
      plus: () => plusRef,
      opener: () => (plusShown() ? plusRef : songsRef),
    })
  })
  const addSongs = (press: MouseEvent): void => {
    props.onAddingSongs?.()
    openTonight(press)
  }

  const pickSession = (sessionId: string): void => {
    setSheetOpen(false)
    singSongNow(sessionId, '', stageSongs)
  }

  const pickPlaylist = (id: string): void => {
    setSheetOpen(false)
    askToEndList(() => startPlaylist(id))
  }

  // ── Desktop-zen playlist card ─────────────────────────────────
  // Only on a wide screen (there's a gutter beside the lyric column); on a
  // phone the existing overlay/summary carry playlist chrome.
  const nowEntry = () => queue()[currentIndex()] ?? null
  const nextEntry = () => queue()[currentIndex() + 1] ?? null
  const prevEntry = () =>
    currentIndex() > 0 ? (queue()[currentIndex() - 1] ?? null) : null
  const prevScore = () =>
    currentIndex() > 0 ? (perSongScores()[currentIndex() - 1] ?? null) : null
  const singerOf = (
    e: { singerName?: string; songTitle: string } | null,
  ): string => {
    const name = e?.singerName?.trim()
    return name !== undefined && name !== '' ? name : (e?.songTitle ?? '--')
  }
  const gradeColor = (g: string): string =>
    ({
      S: '#ffd479',
      A: '#7ee0a0',
      B: '#8fb8ff',
      C: '#ffcf8f',
      D: '#f8a0a0',
    })[g] ?? '#e8dcfa'
  const showPlaylistCard = () =>
    !isNarrow() && isPlaylistActive() && queue().length > 0

  // ── Lyrics size presets (Small / Medium / Large) ──────────────
  // Picked in More; Ctrl/Cmd+wheel (trackpad pinch) over the lyrics steps
  // through the same presets. Persisted per user, and shared with the room.
  const [lyricsSize, setLyricsSize] =
    hosting === undefined
      ? createPersistedSignal<ZenLyricsSize>('sm-zen-lyrics-size', 'current')
      : [hosting.lyricsSize, (_next: ZenLyricsSize): void => undefined]
  const handleLyricsZoomWheel = (e: WheelEvent): void => {
    if (!e.ctrlKey && !e.metaKey) return
    e.preventDefault()
    setLyricsSize(stepLyricsSize(lyricsSize(), e.deltaY < 0 ? 1 : -1))
  }

  // ── Sing-this-note glyphs ─────────────────────────────────────
  // Chord-chart labels over the words: the note the singer should hit,
  // from the denoised pitch alignment. Turned on in More, which offers them
  // for a song that has its notes and, where the host can run the analysis,
  // for one that has none yet: turning them on then finds them, and they fade
  // in when the analysis lands.
  const [noteGlyphsOn, setNoteGlyphsOn] =
    hosting === undefined
      ? createPersistedSignal('sm-zen-note-glyphs', false)
      : [hosting.noteGlyphs, (_next: boolean): void => undefined]
  const wordNoteIndex = createMemo(() =>
    buildWordNoteIndex(props.alignedWords?.() ?? []),
  )
  const hasNoteData = (): boolean => hasWordNotes(wordNoteIndex())
  const findingNotes = (): boolean => props.notesAnalyzing?.() === true
  // The switch reads on only while notes are on screen or on their way. A
  // saved "on" for a song with none is not an on switch that draws nothing:
  // it reads off, and a tap on an off switch is what asks for the notes.
  const notesShown = (): boolean =>
    noteGlyphsOn() && (hasNoteData() || findingNotes())
  const toggleNoteGlyphs = (): void => {
    const next = !notesShown()
    setNoteGlyphsOn(next)
    if (next && !hasNoteData()) props.onEnsureNotes?.()
  }

  // More's lyrics options: the presets by the names the room gives them.
  const moreLyrics: KaraokeMoreLyrics = {
    sizes: ZEN_LYRICS_SIZES.map((size) => ({
      label: ZEN_LYRICS_SIZE_LABELS[size],
      chosen: () => lyricsSize() === size,
      choose: () => setLyricsSize(size),
    })),
    notes: {
      has: hasNoteData,
      canFind: () => props.onEnsureNotes !== undefined,
      finding: findingNotes,
      on: notesShown,
      toggle: toggleNoteGlyphs,
    },
    get wordTimes() {
      return props.wordTimes
    },
    get change() {
      const change = props.lyricsChange
      if (change === undefined) return undefined
      return {
        has: change.has,
        open: () => {
          setMoreOpen(false)
          setChangeOpen(true)
          change.search()
        },
        hasEarlier: change.hasEarlier,
        bringBack: () => {
          setMoreOpen(false)
          change.bringBack()
        },
      }
    },
  }
  // The line the singer reads ahead to — the first lyric line after the
  // current one (rests skipped). Before the first line it is the opener,
  // so the intro countdown already shows what the entry note will be.
  const nextLyricLineIdx = createMemo(() => {
    const current = props.currentLineIdx()
    for (const [idx, entry] of lines()) {
      if (idx > current && entry.words.length > 0) return idx
    }
    return -1
  })
  const glyphsForLine = (idx: number): boolean =>
    noteGlyphsOn() &&
    hasNoteData() &&
    (idx === props.currentLineIdx() || idx === nextLyricLineIdx())

  // Layout-shifting display toggles (note glyphs appearing, text-size
  // presets) reflow the whole lyric sheet — snap the follow back to the
  // target line so the singer never lands mid-verse somewhere else.
  // Deliberately overrides a manual scroll: the reflow just invalidated
  // that position anyway.
  const notedActive = (): boolean => noteGlyphsOn() && hasNoteData()
  /** Back on the line being sung, wherever the singer had scrolled. */
  const refollow = (): void => {
    setUserScrolled(false)
    const idx = props.currentLineIdx()
    if (idx < 0) scrollLyricsToTop()
    else centerLine(idx, true)
  }
  createEffect(
    on([notedActive, lyricsSize], (_, prev) => {
      if (prev === undefined) return // mount — the line-follow effect owns it
      refollow()
    }),
  )
  // A seek from outside the stage that lands as a tapped line does.
  createEffect(
    on(() => props.refollowLyrics?.() ?? 0, refollow, { defer: true }),
  )

  // ── Live pitch coach (mic + ribbon) ───────────────────────────
  const micOn = (): boolean => props.micActive?.() === true
  /** How clearly the mic hears a note, 0 to 1: the ring round it. */
  const micVoice = (): number => {
    const pitch = props.micPitch?.()
    return pitch === null || pitch === undefined || pitch.frequency <= 0
      ? 0
      : Math.max(0, Math.min(1, pitch.clarity))
  }
  const ribbonVisible = (): boolean =>
    micOn() && (props.ribbonNotes?.() ?? []).length > 0
  // The level is the same capsule the guide-vocal pill is: press it and a
  // vertical track slides out of the top, drag to set. It was a panel with a
  // range input in it for one release, and the report was blunt — "why make
  // up this new slider?" There was no reason. This is the control the stage
  // already had, pointed at a different number.
  const hasMusicLevel = (): boolean =>
    props.musicLevel !== undefined &&
    props.onMusicLevel !== undefined &&
    props.musicLevelRange !== undefined

  // Everything the pill shows is a percentage of the level the app has always
  // played at. 0.7 is what every mix sounded like before there was a control,
  // so it is the only honest 100%, and the store's bounds are round multiples
  // of it — half and triple — which is why these land on 50 and 300.
  const levelPercent = (): number =>
    Math.round(
      (props.musicLevel!() / props.musicLevelRange!.defaultValue) * 100,
    )
  const percentOf = (value: number): number =>
    Math.round((value / props.musicLevelRange!.defaultValue) * 100)
  const setLevelPercent = (percent: number): void => {
    const range = props.musicLevelRange!
    const bounded = Math.max(
      percentOf(range.min),
      Math.min(percentOf(range.max), percent),
    )
    // Rounded to a thousandth: the raw product carries a float tail — 160% of
    // 0.7 is 1.1200000000000001 — and that tail is what would be written to
    // storage, read back, and shown to the next pill as a percentage.
    props.onMusicLevel!(
      Math.round((bounded / 100) * range.defaultValue * 1000) / 1000,
    )
  }

  /** Where the level sits in its own range, 0..1, which is what fills the pill. */
  const levelFill = (): number => {
    const range = props.musicLevelRange!
    return (props.musicLevel!() - range.min) / (range.max - range.min)
  }
  const setLevelFromFill = (fill: number): void => {
    const range = props.musicLevelRange!
    const step = Math.max(1, percentOf(range.step))
    const span = percentOf(range.max) - percentOf(range.min)
    const raw = percentOf(range.min) + fill * span
    // Snapped to the store's own step, so the readout never shows a number
    // the slider could not have been left on.
    setLevelPercent(Math.round(raw / step) * step)
  }

  // Tap toggles back to normal and back again, the way the pill beside it
  // toggles the vocals. Nothing to return to on a first tap: the track still
  // slides out, which is the other half of what a tap is for here.
  const [levelBeforeNormal, setLevelBeforeNormal] = createSignal<number | null>(
    null,
  )
  const toggleNormalLevel = (): void => {
    const range = props.musicLevelRange!
    if (levelPercent() !== 100) {
      setLevelBeforeNormal(props.musicLevel!())
      props.onMusicLevel!(range.defaultValue)
      return
    }
    const previous = levelBeforeNormal()
    if (previous === null) return
    setLevelBeforeNormal(null)
    props.onMusicLevel!(previous)
  }

  const toggleMic = (): void => {
    // The app's room asks for the notes the ribbon needs with the tap itself.
    // On the website the mixer has them read once the microphone is on, so
    // that one that was refused costs nothing (REQ-SKL-017).
    if (
      hosting !== undefined &&
      !micOn() &&
      (props.ribbonNotes?.() ?? []).length === 0
    ) {
      props.onEnsureNotes?.()
    }
    props.onToggleMic?.()
  }

  // The phone stage's own header, everywhere the stage is not hosted.
  const webHeader = (): JSX.Element => (
    <div
      ref={(el) => {
        headRef = el
      }}
      class={styles.header}
    >
      <Show when={props.onBack}>
        <button
          class={styles.backBtn}
          onClick={() => props.onBack?.()}
          title="Back to Karaoke Night"
          aria-label="Back"
          data-tour="karaoke.stage-back"
        >
          <ChevronLeftIcon />
        </button>
      </Show>
      <div class={styles.titleWrap}>
        {/* The stage's heading: it covers the page, whose own are under it. */}
        <h2 class={styles.title}>{displayTitle()}</h2>
        <Show when={isPlaylistActive() && nextSong()}>
          <p class={styles.subtitle}>
            Up next: {nextSong()!.songTitle}
            <Show when={nextSong()!.singerName}>
              {' '}
              ({nextSong()!.singerName})
            </Show>
          </p>
        </Show>
      </div>
      <div class={styles.headerActions}>
        <Show when={props.showStageSettings !== false}>
          <PremiumBackgroundPicker
            class={styles.headerPicker}
            controller={background}
            label="Stage"
            iconOnly
            onOpenChange={setPickerOpen}
          />
        </Show>
        <Show when={props.onMixer}>
          <button
            class={styles.mixerBtn}
            onClick={() => props.onMixer?.()}
            title="Every track, the lyrics and your pitch"
            data-testid="zen-mixer"
          >
            Mixer
          </button>
        </Show>
        {/* Text size, the notes and autoplay are in More, with speed and
            the loop: the header keeps room for the song's title. */}
        <button
          ref={moreRef}
          class={styles.autoplayBtn}
          onClick={() => setMoreOpen(true)}
          title="Lyrics and playing options"
          aria-label="More"
          aria-haspopup="dialog"
        >
          <EllipsisIcon />
        </button>
        <Show when={props.onPickSession !== undefined && !plusShown()}>
          <button
            ref={songsRef}
            class={styles.listBtn}
            onClick={() => setSheetOpen(true)}
            title="Songs and playlists"
            aria-label="Open the song list"
          >
            <SongListIcon />
          </button>
        </Show>
      </div>
    </div>
  )

  const content = (): JSX.Element => (
    <>
      <Show when={overlaid()}>
        <div class={styles.headGround} aria-hidden="true" />
        <div class={styles.footGround} aria-hidden="true" />
        <div class={styles.keptGround} aria-hidden="true" />
      </Show>

      {/* ── Header ─────────────────────────────────────────── */}
      <Show
        when={hosting}
        fallback={
          <Show when={triedLyrics()} fallback={webHeader()}>
            {(tried) => (
              <LyricsTrialBar
                ref={(el) => {
                  headRef = el
                }}
                class={styles.header}
                tried={tried()}
                songSec={props.duration()}
                onOld={() => {
                  props.lyricsChange?.drop()
                  setChangeOpen(true)
                }}
                onKeep={keepTried}
              />
            )}
          </Show>
        }
      >
        {(host) => (
          <div
            ref={(el) => {
              headRef = el
            }}
            class={styles.songLine}
          >
            <button
              type="button"
              class={styles.songLineButton}
              onClick={() => host().onOpenLibrary()}
              aria-label={KARAOKE_STAGE.openSongs({ title: displayTitle() })}
              data-testid="karaoke-songline"
            >
              <span class={styles.songLineText}>
                <span class={styles.title}>{displayTitle()}</span>
                <Show when={host().byline()}>
                  {(byline) => <span class={styles.byline}>{byline()}</span>}
                </Show>
              </span>
              <Show when={host().badge?.()}>
                {(badge) => (
                  <span
                    class={styles.badge}
                    data-testid="karaoke-songline-badge"
                  >
                    <i aria-hidden="true" />
                    {badge()}
                  </span>
                )}
              </Show>
              <SongListIcon />
            </button>
            <Show when={host().party?.()}>
              {(party) => (
                <button
                  type="button"
                  class={styles.partyButton}
                  onClick={() => party().open()}
                  aria-label={party().label}
                  data-testid="karaoke-party"
                >
                  <span class={styles.partyChip}>
                    <TvIcon size={18} />
                    {party().short}
                  </span>
                </button>
              )}
            </Show>
            <Show when={isPlaylistActive() && nextSong()}>
              <p class={styles.subtitle}>Up next: {nextSong()!.songTitle}</p>
            </Show>
          </div>
        )}
      </Show>

      {/* ── Desktop-zen playlist card (uses the side gutter) ── */}
      <Show when={showPlaylistCard()}>
        <aside class={styles.playlistCard} aria-label="Playlist status">
          <p class={styles.plKicker}>Playlist</p>

          <div class={styles.plNow}>
            <span class={styles.plLabel}>Now singing</span>
            <div class={styles.plSingerRow}>
              <span class={styles.plDot} />
              <span class={styles.plName}>{singerOf(nowEntry())}</span>
            </div>
            <p class={styles.plSong}>{nowEntry()?.songTitle}</p>
          </div>

          <Show when={nextEntry()}>
            <div class={styles.plRow}>
              <span class={styles.plLabel}>Up next</span>
              <span class={styles.plName}>{singerOf(nextEntry())}</span>
              <p class={styles.plSong}>{nextEntry()!.songTitle}</p>
            </div>
          </Show>

          <Show when={prevEntry()}>
            <div class={styles.plRow}>
              <div class={styles.plPrevHead}>
                <span class={styles.plLabel}>Last up</span>
                <Show when={prevScore()}>
                  <span class={styles.plScore}>
                    <span
                      class={styles.plGrade}
                      style={{ color: gradeColor(prevScore()!.grade) }}
                    >
                      {prevScore()!.grade}
                    </span>
                    {Math.round(prevScore()!.accuracyPct)}%
                  </span>
                </Show>
              </div>
              <span class={styles.plName}>{singerOf(prevEntry())}</span>
              <p class={styles.plSong}>{prevEntry()!.songTitle}</p>
            </div>
          </Show>
        </aside>
      </Show>

      {/* Analysis running for the note labels — quiet inline status. */}
      <Show when={(noteGlyphsOn() || micOn()) && props.notesAnalyzing?.()}>
        <p class={styles.notesHint}>
          {withSlots(KARAOKE_STAGE.findingNotes(slots('percent')), {
            percent: () => (
              <>
                {Math.round(props.notesProgress?.() ?? 0)}
                {percentSign()}
              </>
            ),
          })}
        </p>
      </Show>

      {/* ── Live pitch ribbon — your voice riding the notes ── */}
      <Show when={ribbonVisible()}>
        <div
          ref={(el) => {
            stripRef = el
          }}
          class={styles.ribbonWrap}
        >
          <ZenPitchRibbon
            playing={props.playing}
            elapsed={earElapsed}
            notes={props.ribbonNotes!}
            micPitch={props.micPitch ?? (() => null)}
          />
        </div>
      </Show>

      {/* ── Lyrics ─────────────────────────────────────────── */}
      <div
        ref={(el) => {
          scrollerRef = el
          followResize(el)
          leaveLyricsOnTv(el, lines, () => playRef)
          // Play's old place reaches up over the last lines, faded out there.
          el.addEventListener('click', dropSecondPress, true)
        }}
        class={styles.lyrics}
        data-testid={hosting === undefined ? undefined : 'karaoke-lyrics'}
        classList={{
          [styles.lyricsEmpty]: lines().length === 0,
          [styles.lyricsNoted]: noteGlyphsOn() && hasNoteData(),
        }}
        style={{
          '--lyrics-scale': String(ZEN_LYRICS_SCALE[lyricsSize()]),
          // Hidden, not taken out: the lines keep their places, and the
          // follow scrolls by them.
          visibility: lyricsWait() ? 'hidden' : undefined,
        }}
        onScroll={cutLines.ask}
        onTouchMove={noteUserScroll}
        onWheel={(e) => {
          // Ctrl/Cmd+wheel (trackpad pinch) zooms the presets; it is not a
          // scroll-away, so it must not pause the lyrics auto-follow.
          if (e.ctrlKey || e.metaKey) handleLyricsZoomWheel(e)
          else noteUserScroll()
        }}
      >
        <Show
          when={lines().length > 0}
          fallback={
            <div class={styles.noLyrics}>
              <Show
                when={!props.lyricsLoading()}
                fallback={<p>{KARAOKE_STAGE.findingLyrics}</p>}
              >
                <Show
                  when={props.songMatches !== undefined}
                  fallback={
                    <>
                      <p>No synced lyrics for this song yet.</p>
                      <p class={styles.noLyricsSub}>
                        The music still plays. Sing it your way.
                      </p>
                      <Show when={props.onUploadLyrics}>
                        <button
                          class={styles.addLyricsBtn}
                          onClick={() => setAddLyricsOpen(true)}
                        >
                          Add lyrics
                        </button>
                      </Show>
                    </>
                  }
                >
                  <div class={styles.finder}>
                    <div class={styles.finderHead}>
                      <p>{KARAOKE_STAGE.noLyrics}</p>
                      <p class={styles.noLyricsSub}>
                        {KARAOKE_STAGE.noLyricsHint}
                      </p>
                    </div>
                    <LyricsSongPicker
                      variant="inline"
                      matches={props.songMatches!()}
                      closest={props.songClosest?.()}
                      query={props.songPickerQuery?.() ?? ''}
                      onQueryChange={(v) => props.onSongPickerQuery?.(v)}
                      onPick={(m) => props.onSongPick?.(m)}
                      onRefine={() => props.onSongPickerRefine?.()}
                    />
                    <Show when={props.onUploadLyrics}>
                      <div class={styles.finderOr}>{KARAOKE_STAGE.orAdd}</div>
                      <LyricsUploader
                        compact
                        suggestion={props.lyricsSuggestion?.()}
                        searchUrl={props.lrclibSearchUrl?.()}
                        onUpload={(result) => props.onUploadLyrics?.(result)}
                      />
                    </Show>
                  </div>
                </Show>
              </Show>
            </div>
          }
        >
          <For each={lines()}>
            {([idx, entry]) => {
              const isCurrent = () => idx === props.currentLineIdx()
              const isRest = entry.words.length === 0
              // The run-in: how far through the silence before this line the
              // playback has come, or null outside that window. Read per line
              // rather than off the current one — during a run-in the line
              // about to start is by definition not the current line yet.
              const leadIn = () =>
                leadInProgress(entry.leadInFrom, entry.time, earElapsed())
              return (
                <p
                  ref={(el) => lineEls.set(idx, el)}
                  classList={{
                    [styles.line]: true,
                    [styles.current]: isCurrent(),
                    [styles.past]: idx < props.currentLineIdx(),
                  }}
                  onClick={() => seekToLine(idx)}
                >
                  <Show
                    when={!isRest}
                    fallback={
                      <RestCountdownDots
                        dotCount={getRestDotCount(entry.time, entry.endTime)}
                        elapsed={earElapsed}
                        gapEnd={entry.endTime}
                        gapStart={entry.time}
                        onSeek={props.seekTo}
                        style={{
                          'justify-content': 'flex-start',
                          'margin-top': '0.5rem',
                          '--accent': '#ffffff',
                        }}
                      />
                    }
                  >
                    {/* A line only splits into word spans when something
                        needs to address a word: the sweep, the note glyphs,
                        or — the reason a line that is not current yet can
                        need them — the run-in cue on its first word. */}
                    <Show
                      when={
                        isCurrent() || leadIn() !== null || glyphsForLine(idx)
                      }
                      fallback={entry.words.join(' ')}
                    >
                      <For each={entry.words}>
                        {(word, i) => {
                          /** The cue rides the first word, and only it. */
                          const wordLeadIn = () => (i() === 0 ? leadIn() : null)
                          return (
                            <span
                              classList={{
                                [styles.word]: true,
                                [styles.wordLeadIn]: wordLeadIn() !== null,
                                [styles.wordSung]:
                                  isCurrent() && i() <= activeWord().activeUpTo,
                                [styles.wordActive]:
                                  isCurrent() &&
                                  i() === activeWord().activeUpTo + 1 &&
                                  activeWord().fraction > 0,
                              }}
                              style={{
                                ...(isCurrent() &&
                                i() === activeWord().activeUpTo + 1
                                  ? {
                                      '--sweep': `${(activeWord().fraction * 100).toFixed(1)}%`,
                                    }
                                  : {}),
                                ...(wordLeadIn() !== null
                                  ? { '--lead-in': wordLeadIn()!.toFixed(3) }
                                  : {}),
                              }}
                            >
                              <Show when={glyphsForLine(idx)}>
                                {(() => {
                                  // Overlap against the word's window, not a
                                  // start-time match: an uploaded sheet has no
                                  // per-word times at all, and the earlier
                                  // start-keyed lookups therefore drew nothing
                                  // on every line-timed song.
                                  const note = noteForWord(
                                    props.alignedWords?.() ?? [],
                                    entry,
                                    i(),
                                  )
                                  const glyph = note?.noteName ?? null
                                  return glyph === null ? null : (
                                    <i
                                      class={styles.noteGlyph}
                                      aria-hidden="true"
                                    >
                                      {glyph}
                                    </i>
                                  )
                                })()}
                              </Show>
                              {word}
                              {i() < entry.words.length - 1 ? ' ' : ''}
                              <Show when={wordLeadIn() !== null}>
                                <span
                                  aria-hidden="true"
                                  class={styles.leadInRule}
                                  data-lead-in-cue="true"
                                />
                              </Show>
                            </span>
                          )
                        }}
                      </For>
                    </Show>
                  </Show>
                </p>
              )
            }}
          </For>
        </Show>
      </div>

      {/* ── Sing pill (vocals on/off + level) ──────────────── */}
      <PillControl
        class={styles.singPill}
        level={pillLevel()}
        off={vocalsOff()}
        onTap={pillTapToggle}
        onLevel={pillSetLevel}
        title={pillTitle()}
        ariaLabel={nameWithOwner('Singer', KARAOKE_STAGE.vocals)}
      >
        <GuideVocalMic muted={vocalsOff()} />
      </PillControl>
      <Show when={hosting === undefined}>
        <span class={styles.singName} aria-hidden="true">
          Singer
        </span>
      </Show>

      {/* ── Bottom bar ─────────────────────────────────────── */}
      {/* The notices stand on the bar while it spans the foot, upright: they
          lay over its play button (722-780 against a bar from 766, at
          390x844). On its side the bar is in the left column, 320 px, wider
          than the room their stack leaves it below 836 px, so the column
          says how wide it is and the stack stands beside it: at 780x360 it
          lay over the key. The web's stage only: the native room says its
          notices in its own pill. */}
      <div
        class={styles.bottomBar}
        ref={(el) => {
          if (IS_NATIVE_BUILD || hosting !== undefined) return
          publishFootSpace(
            el,
            PAGE_DOCK_SPACE,
            'self',
            () => overlaid() || !isShortTouchLandscape(),
          )
          publishFootSpace(
            el,
            PAGE_COLUMN_SPACE,
            'beside',
            () => !overlaid() && isShortTouchLandscape(),
          )
        }}
      >
        <Scrubber
          value={props.elapsed()}
          duration={props.duration()}
          canStart={(press) => !isSecondPress(press, playPress)}
          onSeek={props.seekTo}
          onScrub={(t) => {
            setScrub(t)
            holdControls('scrubber', t !== null)
          }}
          class={styles.seek}
          stay={overlaid()}
          hidden={controlsHidden()}
          loop={
            props.more && {
              start: props.more.loopStart(),
              end: props.more.loopEnd(),
              on: props.more.loopOn(),
            }
          }
          mark={props.scrubberMark?.()?.at}
        />
        <div class={styles.times}>
          <span>{formatTime(scrub() ?? props.elapsed())}</span>
          <Show when={props.duration() > 0 && props.scrubberMark?.()}>
            {(mark) => (
              <span
                class={styles.markName}
                style={{ left: `${(mark().at / props.duration()) * 100}%` }}
              >
                {mark().label}
              </span>
            )}
          </Show>
          {/* The song's length, as the desktop rail and the Jam room show
              it, not the time left. */}
          <span>{formatTime(props.duration())}</span>
        </div>
        <div
          class={styles.transport}
          classList={{
            [styles.transportWithKey]:
              props.keyControl !== undefined || plusShown(),
          }}
        >
          {/* Left slot: what you put in and what you get back — your mic,
              and the backing level beside it. They are a pair on purpose:
              the level exists because turning the mic on is what makes the
              phone quieten the music, and a control for that on the far side
              of the transport was a puzzle. Lives in the bar with the other
              performance controls — never floating over the lyrics. */}
          <div class={styles.transportSide}>
            <Show when={props.onToggleMic}>
              <button
                class={styles.micBtn}
                classList={{ [styles.micBtnOn]: micOn() }}
                style={{
                  '--mic-voice': controlsHidden()
                    ? micVoice().toFixed(2)
                    : undefined,
                }}
                onClick={toggleMic}
                aria-pressed={micOn()}
                title={micOn() ? KARAOKE_STAGE.micOn : KARAOKE_STAGE.micOff}
                aria-label={nameWithOwner('You', KARAOKE_STAGE.mic)}
                // This stage's mic by name, for the browser checks; the
                // desktop mixer's keeps the legacy tour's mixer.mic.
                data-tour="karaoke.mic"
                data-controls-stay={stays()}
              >
                <span class={styles.micVoice} aria-hidden="true" />
                <MicIcon />
                <Show when={hosting === undefined}>
                  <span class={styles.micName}>You</span>
                </Show>
              </button>
            </Show>
            <Show when={hasMusicLevel()}>
              {/* A real 44px box in the flow, with the capsule absolutely
                  placed inside it. Both halves matter: in the flow the box
                  lines the capsule up with the mic at any row height, and
                  out of the flow the capsule can grow upward when it opens
                  without making the bottom bar taller — which is what put
                  the transport out of reach on a tablet once already. */}
              <div class={styles.levelAnchor}>
                <PillControl
                  class={styles.levelPill}
                  testId="mobile-music-level"
                  level={levelFill()}
                  off={false}
                  onTap={toggleNormalLevel}
                  onLevel={setLevelFromFill}
                  valueLabel={formatHundredths(levelPercent())}
                  valueText={KARAOKE_STAGE.musicPercent(levelPercent())}
                  keyStep={
                    Math.max(1, percentOf(props.musicLevelRange!.step)) /
                    (percentOf(props.musicLevelRange!.max) -
                      percentOf(props.musicLevelRange!.min))
                  }
                  dragRange={120}
                  ariaLabel={KARAOKE_STAGE.musicLevel}
                  title={KARAOKE_STAGE.musicTip(deviceNoun())}
                >
                  <MusicLevelIcon />
                </PillControl>
                <Show when={overlaid() && hosting === undefined}>
                  <span class={styles.musicName} aria-hidden="true">
                    Music
                  </span>
                </Show>
              </div>
            </Show>
          </div>
          <div class={styles.transportMain}>
            <button
              class={styles.sideBtn}
              onClick={handleBack}
              title={KARAOKE_STAGE.toStartTip}
              aria-label={KARAOKE_STAGE.toStart}
              data-controls-stay={stays()}
            >
              <PrevIcon />
            </button>
            <button
              ref={playRef}
              class={styles.playBtn}
              onClick={(press) => {
                playPress = byHand(press)
                if (props.playing()) props.onPause()
                else props.onPlay()
              }}
              disabled={props.loading()}
              title={props.playing() ? KARAOKE_STAGE.pause : KARAOKE_STAGE.play}
              aria-label={
                props.playing() ? KARAOKE_STAGE.pause : KARAOKE_STAGE.play
              }
              data-controls-stay={rowGoes() ? 'mouse' : ''}
            >
              <Show when={props.playing()} fallback={<PlayIcon />}>
                <PauseIcon />
              </Show>
            </button>
            <button
              class={styles.sideBtn}
              onClick={() => props.onNextItem()}
              disabled={!props.hasNextItem()}
              title={KARAOKE_STAGE.nextSong}
              aria-label={KARAOKE_STAGE.nextSong}
              data-controls-stay={stays()}
            >
              <NextIcon />
            </button>
          </div>
          <Show when={plusShown()}>
            <div class={`${styles.transportSide} ${styles.transportPlusSlot}`}>
              <button
                ref={plusRef}
                type="button"
                class={styles.plusBtn}
                onClick={addSongs}
                title={TONIGHT_COPY.add}
                aria-label={TONIGHT_COPY.add}
                aria-haspopup="dialog"
                data-testid="stage-plus"
                data-controls-stay=""
              >
                <Plus size={22} />
              </button>
            </div>
          </Show>
          <Show when={!plusShown() && props.keyControl === undefined}>
            {/* Right slot: empty, and that is its job — it mirrors the left
                one's width so the play button stays dead centre. */}
            <div
              class={`${styles.transportSide} ${styles.transportSpacer}`}
              aria-hidden="true"
            />
          </Show>
          <Show when={!plusShown() && props.keyControl}>
            {(key) => (
              <div class={`${styles.transportSide} ${styles.transportKeySlot}`}>
                <button
                  class={styles.keyBtn}
                  // Lit for a key the song is played in; the value can be a
                  // kept key that Pitch Studio or a missing engine holds back.
                  classList={{ [styles.keyBtnOn]: key().heard() !== 0 }}
                  data-testid="mobile-key-shift"
                  onClick={() => setKeySheetOpen(true)}
                  title="Change the key to suit your voice"
                  aria-label={`Key ${formatKeyShift(key().value())}. Change the key`}
                >
                  <span class={styles.keyBtnCaption}>Key</span>
                  <span class={styles.keyBtnValue}>
                    {formatKeyShift(key().value())}
                  </span>
                </button>
              </div>
            )}
          </Show>
        </div>
      </div>

      {/* ── Load / error states ────────────────────────────── */}
      {/* On a phone this stage is the whole product — there is no mixer
          behind it showing the download. "Raising the curtain…" on its own
          was a spinner without a clock: on a slow link a demo song's stems
          are minutes, and a screen that says nothing for two of them reads
          as broken. Same byte-based numbers the mixer shows, same honesty
          about what cannot be measured. */}
      {/* The error wins: `loadStems` sets it and then carries on with the
          MIDI pass before clearing `loading`, so both used to be true at
          once and the phone stacked two blurred veils, the failure behind
          the curtain that had already failed. */}
      <Show when={props.loading() && props.loadError() === ''}>
        <div class={styles.stateOverlay}>
          <div class={styles.loadCard}>
            <p>{loadHeadline()}</p>
            <div
              class={styles.loadTrack}
              classList={{ [styles.loadTrackIndeterminate]: !determinate() }}
              role="progressbar"
              aria-label={KARAOKE_STAGE.loadingSong}
              aria-valuemin={determinate() ? 0 : undefined}
              aria-valuemax={determinate() ? 100 : undefined}
              aria-valuenow={determinate() ? loadPct() : undefined}
              aria-valuetext={loadDetail()}
            >
              <div
                class={styles.loadFill}
                style={determinate() ? { width: `${loadPct()}%` } : undefined}
              />
            </div>
            <p class={styles.loadDetail}>{loadDetail()}</p>
            {/* The way out, while it is still working. The header's back
                chevron is behind this overlay's blur, which on a download
                that runs for minutes reads as no way out at all. */}
            <Show when={backHandler()}>
              <div class={styles.stateActions}>
                <button
                  type="button"
                  class={styles.stateAction}
                  onClick={() => backHandler()?.()}
                >
                  Go back
                </button>
              </div>
            </Show>
          </div>
        </div>
      </Show>
      {/* The card covers the stage, and hosted, the stage's song line is
          the room's only way to its library. A song that cannot play here
          left the singer with a message and no way on (owner, mp-v0.8.41),
          so the card itself offers another song, and the switches that
          could change the answer where a test build has them. */}
      <Show when={props.loadError() !== ''}>
        <div class={styles.stateOverlay}>
          <div class={styles.loadCard} role="alert">
            <p>{props.loadError()}</p>
            <Show
              when={
                props.onRetryLoad ??
                backHandler() ??
                hosting ??
                props.onOpenAudioSettings
              }
            >
              <div class={styles.stateActions}>
                <Show when={props.onRetryLoad}>
                  <button
                    type="button"
                    class={`${styles.stateAction} ${styles.stateActionPrimary}`}
                    onClick={() => props.onRetryLoad?.()}
                  >
                    {KARAOKE_STAGE.tryAgain}
                  </button>
                </Show>
                <Show when={hosting}>
                  {(host) => (
                    <button
                      type="button"
                      class={styles.stateAction}
                      classList={{
                        [styles.stateActionPrimary]:
                          props.onRetryLoad === undefined,
                      }}
                      onClick={() => host().onOpenLibrary()}
                    >
                      {KARAOKE_STAGE.chooseSong}
                    </button>
                  )}
                </Show>
                <Show when={props.onOpenAudioSettings}>
                  <button
                    type="button"
                    class={styles.stateAction}
                    onClick={() => props.onOpenAudioSettings?.()}
                  >
                    Karaoke audio settings
                  </button>
                </Show>
                <Show when={backHandler()}>
                  <button
                    type="button"
                    class={styles.stateAction}
                    onClick={() => backHandler()?.()}
                  >
                    Go back
                  </button>
                </Show>
              </div>
            </Show>
          </div>
        </div>
      </Show>

      {/* ── Key sheet ──────────────────────────────────────── */}
      <Show when={props.keyControl}>
        {(key) => (
          <Sheet
            isOpen={keySheetOpen()}
            close={() => setKeySheetOpen(false)}
            ariaLabel="Key"
          >
            <TvSheetClose close={() => setKeySheetOpen(false)} />
            <p class={styles.sheetKicker}>Key</p>
            <div class={styles.keySheetBody}>
              <KaraokeKey
                binding={key()}
                note="Moves the song up or down to suit your voice. The speed stays the same."
              />
            </div>
          </Sheet>
        )}
      </Show>

      {/* ── More sheet: the lyrics, then playing ───────────── */}
      {/* Hosted, the room's options sheet has these. */}
      <Show when={hosting === undefined}>
        <KaraokeMoreSheet
          isOpen={moreOpen()}
          close={() => setMoreOpen(false)}
          lyrics={moreLyrics}
          binding={props.more}
          songKey={plusShown() ? props.keyControl : undefined}
          hideControls={{
            on: hideControlsWhileSinging,
            toggle: () => setHideControlsWhileSinging((on) => !on),
          }}
          autoplay={
            props.onPickSession
              ? { on: props.autoplayEnabled, toggle: props.onToggleAutoplay }
              : undefined
          }
        />
      </Show>

      <Show when={props.lyricsChange}>
        {(change) => (
          <ChangeLyricsSheet
            isOpen={changeOpen()}
            close={() => setChangeOpen(false)}
            change={change()}
            songSec={props.duration()}
            matches={props.songMatches?.() ?? []}
            closest={props.songClosest?.() ?? null}
            query={props.songPickerQuery?.() ?? ''}
            onQuery={(query) => props.onSongPickerQuery?.(query)}
            onSearch={() => props.onSongPickerRefine?.()}
            searching={props.lyricsLoading()}
            songTitle={props.lyricsSuggestion?.()}
            lrclibUrl={props.lrclibSearchUrl?.()}
          />
        )}
      </Show>

      {/* ── Song sheet ─────────────────────────────────────── */}
      {/* Hosted, the room's library is the song list. */}
      <Show when={hosting === undefined}>
        <Sheet
          isOpen={sheetOpen()}
          close={() => setSheetOpen(false)}
          ariaLabel="Songs and playlists"
        >
          <TvSheetClose close={() => setSheetOpen(false)} />
          <Show when={librarySongs().length > 0}>
            <p class={styles.sheetKicker}>Your library</p>
            <ul class={styles.sheetList}>
              <For each={librarySongs()}>
                {(s) => (
                  <li>
                    <button
                      class={styles.sheetRow}
                      onClick={() => pickSession(s.sessionId)}
                    >
                      {shownSongName(s.originalFile?.name ?? s.sessionId)}
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
          <Show when={getPlaylistsReactive().length > 0}>
            <p class={styles.sheetKicker}>Your playlists</p>
            <ul class={styles.sheetList}>
              <For each={getPlaylistsReactive()}>
                {(p) => (
                  <li>
                    <button
                      class={styles.sheetRow}
                      onClick={() => pickPlaylist(p.id)}
                    >
                      <PlayGlyphIcon class={styles.sheetPlay} />
                      {p.name}
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
          <Show
            when={
              librarySongs().length === 0 && getPlaylistsReactive().length === 0
            }
          >
            <p class={styles.sheetEmpty}>
              Nothing else here yet. Go back to add a song.
            </p>
          </Show>
        </Sheet>
      </Show>

      {/* ── Add-lyrics fallback (paste text / load a .lrc or .txt) ── */}
      <Show when={props.onUploadLyrics}>
        <Sheet
          isOpen={addLyricsOpen()}
          close={() => setAddLyricsOpen(false)}
          ariaLabel="Add lyrics"
        >
          <LyricsUploader
            suggestion={props.lyricsSuggestion?.()}
            searchUrl={props.lrclibSearchUrl?.()}
            onUpload={(result) => {
              props.onUploadLyrics?.(result)
              setAddLyricsOpen(false)
            }}
            onDismiss={() => setAddLyricsOpen(false)}
          />
        </Sheet>
      </Show>

      {/* ── Playlist chrome (store-driven, self-gating) ────── */}
      <Show when={props.playlistOverlayActive()}>
        <KaraokePlaylistOverlay
          onStart={() => props.onPlaylistStart()}
          onSkip={() => props.onPlaylistSkip()}
          durationSec={props.duration}
          loading={props.loading}
        />
      </Show>
      <KaraokePlaylistSummary onAddSong={plusShown() ? addSongs : undefined} />
    </>
  )

  /** The stage's shape. The website's: with lyrics, the controls over them, as the window
      is; without, and on its side, two columns. The app's: the same upright,
      and on its side two columns either way. */
  const stageShape = (): string => {
    if (finderShown()) {
      return hosting === undefined && isShortTouchLandscape()
        ? styles.sideways!
        : ''
    }
    return [
      styles.hides,
      overlaid() ? styles.overlaid : '',
      wide()
        ? styles.wide
        : hosting === undefined && isShortTouchLandscape()
          ? styles.oneRow
          : '',
      rowGoes() ? styles.rowGoes : '',
      showPlaylistCard() ? styles.withCard : '',
      ribbonVisible() ? styles.withRibbon : '',
      controlsHidden() ? styles.controlsHidden : '',
    ].join(' ')
  }

  return (
    <Show
      when={hosting === undefined}
      fallback={
        <div
          class={`${styles.stage} ${styles.hosted} ${stageShape()} mp-dark-stage`}
          data-testid="karaoke-mobile-stage"
          data-controls-hidden={controlsHidden() ? 'true' : undefined}
          data-hosted=""
          data-revealed={revealed() ? '' : undefined}
          inert={!revealed()}
        >
          {content()}
        </div>
      }
    >
      <StageShell
        class={`${styles.stage} ${stageShape()} mp-dark-stage`}
        style={background.resolvedStyle()}
        testId="karaoke-mobile-stage"
        label={`Karaoke: ${displayTitle()}`}
        controlsHidden={controlsHidden()}
        underSheet={tonightOpen() || leaving() !== null}
        stageRef={bindStage}
      >
        {content()}
      </StageShell>
    </Show>
  )
}
