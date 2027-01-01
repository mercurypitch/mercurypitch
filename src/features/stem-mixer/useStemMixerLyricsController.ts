// ============================================================
// StemMixer Lyrics Controller — lyrics/LRC gen/blocks state + actions
// ============================================================

import type { Accessor, Setter } from 'solid-js'
import { batch, createEffect, createMemo, createSignal, onCleanup, untrack, } from 'solid-js'
import { CHANGE_LYRICS } from '@/components/change-lyrics.messages'
import { KARAOKE_STAGE } from '@/components/karaoke-stage.messages'
import { askLrclib } from '@/lib/song-name/ask-lrclib'
import type { AskLrclib, ClosestSong, FoundSong, } from '@/lib/song-name/find-song'
import { findSong } from '@/lib/song-name/find-song'
import { songNames } from '@/lib/song-name/song-names'
import { createPersistedSignal } from '@/lib/storage'

export type LyricsAlign = 'left' | 'center' | 'right'
import type { LyricsData } from '@/db/services/lyrics-db-service'
import { deleteLyricsFromDb, loadLyricsFromDb, saveLyricsToDb, saveLyricsToDbStrict, } from '@/db/services/lyrics-db-service'
import { songTagsOf } from '@/db/services/song-tags-service'
import { isDemoSessionId, seedDemoLyricsForSession, } from '@/features/karaoke-night/demo-song'
import { stripAudioExtension } from '@/lib/audio-file-name'
import type { RepeatRange } from '@/lib/canonical-lrc'
import { applyRepeatBlocks, buildCanonicalEntries } from '@/lib/canonical-lrc'
import { buildEnhancedLrc, buildLrcTextFromCanonical, buildWordLevelLrc, enhancedLrcEntriesFromPlainLines, formatTimeLrc, } from '@/lib/lrc-generator'
import { moveBlockRows, rowsWrittenOut, withRowsWrittenOut, writeOutRows, } from '@/lib/lrc-saved-rows'
import { parseLrcTimingMetadata, withLrcTimingMetadata, } from '@/lib/lrc-timing-metadata'
import { fetchLyricsByIdOutcome, lyricsFromMatch, lyricsPickFailureMessage, } from '@/lib/lrclib-record'
import { lyricLineAt } from '@/lib/lyric-line-at'
import type { SungNote } from '@/lib/lyric-sung-end'
import { clampLineEndToVocal, synthesizeLastWordEnd, } from '@/lib/lyric-sung-end'
import type { TimedNote } from '@/lib/lyrics-automap'
import { automappedLrc } from '@/lib/lyrics-automap'
import type { LyricsChange } from '@/lib/lyrics-change'
import type { LrcLine, LyricsSearchMatch, LyricsSearchResult, } from '@/lib/lyrics-service'
import { computeActiveWord, extractTitle, fetchLyricsById, parseLrcEntries, parseLrcFile, parseLrcWordTimings, parseTextLyrics, withoutLrcTags, } from '@/lib/lyrics-service'
import type { LyricsVersion, LyricsVersionKind } from '@/lib/lyrics-versions'
import { findVersion, removeVersion, synthesizeVersions, upsertVersion, } from '@/lib/lyrics-versions'
import { lyricsfileInputFromCanonical, lyricsfileToStoredLrc, parseLyricsfile, serialiseLyricsfile, } from '@/lib/lyricsfile'
import type { LyricsEditRow } from '@/lib/whisper-lyrics'
import { buildEditedLrc, segmentsToLrc } from '@/lib/whisper-lyrics'
import type { WhisperSegment } from '@/lib/whisper-service'
import { showNotification } from '@/stores/notifications-store'
import type { LrcGenPass, PreviewWordHighlight, SyllableSuggestState, } from './lrc-gen-passes'
import { moveSavedGenProgress, nameSavedGenProgress } from './lrc-gen-progress'
import { createLyricsTrial, matchInUse, withoutEarlier } from './lyrics-trial'
import type { WordMarker } from './overview-mapping'
import type { BlockInstancesMap, BlockStartsInfo, CanonicalLrcEntry, DisplayLine, EditPopover, GenViewLine, LrcGenInputMode, LyricsBlock, LyricsSource, LyricsTimingExtension, LyricsUploadResult, WordSweepPoint, WordSweepTimingsMap, WordTimingsMap, } from './types'
import { useLrcGenController } from './useLrcGenController'
import { useLyricsBlocksController } from './useLyricsBlocksController'
import { useLyricsScrollController } from './useLyricsScrollController'

/**
 * How long the stage waits for an example's authored lyrics before it goes
 * online for them. Long enough for a lyrics file on a slow phone connection;
 * short enough that a dead one still ends in the finder, not a spinner.
 */
export const EXAMPLE_LYRICS_WAIT_MS = 8000

// ── Deps ──────────────────────────────────────────────────────────

export interface StemMixerLyricsDeps {
  sessionId: string
  songTitle: string
  duration: () => number
  playing: () => boolean
  elapsed: () => number
  seekToWithWindow: (t: number) => void
  /** Starting font size in rem (default 1.3) — the standalone karaoke stage
   *  opens much bigger. A-/A+ still adjust from there. */
  defaultFontSize?: number
  /** Alignment default + storage key override, so the standalone page can
   *  default to centered lyrics without touching the studio preference. */
  defaultAlign?: LyricsAlign
  alignPrefsKey?: string
  /** Analyzed melody notes (seconds) — lets the display clamp a line's
   *  highlight to when the vocal actually finishes, instead of stretching
   *  the last word across the silence before the next line. Optional: hosts
   *  without pitch analysis keep the estimate-based behavior. */
  melodyNotes?: () => SungNote[]
  /** The vocal's notes as the analysis found them, before the clean-up that
   *  joins a phrase into a few long notes: what untimed lyrics are timed
   *  against (lyrics-automap.ts). Optional: without them, untimed lyrics
   *  stay as they are. */
  vocalNotes?: () => readonly TimedNote[]
  /** How long to wait for an example's authored lyrics before going online
   *  for them. Defaults to `EXAMPLE_LYRICS_WAIT_MS`. */
  exampleLyricsWaitMs?: number
}

// ── Controller return type ────────────────────────────────────────

export interface StemMixerLyricsController {
  // Signals
  lyricsLines: () => string[]
  setLyricsLines: Setter<string[]>
  lrcLines: () => LrcLine[]
  setLrcLines: Setter<LrcLine[]>
  rawLyricsText: () => string
  setRawLyricsText: Setter<string>
  currentLineIdx: () => number
  setCurrentLineIdx: Setter<number>
  lyricsSource: () => LyricsSource
  lyricsLoading: () => boolean
  songMatches: () => LyricsSearchMatch[]
  /** The song the file's name comes closest to, when none is it for sure. */
  songClosest: () => ClosestSong | null
  showSongPicker: () => boolean
  setShowSongPicker: Setter<boolean>
  /** True only when the singer explicitly opened the lyrics search; auto-open
   *  on an uncertain match leaves focus alone so the mixer stays at the top
   *  and Space still starts playback. */
  songPickerAutoFocus: () => boolean
  songPickerQuery: () => string
  setSongPickerQuery: Setter<string>
  lyricsFontSize: () => number
  setLyricsFontSize: Setter<number>
  lyricsColumns: () => 1 | 2
  setLyricsColumns: Setter<1 | 2>
  lyricsAlign: () => LyricsAlign
  setLyricsAlign: Setter<LyricsAlign>
  editMode: () => boolean
  setEditMode: Setter<boolean>
  wordTimings: () => WordTimingsMap
  setWordTimings: Setter<WordTimingsMap>
  wordEndTimings: () => WordTimingsMap
  wordSweepTimings: () => WordSweepTimingsMap
  editBuffer: () => WordTimingsMap
  setEditBuffer: Setter<WordTimingsMap>
  editPopover: () => EditPopover | null
  setEditPopover: Setter<EditPopover | null>
  lrcGenMode: () => boolean
  lrcGenInputMode: () => LrcGenInputMode
  setLrcGenInputMode: Setter<LrcGenInputMode>
  lrcGenPass: () => LrcGenPass
  setLrcGenPass: (pass: LrcGenPass) => void
  wordPassProgress: () => { done: number; total: number }
  genShiftMs: () => number
  shiftGenTimings: (deltaMs: number) => number
  wordMarkers: () => readonly WordMarker[]
  activeWordMarker: () => { lineIdx: number; wordIdx: number }
  showWordMarkers: () => boolean
  setShowWordMarkers: Setter<boolean>
  focusGenWord: (lineIdx: number, wordIdx: number) => void
  moveWordStart: (lineIdx: number, wordIdx: number, time: number) => void
  letterMode: () => boolean
  setLetterMode: Setter<boolean>
  letterTarget: () => { lineIdx: number; wordIdx: number } | null
  openLetterTarget: (lineIdx: number, wordIdx: number) => void
  closeLetterTarget: () => void
  letterSplits: (lineIdx: number, wordIdx: number) => Record<number, number>
  setLetterSplit: (
    lineIdx: number,
    wordIdx: number,
    letterIdx: number,
    time: number,
  ) => void
  clearLetterSplit: (
    lineIdx: number,
    wordIdx: number,
    letterIdx: number,
  ) => void
  /** Pre-fill this word's syllable boundaries. Returns how many it placed. */
  suggestSyllableSplits: (lineIdx: number, wordIdx: number) => number
  /** Why a suggestion cannot act on a word, so the button can say so. */
  syllableSuggestState: (
    lineIdx: number,
    wordIdx: number,
  ) => SyllableSuggestState
  previewLineIdx: () => number | null
  previewLoop: () => boolean
  setPreviewLoop: (loop: boolean) => void
  liveHighlight: () => boolean
  setLiveHighlight: (on: boolean) => void
  highlightWord: () => (PreviewWordHighlight & { lineIdx: number }) | null
  toggleLinePreview: (idx: number, loop: boolean) => boolean
  stopLinePreview: () => void
  lrcTimingOffsetMs: () => number
  setLrcTimingOffsetMs: Setter<number>
  lrcGenLineIdx: () => number
  lrcGenWordIdx: () => number
  lrcGenLineTimes: () => (number | undefined)[]
  lrcGenWordTimings: () => WordTimingsMap
  lrcGenWordEndTimings: () => WordTimingsMap
  lrcGenWordSweepTimings: () => WordSweepTimingsMap
  setLrcGenLineTimes: Setter<(number | undefined)[]>
  setLrcGenWordTimings: Setter<WordTimingsMap>
  blocks: () => LyricsBlock[]
  setBlocks: Setter<LyricsBlock[]>
  blockInstances: () => BlockInstancesMap
  setBlockInstances: Setter<BlockInstancesMap>
  blockMarkMode: () => boolean
  setBlockMarkMode: Setter<boolean>
  markStartLine: () => number | null
  setMarkStartLine: Setter<number | null>
  markEndLine: () => number | null
  setMarkEndLine: Setter<number | null>
  showBlockForm: () => boolean
  setShowBlockForm: Setter<boolean>
  blockEditTarget: () => string | null
  setBlockEditTarget: Setter<string | null>
  userScrolled: () => boolean
  setUserScrolled: Setter<boolean>
  loopStartLyricIdx: () => number | null
  setLoopStartLyricIdx: Setter<number | null>
  loopEndLyricIdx: () => number | null
  setLoopEndLyricIdx: Setter<number | null>

  // Loop lyric handler
  handleSetLoopLyric: (idx: number) => void

  // Memos
  canonicalLrcLines: () => CanonicalLrcEntry[]
  stableParsedLyrics: () => Map<
    number,
    {
      time: number
      endTime: number
      words: string[]
      key: string
      wordTimes?: number[]
      wordEndTimes?: number[]
      wordSweeps?: Record<number, WordSweepPoint[]>
      /** Start of this line's run-in cue, when it has one. */
      leadInFrom?: number
    }
  >
  blockStarts: () => Map<number, BlockStartsInfo>
  displayLines: () => DisplayLine[]
  lyricsSections: () => number[][]
  genViewData: () => GenViewLine[]

  // Actions — lyrics loading
  loadLyrics: () => Promise<void>
  cancelSearch: () => void
  handleForceSearch: () => Promise<void>
  handleSongPickerRefine: () => Promise<void>
  handleSongPick: (match: LyricsSearchMatch) => Promise<void>
  handleLyricsUpload: (result: LyricsUploadResult) => void
  /** Other lyrics for a song that has some: tried on the stage, then kept or
   *  not (lyrics-trial.ts). */
  lyricsChange: LyricsChange
  handleLyricsChange: (e: Event) => void

  // Actions — playback tracking
  updateCurrentLine: () => void
  computeActiveWord: (
    words: string[],
    startTime: number,
    endTime: number,
    wordTimes: number[] | undefined,
    elapsedTime: number,
    wordEndTimes?: number[],
    wordSweeps?: Record<number, WordSweepPoint[]>,
  ) => { activeUpTo: number; charProgress: number; fraction: number }

  // Actions — lyric line click
  handleLyricLineClick: (idx: number) => void

  // Actions — edit mode
  toggleEditMode: () => void
  handleLineTimeEdit: (lineIdx: number, value: string) => void
  handleWordTimeEdit: (lineIdx: number, wordIdx: number, value: string) => void
  getEditWordTime: (lineIdx: number, wordIdx: number) => number
  getEditLineTime: (lineIdx: number) => number
  handleSaveEdits: () => void
  openWordPopover: (
    lineIdx: number,
    wordIdx: number,
    word: string,
    e: MouseEvent,
  ) => void
  closeWordPopover: () => void
  commitPopoverValue: (value: string) => void
  estimateWordTimings: () => WordTimingsMap
  formatTimeMs: (secs: number) => string
  formatTimeLrcWord: (secs: number) => string
  parseTimeInput: (input: string) => number | null

  // Actions — lyrics text editing (rewrite the words, keep the timings)
  textEditMode: () => boolean
  beginTextEdit: () => void
  cancelTextEdit: () => void
  applyTextEdit: (rows: LyricsEditRow[]) => void
  /** Build a fresh "From vocal" lyric version from Whisper segments and open
   *  the text editor on it for cleanup. False when the segments held no text. */
  importWhisperLyrics: (segments: WhisperSegment[]) => boolean

  // Actions — LRC gen
  startLrcGen: () => void
  handleNextLine: () => void
  handleNextWord: () => void
  handleMarkerSample: (
    lineIdx: number,
    wordIdx: number,
    progress: number,
    elapsedTime: number,
    phase: 'start' | 'move' | 'end',
  ) => void
  handleRedoCurrentLine: () => void
  redoTargetLine: () => number | null
  handleLrcGenFinish: () => void
  applyAutoWordSync: (onsets: number[]) => { linesSynced: number }
  handleLrcGenReset: () => void
  handleDownloadLrc: () => void
  /** Export as Enhanced LRC for music players — see buildEnhancedLrc. */
  handleDownloadEnhancedLrc: () => void
  /** Export as lyricsfile 1.0 — see src/lib/lyricsfile.ts. */
  handleDownloadLyricsfile: () => void
  getGenLines: () => string[]

  // Actions — block management
  handleMarkBlock: (label: string, repeatCount: number) => void
  handleUnlinkInstance: (blockId: string, instanceIdx: number) => void
  handleDeleteBlock: (blockId: string) => void
  handleAddInstance: (blockId: string, startIdx: number, endIdx: number) => void
  handleEditBlock: (blockId: string, label: string, repeatCount: number) => void
  getBlockColor: (blockId: string) => string
  getBlockById: (blockId: string) => LyricsBlock | undefined
  getBlockForLine: (
    lineIdx: number,
  ) => { blockId: string; instanceIdx: number; isTemplate: boolean } | null
  detectBlockInstances: (
    textLines: string[],
    templateIndices: number[],
    existingInstances: BlockInstancesMap,
  ) => number[][]

  // Helpers
  hasMultipleSections: () => boolean

  // LRC gen persistence helpers
  loadPersistedLyrics: () =>
    | (LyricsUploadResult & {
        wordTimings?: WordTimingsMap
        originalText?: string
      })
    | null
  persistLyrics: (
    text: string,
    format: 'txt' | 'lrc',
    filename: string,
    wt?: WordTimingsMap,
    originalText?: string,
    versionKind?: LyricsVersionKind,
  ) => void

  // Lyric versions
  lyricsVersions: Accessor<LyricsVersion[]>
  activeVersionKind: Accessor<LyricsVersionKind | null>
  switchVersion: (kind: LyricsVersionKind) => void
  deleteVersion: (kind: LyricsVersionKind) => void
  clearLyrics: () => void
}

// ── Pure helpers ───────────────────────────────────────────────────

const parseTimeInput = (input: string): number | null => {
  const trimmed = input.trim()
  const match = trimmed.match(/^(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?$/)
  if (!match) return null
  const mins = parseInt(match[1], 10)
  const secs = parseInt(match[2], 10)
  if (secs >= 60) return null
  let ms = 0
  if (match[3]) {
    ms = parseInt(match[3].padEnd(3, '0'), 10) / 1000
  }
  return mins * 60 + secs + ms
}

const formatTimeMs = (secs: number): string => {
  const m = Math.min(99, Math.floor(secs / 60))
  const wholeSecs = Math.floor(secs % 60)
  const hundredths = Math.round((secs % 1) * 100)
  const s = wholeSecs.toString().padStart(2, '0')
  const h = hundredths.toString().padStart(2, '0')
  return `${m.toString().padStart(2, '0')}:${s}.${h}`
}

const formatTimeLrcWord = formatTimeLrc

// ── Controller factory ─────────────────────────────────────────────

export function useStemMixerLyricsController(
  deps: StemMixerLyricsDeps,
): StemMixerLyricsController {
  let abortRef: AbortController | null = null
  // A song that is left asks LRCLIB nothing more.
  let left = false
  onCleanup(() => {
    left = true
    abortRef?.abort()
  })

  // ── Signals ────────────────────────────────────────────────────
  const [lyricsLines, setLyricsLines] = createSignal<string[]>([])
  const [lrcLines, setLrcLines] = createSignal<LrcLine[]>([])
  const [rawLyricsText, setRawLyricsText] = createSignal('')
  const [currentLineIdx, setCurrentLineIdx] = createSignal(-1)
  const [lyricsSource, setLyricsSource] = createSignal<LyricsSource>('none')
  const [lyricsLoading, setLyricsLoading] = createSignal(false)
  const [songMatches, setSongMatches] = createSignal<LyricsSearchMatch[]>([])
  const [songClosest, setSongClosest] = createSignal<ClosestSong | null>(null)
  const [showSongPicker, setShowSongPickerRaw] = createSignal(false)
  const [songPickerAutoFocus, setSongPickerAutoFocus] = createSignal(false)
  const setShowSongPicker: Setter<boolean> = (value) => {
    const next = setShowSongPickerRaw(value)
    if (!next) setSongPickerAutoFocus(false)
    return next
  }
  const [songPickerQuery, setSongPickerQuery] = createSignal('')
  const [lyricsFontSize, setLyricsFontSize] = createSignal(
    deps.defaultFontSize ?? 1.3,
  )
  const [lyricsColumns, setLyricsColumns] = createSignal<1 | 2>(1)
  const [lyricsAlign, setLyricsAlign] = createPersistedSignal<LyricsAlign>(
    deps.alignPrefsKey ?? 'pitchperfect_lyrics_align',
    deps.defaultAlign ?? 'left',
  )
  const [editMode, setEditMode] = createSignal(false)
  // Lyrics TEXT editor (rewrite the words; distinct from the word-timing
  // editMode above). Declared with the signals so applyVersionToLive below
  // can reset it on version switches.
  const [textEditMode, setTextEditMode] = createSignal(false)
  const [wordTimings, setWordTimings] = createSignal<WordTimingsMap>({})
  const [wordEndTimings, setWordEndTimings] = createSignal<WordTimingsMap>({})
  const [wordSweepTimings, setWordSweepTimings] =
    createSignal<WordSweepTimingsMap>({})
  // Saved lyric mappings (Original / Edited / Auto-sync / Tapped) the user can
  // switch between — see src/lib/lyrics-versions.ts.
  const [lyricsVersions, setLyricsVersions] = createSignal<LyricsVersion[]>([])
  const [activeVersionKind, setActiveVersionKind] =
    createSignal<LyricsVersionKind | null>(null)
  // The singer said no to timing these lyrics from the notes: they deleted
  // Auto-timed, or their own mapping and kept the untimed Original. Kept
  // with the lyrics, so it goes where they go (see "Untimed lyrics" below),
  // and cleared when lyrics are brought in afresh.
  const [autoTimeDeclined, setAutoTimeDeclined] = createSignal(false)
  const [editBuffer, setEditBuffer] = createSignal<WordTimingsMap>({})
  const [editPopover, setEditPopover] = createSignal<EditPopover | null>(null)
  const blocksCtl = useLyricsBlocksController({
    persistBlocks: (b, i) => persistBlocks(b, i),
    getGenLines: () => gen.getGenLines(),
  })
  const {
    blocks,
    setBlocks,
    blockInstances,
    setBlockInstances,
    blockMarkMode,
    setBlockMarkMode,
    markStartLine,
    setMarkStartLine,
    markEndLine,
    setMarkEndLine,
    showBlockForm,
    setShowBlockForm,
    blockEditTarget,
    setBlockEditTarget,
    getBlockColor,
    getBlockForLine,
    getBlockById,
    handleMarkBlock,
    handleUnlinkInstance,
    handleDeleteBlock,
    handleAddInstance,
    handleEditBlock,
    detectBlockInstances,
  } = blocksCtl

  const [loopStartLyricIdx, setLoopStartLyricIdx] = createSignal<number | null>(
    null,
  )
  const [loopEndLyricIdx, setLoopEndLyricIdx] = createSignal<number | null>(
    null,
  )

  const handleSetLoopLyric = (idx: number) => {
    const a = loopStartLyricIdx()
    const b = loopEndLyricIdx()
    if (a === null) {
      setLoopStartLyricIdx(idx)
      setLoopEndLyricIdx(null)
    } else if (b === null) {
      if (idx > a) {
        setLoopEndLyricIdx(idx)
      } else if (idx < a) {
        setLoopStartLyricIdx(idx)
        setLoopEndLyricIdx(a)
      } else {
        setLoopStartLyricIdx(null)
      }
    } else {
      setLoopStartLyricIdx(idx)
      setLoopEndLyricIdx(null)
    }
  }

  // ── Persistence ──────────────────────────────────────────────────

  // ── Local lyrics data cache (keeps loadPersistedLyrics sync) ─────
  type CachedLyricsPayload = LyricsData & { timestamp?: number }
  const [_lyricsCache, _setLyricsCache] =
    createSignal<CachedLyricsPayload | null>(null)

  const persistLyrics = (
    text: string,
    format: 'txt' | 'lrc',
    filename: string,
    wt?: WordTimingsMap,
    originalText?: string,
    /** When set, snapshot the saved mapping as this named version and make it
     *  active. Omit for saves that don't change the mapping (font size,
     *  block edits) — those keep the existing versions untouched. */
    versionKind?: LyricsVersionKind,
    timingExtension?: LyricsTimingExtension,
    lrclibId?: number,
  ) => {
    let versions = lyricsVersions()
    let activeKind = activeVersionKind()
    if (versionKind !== undefined) {
      // A fresh import (upload / online match) is a clean slate — it must not
      // carry over Edited/Auto-sync versions from a previously loaded file.
      // Every other kind builds on top of the current import.
      const base = versionKind === 'imported' ? [] : versions
      if (versionKind === 'imported') setAutoTimeDeclined(false)
      versions = upsertVersion(base, {
        kind: versionKind,
        text,
        wordTimings: wt && Object.keys(wt).length > 0 ? wt : undefined,
        wordEndTimings:
          timingExtension &&
          Object.keys(timingExtension.wordEndTimings).length > 0
            ? timingExtension.wordEndTimings
            : undefined,
        wordSweepTimings:
          timingExtension &&
          Object.keys(timingExtension.wordSweepTimings).length > 0
            ? timingExtension.wordSweepTimings
            : undefined,
        createdAt: Date.now(),
        ...(lrclibId === undefined ? {} : { lrclibId }),
      })
      activeKind = versionKind
      setLyricsVersions(versions)
      setActiveVersionKind(versionKind)
    }

    const payload: CachedLyricsPayload = {
      text,
      format,
      filename,
      timestamp: Date.now(),
    }
    if (wt && Object.keys(wt).length > 0) payload.wordTimings = wt
    if (originalText !== undefined) payload.originalText = originalText
    const bl = blocks()
    if (bl.length > 0) payload.blocks = bl
    const bi = blockInstances()
    if (Object.keys(bi).length > 0) payload.blockInstances = bi
    payload.fontSize = lyricsFontSize()
    if (versions.length > 0) payload.versions = versions
    if (activeKind !== null) payload.activeVersionKind = activeKind
    if (autoTimeDeclined()) payload.autoTimeDeclined = true
    const earlier = _lyricsCache()?.earlier
    if (earlier !== undefined) payload.earlier = earlier
    storeLyrics(payload)
  }

  // Everything of a song's lyrics that is on the stage, as one value: what a
  // trial of others puts back.
  const readStage = () => ({
    record: _lyricsCache(),
    text: rawLyricsText(),
    timed: lrcLines(),
    untimed: lyricsLines(),
    words: wordTimings(),
    wordEnds: wordEndTimings(),
    wordSweeps: wordSweepTimings(),
    blocks: blocks(),
    instances: blockInstances(),
    versions: lyricsVersions(),
    kind: activeVersionKind(),
    declined: autoTimeDeclined(),
    source: lyricsSource(),
    loopStart: loopStartLyricIdx(),
    loopEnd: loopEndLyricIdx(),
    wordEdit: editMode() ? editBuffer() : null,
  })
  const putStage = (stage: ReturnType<typeof readStage>): void => {
    _setLyricsCache(stage.record)
    setRawLyricsText(stage.text)
    setLrcLines(stage.timed)
    setLyricsLines(stage.untimed)
    setWordTimings(stage.words)
    setWordEndTimings(stage.wordEnds)
    setWordSweepTimings(stage.wordSweeps)
    setBlocks(stage.blocks)
    setBlockInstances(stage.instances)
    setLyricsVersions(stage.versions)
    setActiveVersionKind(stage.kind)
    setAutoTimeDeclined(stage.declined)
    setLyricsSource(stage.source)
    setLoopStartLyricIdx(stage.loopStart)
    setLoopEndLyricIdx(stage.loopEnd)
    setEditBuffer(stage.wordEdit ?? {})
    setEditMode(stage.wordEdit !== null)
  }
  /** What is marked on the rows of one text and means nothing on another's. */
  const clearRowMarks = (): void => {
    setBlocks([])
    setBlockInstances({})
    setLoopStartLyricIdx(null)
    setLoopEndLyricIdx(null)
  }
  /** Close what the mixer left open on lyrics that leave the stage: its Save
   *  would write their times on the ones that come. */
  const closeEditors = (): void => {
    setEditMode(false)
    setEditBuffer({})
    setEditPopover(null)
    setTextEditMode(false)
    setBlockMarkMode(false)
    flushLrcGenProgress()
    nameSavedGenProgress(deps.sessionId, rawLyricsText())
    gen.resetGenState()
  }

  const trial = createLyricsTrial({
    read: readStage,
    put: putStage,
    record: _lyricsCache,
    store: async (record) => {
      _setLyricsCache(record)
      try {
        await saveLyricsToDbStrict(deps.sessionId, record)
      } catch (error) {
        console.error('[lyrics] not kept:', error)
        showNotification(CHANGE_LYRICS.notKept, 'error')
        throw error
      }
    },
    write: (record) => void saveLyricsToDb(deps.sessionId, record),
  })

  /** Every save goes through here: at once to the cache, which keeps reads
   *  sync, and to the store unless other lyrics are only being tried. */
  const storeLyrics = (record: CachedLyricsPayload): void => {
    _setLyricsCache(record)
    trial.save(record)
  }

  // ── Lyric versions (switch / delete) ─────────────────────────────
  const LRC_LINE_RE = /^\s*\[\d{1,3}:\d{2}/m
  /** A version that times its lines: LRC, or words with times of their own. */
  const isTimed = (version: LyricsVersion): boolean =>
    LRC_LINE_RE.test(version.text) ||
    Object.keys(version.wordTimings ?? {}).length > 0
  /**
   * Put `text` up: as timed lines when it has any, else as plain text, and
   * then an .lrc loses the tags about the file. Returns what went up, which is
   * what gets saved.
   */
  const showLyricsText = (
    text: string,
    preferLrc: boolean,
  ): { text: string; format: 'lrc' | 'txt' } => {
    const parsed = preferLrc ? parseLrcFile(text) : []
    const timed = parsed.length > 0
    const shown = preferLrc && !timed ? withoutLrcTags(text) : text
    setRawLyricsText(shown)
    setLrcLines(parsed)
    setLyricsLines(timed ? [] : parseTextLyrics(shown))
    return { text: shown, format: timed ? 'lrc' : 'txt' }
  }

  /** Load a saved version's text + timings into the live lyric state. */
  const applyVersionToLive = (version: LyricsVersion) => {
    // Picked, written or heard: a search must not put others over it.
    endSearch()
    showLyricsText(version.text, true)
    setWordTimings(version.wordTimings ?? {})
    setWordEndTimings(version.wordEndTimings ?? {})
    setWordSweepTimings(version.wordSweepTimings ?? {})
    setEditMode(false)
    setTextEditMode(false)
    // Blocks/repeats belong to a specific mapping — reset on switch.
    setBlocks([])
    setBlockInstances({})
    setLyricsSource('upload')
  }

  /** Rebuild the versions list from a persisted payload (migrating legacy
   *  single-slot records once), setting the version signals. Returns the
   *  active version, or null when the record has no lyrics. */
  const hydrateVersions = (
    payload: CachedLyricsPayload | null,
  ): LyricsVersion | null => {
    if (payload === null) {
      setLyricsVersions([])
      setActiveVersionKind(null)
      return null
    }
    const { versions, activeVersionKind: active } = synthesizeVersions(
      {
        text: payload.text,
        // The DB's looser element type (number | undefined) is the same shape
        // at runtime; the versions module only reads keys + passes it through.
        wordTimings: payload.wordTimings as WordTimingsMap | undefined,
        originalText: payload.originalText,
        versions: payload.versions,
        activeVersionKind: payload.activeVersionKind,
      },
      Date.now(),
    )
    setLyricsVersions(versions)
    setActiveVersionKind(active ?? null)
    return findVersion(versions, active ?? undefined) ?? null
  }

  const switchVersion = (kind: LyricsVersionKind) => {
    if (kind === activeVersionKind()) return
    const version = findVersion(lyricsVersions(), kind)
    if (version === undefined) return
    clearLrcGenProgress()
    applyVersionToLive(version)
    setActiveVersionKind(kind)
    const filename = loadPersistedLyrics()?.filename ?? 'lyrics.lrc'
    persistLyrics(
      version.text,
      LRC_LINE_RE.test(version.text) ? 'lrc' : 'txt',
      filename,
      version.wordTimings,
    )
  }

  const deleteVersion = (kind: LyricsVersionKind) => {
    // Deleting a timing (Auto-timed, or the singer's own mapping) and keeping
    // untimed lyrics says no to timing them from the notes as well.
    const deleted = findVersion(lyricsVersions(), kind)
    // Not deleting the studio's word times: that asks for the old timing.
    if (deleted !== undefined && kind !== 'word-times' && isTimed(deleted)) {
      setAutoTimeDeclined(true)
    }
    const remaining = removeVersion(lyricsVersions(), kind)
    setLyricsVersions(remaining)
    const filename = loadPersistedLyrics()?.filename ?? 'lyrics.lrc'
    if (kind === activeVersionKind()) {
      const next = remaining[0]
      if (next !== undefined) {
        applyVersionToLive(next)
        setActiveVersionKind(next.kind)
        persistLyrics(
          next.text,
          LRC_LINE_RE.test(next.text) ? 'lrc' : 'txt',
          filename,
          next.wordTimings,
        )
        return
      }
      setActiveVersionKind(null)
    }
    // Deleted a non-active version (or the last one) — re-save with the
    // trimmed list, keeping the current active text.
    persistLyrics(
      rawLyricsText(),
      lrcLines().length > 0 ? 'lrc' : 'txt',
      filename,
      wordTimings(),
    )
  }

  /** Remove all lyrics for this song — db record, caches, versions, and edit
   *  state — and return the panel to the "no lyrics" finder (seeded with the
   *  song title so a fresh search is one tap). There is no undo. */
  const clearLyrics = (): void => {
    lyricsChange.drop()
    void deleteLyricsFromDb(deps.sessionId)
    setAutoTimeDeclined(false)
    clearLrcGenProgress()
    _setLyricsCache(null)
    setRawLyricsText('')
    setLrcLines([])
    setLyricsLines([])
    setWordTimings({})
    setWordEndTimings({})
    setWordSweepTimings({})
    setBlocks([])
    setBlockInstances({})
    setBlockMarkMode(false)
    setMarkStartLine(null)
    setMarkEndLine(null)
    setBlockEditTarget(null)
    setLyricsVersions([])
    setActiveVersionKind(null)
    setEditMode(false)
    setTextEditMode(false)
    setEditBuffer({})
    gen.resetGenState()
    setCurrentLineIdx(-1)
    setShowSongPicker(false)
    setSongMatches([])
    setSongClosest(null)
    const title = extractTitle(deps.songTitle ?? deps.sessionId ?? '')
    setSongPickerQuery(title && title !== 'Unknown' ? title : '')
    setLyricsSource('none')
  }

  const loadPersistedLyrics = ():
    | (LyricsUploadResult & {
        wordTimings?: WordTimingsMap
        originalText?: string
      })
    | null => {
    // Read from local cache (populated by _loadLyricsFromDbOrLocalStorage)
    const cached = _lyricsCache()
    if (cached !== null) {
      const result: LyricsUploadResult & {
        wordTimings?: WordTimingsMap
        originalText?: string
      } = {
        text: cached.text,
        format: cached.format,
        filename: cached.filename,
      }
      if (cached.originalText !== undefined) {
        result.originalText = cached.originalText
      }
      if (cached.wordTimings !== undefined) {
        result.wordTimings = cached.wordTimings as WordTimingsMap
      }
      if (typeof cached.fontSize === 'number')
        setLyricsFontSize(cached.fontSize)
      if (Array.isArray(cached.blocks))
        setBlocks(cached.blocks as LyricsBlock[])
      if (
        typeof cached.blockInstances === 'object' &&
        cached.blockInstances !== null
      ) {
        setBlockInstances(cached.blockInstances as BlockInstancesMap)
      }
      return result
    }
    return null
  }

  const persistBlocks = (
    blocks: LyricsBlock[],
    blockInstances: BlockInstancesMap,
  ) => {
    // Update the cache and re-persist everything
    const cached = _lyricsCache()
    if (cached === null) return
    const updated = {
      ...cached,
      blocks,
      blockInstances,
    }
    storeLyrics(updated as CachedLyricsPayload)
  }

  // ── Lyrics loading ───────────────────────────────────────────────

  const applyLyricsResult = (
    result: LyricsSearchResult,
    title: string,
    lrclibId: number,
  ) => {
    // A half-done mapping of the lyrics before stays while others are tried.
    // It is tied to their text, so it can't land on these.
    if (trial.tried() === null) clearLrcGenProgress()
    setWordTimings({})
    setWordEndTimings({})
    setWordSweepTimings({})
    const isLrc = result.format === 'lrc'
    const { text, format } = showLyricsText(
      isLrc ? writeOutRows(result.text) : result.text,
      isLrc,
    )
    persistLyrics(
      text,
      format,
      `${title}.${format}`,
      undefined,
      undefined,
      'imported',
      undefined,
      lrclibId,
    )
    setLyricsSource('api')
  }

  /** A search that runs has nothing more to say. */
  const endSearch = () => {
    abortRef?.abort()
    abortRef = null
    setLyricsLoading(false)
  }

  // A pick from LRCLIB's list. It used to close the list first and, when
  // the record brought no lyrics, go back to the search box without a word
  // (owner, mp-v0.8.41): nothing said whether LRCLIB had none, was busy, or
  // could not be reached, and the list to pick another version from was gone.
  // So the search's own copy of the lyrics is used when it has one (no second
  // request to fail), the list stays until a pick works, and a pick that
  // brings nothing says why, to the singer and to the console.
  const handleSongPick = async (match: LyricsSearchMatch) => {
    endSearch()
    const inHand = lyricsFromMatch(match)
    if (inHand === null) setLyricsLoading(true)
    try {
      const lyrics = inHand ?? (await recordsLyrics(match))
      if (lyrics === null) return
      setShowSongPicker(false)
      setSongMatches([])
      applyLyricsResult(lyrics, nameOf(match), match.id)
    } finally {
      setLyricsLoading(false)
    }
  }

  const nameOf = (match: LyricsSearchMatch): string =>
    `${match.artist} - ${match.title}`

  /** One record's lyrics from LRCLIB; null once the singer is told why not. */
  const recordsLyrics = async (
    match: LyricsSearchMatch,
  ): Promise<LyricsSearchResult | null> => {
    const outcome = await fetchLyricsByIdOutcome(match.id)
    if (outcome.kind === 'found') return outcome.result
    const message = lyricsPickFailureMessage(outcome, match)
    if (message === null) return null
    console.warn(
      `[lyrics] LRCLIB record ${match.id} (${nameOf(match)}): ${outcome.kind}${
        outcome.kind === 'http' ? ` ${outcome.status}` : ''
      }`,
    )
    showNotification(message, 'warning')
    return null
  }

  /**
   * Look for the song on LRCLIB: by what the singer typed, or else by its
   * file's own tags and name. The finder shows what came back; null when a
   * later search has taken over.
   */
  let lookUps = 0
  const [searchEnd, setSearchEnd] = createSignal<
    'found' | 'nothing' | 'unreachable' | null
  >(null)
  const lookUp = async (
    typed?: string,
    signal?: AbortSignal,
  ): Promise<FoundSong | null> => {
    const mine = ++lookUps
    const over = (): boolean =>
      left || mine !== lookUps || signal?.aborted === true
    const name = deps.songTitle ?? deps.sessionId ?? ''
    const names =
      typed === undefined
        ? songNames(name, await songTagsOf(deps.sessionId))
        : [typed]
    const ask: AskLrclib = (question) =>
      over() ? Promise.resolve(null) : askLrclib(question, signal)
    const found = await findSong(names, ask, typed)
    if (over()) return null
    setSongMatches([...found.matches])
    setSongClosest(found.closest)
    setSearchEnd(
      found.matches.length > 0 || found.closest !== null
        ? 'found'
        : found.answered
          ? 'nothing'
          : 'unreachable',
    )
    return found
  }

  /** One search at a time: it ends the one before, and the spinner is its own
   *  until it is done, cancelled or followed by another. */
  const searching = async (
    search: (signal: AbortSignal) => Promise<unknown>,
  ): Promise<void> => {
    abortRef?.abort()
    const controller = new AbortController()
    abortRef = controller
    setLyricsLoading(true)
    try {
      await search(controller.signal)
    } finally {
      if (abortRef === controller) {
        setLyricsLoading(false)
        abortRef = null
      }
    }
  }

  const handleSongPickerRefine = async () => {
    const q = songPickerQuery().trim()
    if (!q) return
    await searching((signal) => lookUp(q, signal))
  }

  let preSearchSource: LyricsSource = 'none'

  const cancelSearch = () => {
    endSearch()
    setShowSongPicker(false)
    // Restore the source that was active before the search started
    setLyricsSource(preSearchSource)
  }

  const handleForceSearch = async () => {
    // Save current source so cancelSearch can restore it
    preSearchSource = lyricsSource()
    // Cancel any ongoing auto-search and open the picker for manual search,
    // pre-seeded with the song title so it starts from a useful query.
    cancelSearch()
    setSongPickerAutoFocus(true)
    setShowSongPicker(true)
    await searchBySongName()
  }

  /** Empty the finder and fill it again with what the song's name finds. */
  const searchBySongName = async (): Promise<void> => {
    setSongMatches([])
    setSongClosest(null)
    setSearchEnd(null)
    const forced = extractTitle(deps.songTitle ?? deps.sessionId ?? '')
    const seed = forced && forced !== 'Unknown' ? forced : ''
    setSongPickerQuery(seed)
    if (seed === '') return
    // Open with answers rather than an empty box: the old finder made the
    // singer press Search to ask, which read as "we found nothing" when in
    // fact nobody had looked yet. Refining and searching again still works.
    // eslint-disable-next-line solid/reactivity -- run at once, not tracked
    await searching(async (signal) => {
      const found = await lookUp(undefined, signal)
      // The field says what was looked for, unless it is being written in.
      if (found !== null && songPickerQuery() === seed) {
        setSongPickerQuery(found.query)
      }
    })
  }

  /**
   * Wait for an example's own lyrics to be in the store.
   *
   * An example ships with its lyrics, and whoever stages it is meant to seed
   * them first. The song card does. A song sheet pick, a playlist step and
   * the in-app mixer open it by its row instead — and the row can be in the
   * library before the lyrics are, because they are written second and an
   * author can attach them to a song that is already out. Going online at
   * that point offers the singer a search for words we already have.
   *
   * Bounded, because the stage must not hang on a slow connection, and
   * cancellable like the search it stands in front of. `false` means the
   * singer cancelled and nothing further should happen on their behalf.
   */
  const waitForExampleLyrics = async (): Promise<boolean> => {
    const controller = new AbortController()
    abortRef = controller
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, deps.exampleLyricsWaitMs ?? EXAMPLE_LYRICS_WAIT_MS)
    setLyricsLoading(true)
    try {
      await Promise.race([
        // Quiet by contract, and guarded anyway: a rejection here would
        // strand the spinner.
        seedDemoLyricsForSession(deps.sessionId, controller.signal).catch(
          () => {},
        ),
        new Promise<void>((resolve) => {
          controller.signal.addEventListener('abort', () => resolve(), {
            once: true,
          })
        }),
      ])
    } finally {
      clearTimeout(timer)
      if (abortRef === controller) abortRef = null
    }
    // A cancel has already put the panel back the way `cancelSearch` wants
    // it. Otherwise the spinner stays up: the caller takes it down once it
    // has looked in the store, so "nothing yet" never flashes in between.
    return !(controller.signal.aborted && !timedOut)
  }

  /** Put the stored record on the stage; false when the song has none. */
  const putUpStored = (): boolean => {
    const persisted = loadPersistedLyrics()
    if (!persisted) return false
    showLyricsText(persisted.text, persisted.format === 'lrc')
    if (persisted.wordTimings) setWordTimings(persisted.wordTimings)
    // Build the version list from the stored payload (migrating a legacy
    // single-slot record once). Persist the migration so it sticks.
    const cache = _lyricsCache()
    const hadVersions =
      cache?.versions !== undefined && cache.versions.length > 0
    const activeVersion = hydrateVersions(cache)
    setAutoTimeDeclined(cache?.autoTimeDeclined === true)
    setWordEndTimings(activeVersion?.wordEndTimings ?? {})
    setWordSweepTimings(activeVersion?.wordSweepTimings ?? {})
    if (!hadVersions && lyricsVersions().length > 0) {
      persistLyrics(
        persisted.text,
        persisted.format,
        persisted.filename,
        persisted.wordTimings,
        persisted.originalText,
      )
    }
    setLyricsSource('upload')
    return true
  }

  const loadLyrics = async () => {
    // Populate the local cache from IndexedDB
    if (_lyricsCache() === null) {
      let dbData = await loadLyricsFromDb(deps.sessionId)
      if (dbData === null && isDemoSessionId(deps.sessionId)) {
        if (!(await waitForExampleLyrics())) return
        dbData = await loadLyricsFromDb(deps.sessionId)
        setLyricsLoading(false)
      }
      if (dbData !== null) {
        // Saved before rests were written out: its word times and blocks move
        // to the rows they mean now, and it is saved so, once.
        const moved = withRowsWrittenOut(dbData)
        _setLyricsCache(moved as CachedLyricsPayload)
        if (moved !== dbData) {
          const { text } = dbData
          if (moved.text !== text)
            moveSavedGenProgress(
              deps.sessionId,
              text,
              moved.text,
              rowsWrittenOut(text),
            )
          void saveLyricsToDb(deps.sessionId, moved)
        }
      }
    }

    if (putUpStored()) return

    const rawInput = deps.songTitle ?? deps.sessionId ?? ''
    const title = extractTitle(rawInput)
    if (!title || title === 'Unknown') {
      setLyricsSource('none')
      return
    }
    // Seed the picker query up front, so the zen finder (and a manual search)
    // start from the song's title even when the auto-search returns nothing.
    setSongPickerQuery(title)

    // eslint-disable-next-line solid/reactivity -- run at once, not tracked
    await searching(async (signal) => {
      const found = await lookUp(undefined, signal)
      // Cancelled, or the singer is searching for themselves: the panel is
      // theirs, and so is its spinner.
      if (found === null) return
      if (songPickerQuery() === title) setSongPickerQuery(found.query)
      if (found.certain) {
        const [only] = found.matches
        // One record, and its band and title are the file's. The search's
        // own copy of the lyrics when it has one: no second request.
        const lyrics =
          lyricsFromMatch(only) ?? (await fetchLyricsById(only.id, signal))
        if (signal.aborted) return
        if (lyrics) {
          setSongMatches([])
          applyLyricsResult(lyrics, title, only.id)
          return
        }
      }
      // Anything less is the singer's to choose, never put on by itself.
      if (found.matches.length > 0 || found.closest !== null) {
        setSongPickerAutoFocus(false)
        setShowSongPicker(true)
      } else {
        setLyricsSource('none')
      }
    })
  }

  const handleLyricsUpload = (result: LyricsUploadResult) => {
    // The singer's own lyrics: a search must not put others over them.
    endSearch()
    if (trial.tried() === null) clearLrcGenProgress()
    setBlocks([])
    setBlockInstances({})
    const isLrc = result.format === 'lrc'
    const { text, format } = showLyricsText(
      isLrc ? writeOutRows(result.text) : result.text,
      isLrc,
    )
    const timingExtension =
      format === 'lrc' ? parseLrcTimingMetadata(result.text) : null
    setWordTimings({})
    setWordEndTimings(timingExtension?.wordEndTimings ?? {})
    setWordSweepTimings(timingExtension?.wordSweepTimings ?? {})
    persistLyrics(
      text,
      format,
      result.filename,
      undefined,
      undefined,
      'imported',
      timingExtension ?? undefined,
    )
    setLyricsSource('upload')
    setShowSongPicker(false)
  }

  // ── Other lyrics for a song that has some ────────────────────────
  // Found or brought, they go on the stage at once and are stored by "Keep
  // these" alone (lyrics-trial.ts).
  /** Counts what the singer asked for: an answer to an older tap is late. */
  let asked = 0
  let fetching = false
  /** The record being fetched for a tap is not wanted any more, or is here. A
   *  search that began since keeps its spinner. */
  const endFetch = (): void => {
    asked++
    if (!fetching) return
    fetching = false
    if (abortRef === null) setLyricsLoading(false)
  }
  const lyricsChange: LyricsChange = {
    has: () => rawLyricsText().trim() !== '',
    search: () => void searchBySongName(),
    searchEnd,
    inUse: createMemo(() =>
      songMatches().length === 0 || trial.tried() !== null
        ? null
        : matchInUse(_lyricsCache(), songMatches()),
    ),
    tried: createMemo(() => {
      const tried = trial.tried()
      // Timed by now from the song's notes: the bar goes by what is sung.
      return tried !== null && !tried.timed && lrcLines().length > 0
        ? { ...tried, timed: true }
        : tried
    }),
    tryMatch: async (match) => {
      endSearch()
      endFetch()
      const mine = asked
      const inHand = lyricsFromMatch(match)
      if (inHand === null) {
        fetching = true
        setLyricsLoading(true)
      }
      try {
        const lyrics = inHand ?? (await recordsLyrics(match))
        if (lyrics === null || left || mine !== asked) return false
        trial.start(
          {
            artist: match.artist,
            title: match.title,
            timed: lyrics.format === 'lrc',
            duration: match.duration,
          },
          () => {
            closeEditors()
            clearRowMarks()
            applyLyricsResult(lyrics, nameOf(match), match.id)
          },
        )
        return true
      } finally {
        if (mine === asked) endFetch()
      }
    },
    tryOwn: (own) => {
      endFetch()
      trial.start(
        {
          artist: '',
          title: own.filename.replace(/\.[^.]+$/, ''),
          timed: own.format === 'lrc' && parseLrcFile(own.text).length > 0,
        },
        () => {
          closeEditors()
          clearRowMarks()
          handleLyricsUpload(own)
        },
      )
    },
    keep: trial.keep,
    drop: () => {
      endFetch()
      trial.drop()
    },
    hasEarlier: () =>
      trial.tried() === null && _lyricsCache()?.earlier !== undefined,
    bringBack: () => {
      const now = _lyricsCache()
      const earlier = now?.earlier
      if (now === null || earlier === undefined) return
      endSearch()
      endFetch()
      batch(() => {
        closeEditors()
        clearRowMarks()
        setWordTimings({})
        storeLyrics({ ...earlier, earlier: withoutEarlier(now) })
        putUpStored()
      })
    },
  }

  /**
   * Import a lyricsfile 1.0 document.
   *
   * Converted to enhanced LRC on the way in so it reuses the whole existing
   * pipeline — parser, canonical builder, version store, renderers — rather
   * than growing a second one to keep in step. Word ends and sub-word splits
   * ride along in the LRC timing metadata, which is where the app already
   * keeps them.
   *
   * Returns false for a file that is not one, so the caller can say so.
   */
  const importLyricsfile = async (
    text: string,
    filename: string,
  ): Promise<boolean> => {
    const parsed = await parseLyricsfile(text)
    if (parsed === null) return false

    handleLyricsUpload({
      text: lyricsfileToStoredLrc(parsed),
      format: 'lrc',
      filename: `${filename.replace(/\.[^.]+$/, '')}.lrc`,
    })
    return true
  }

  const handleLyricsChange = (e: Event) => {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (ext !== 'txt' && ext !== 'lrc' && ext !== 'lyricsfile') return
    const reader = new FileReader()
    reader.onload = () => {
      const text = reader.result as string
      if (!text.trim()) return
      if (ext === 'lyricsfile') {
        void importLyricsfile(text, file.name).then((ok) => {
          if (!ok) {
            showNotification('That is not a valid .lyricsfile', 'error')
          }
        })
        return
      }
      handleLyricsUpload({
        text,
        format: ext as 'txt' | 'lrc',
        filename: file.name,
      })
    }
    reader.readAsText(file)
  }

  // ── Playback tracking ─────────────────────────────────────────────

  // The rule is shared with the iOS lyrics window (lyric-line-at.ts), which
  // has to light the line this does.
  const updateCurrentLine = () => {
    const idx = lyricLineAt(
      canonicalLrcLines(),
      lyricsLines().length,
      deps.elapsed(),
      deps.duration(),
    )
    if (idx !== null) setCurrentLineIdx(idx)
  }

  // ── Lyric line click ──────────────────────────────────────────────

  const handleLyricLineClick = (idx: number) => {
    let targetTime: number | null = null

    // If in LRC Gen mode, prioritize the newly mapped time for this line if available
    if (lrcGenMode()) {
      const timings = lrcGenWordTimings()[idx]
      if (timings !== undefined && Object.keys(timings).length > 0) {
        const firstMappedWordIdx = Math.min(...Object.keys(timings).map(Number))
        targetTime = timings[firstMappedWordIdx]
      } else if (lrcGenLineTimes()[idx] !== undefined) {
        targetTime = lrcGenLineTimes()[idx] ?? null
      }
    }

    // Fall back to previous canonical LRC time, or proportional time
    if (targetTime === null) {
      const canonical = canonicalLrcLines()
      if (canonical.length > 0 && idx < canonical.length) {
        targetTime = canonical[idx].time
      } else if (lyricsLines().length > 0 && deps.duration() > 0) {
        targetTime = (idx / lyricsLines().length) * deps.duration()
      }
    }

    if (targetTime === null) return
    deps.seekToWithWindow(targetTime)

    // In LRC gen mode, clicking a line sets it as the starting point
    // so the user can resume or fix a specific section without
    // redoing the entire song from the beginning.
    if (lrcGenMode()) {
      gen.focusGenLine(idx)
    }

    scroll.scrollToLine(idx)
  }

  // ── Edit mode helpers ─────────────────────────────────────────────

  const estimateWordTimings = (): WordTimingsMap => {
    const dur = deps.duration()
    const lrc = lrcLines()
    const hasLrc = lrc.length > 0
    const lines: string[] = hasLrc ? lrc.map((l) => l.text) : lyricsLines()
    const lineTimes: number[] = hasLrc
      ? lrc.map((l) => l.time)
      : lines.map((_, i) => (dur > 0 ? (i / lines.length) * dur : i * 3))
    const lineEndTimes: number[] = hasLrc
      ? lrc.map((l, i) => (i + 1 < lrc.length ? lrc[i + 1].time : l.time + 3))
      : lines.map((_, i) =>
          dur > 0 ? ((i + 1) / lines.length) * dur : (i + 1) * 3,
        )

    const timings: WordTimingsMap = {}
    for (let i = 0; i < lines.length; i++) {
      if (hasLrc) {
        if (lines[i] === '~Rest~') continue
        const parsed = parseLrcWordTimings(lines[i], lineTimes[i])
        if (parsed !== null) {
          timings[i] = [...parsed.wordTimes]
          continue
        }
      }
      const words = lines[i].split(/\s+/).filter((w: string) => w.length > 0)
      if (words.length === 0) continue
      const lineDur = Math.max(0.1, lineEndTimes[i] - lineTimes[i])
      const charTotal = words.reduce((sum, w) => sum + w.length, 0) || 1
      let charPos = 0
      timings[i] = words.map((w) => {
        const start = lineTimes[i] + (charPos / charTotal) * lineDur
        charPos += w.length
        return Math.round(start * 1000) / 1000
      })
    }
    return timings
  }

  const openWordPopover = (
    lineIdx: number,
    wordIdx: number,
    word: string,
    e: MouseEvent,
  ) => {
    e.stopPropagation()
    setEditPopover({ lineIdx, wordIdx, word })
  }

  const closeWordPopover = () => setEditPopover(null)

  const commitPopoverValue = (value: string) => {
    const pop = editPopover()
    if (!pop) return
    const parsed = parseTimeInput(value)
    if (parsed !== null) {
      handleWordTimeEdit(pop.lineIdx, pop.wordIdx, value)
    }
    setEditPopover(null)
  }

  /** Lines the editor only shows an even spread for, until one is edited. */
  let guessedLines = new Set<number>()

  const toggleEditMode = () => {
    if (editMode()) {
      setEditBuffer({})
      setEditMode(false)
      return
    }
    const buffer = {
      ...estimateWordTimings(),
      ...structuredClone(wordTimings()),
    }
    // In a song with word times of its own, the spread a line without any
    // starts from is not saved as if somebody had timed it.
    const lrc = lrcLines()
    const guessed = Object.keys(buffer)
      .map(Number)
      .filter(
        (i) =>
          wordTimings()[i] === undefined &&
          (lrc[i] === undefined ||
            parseLrcWordTimings(lrc[i].text, lrc[i].time) === null),
      )
    guessedLines = new Set(
      guessed.length < Object.keys(buffer).length ? guessed : [],
    )
    setEditBuffer(buffer)
    setEditMode(true)
  }

  const handleLineTimeEdit = (lineIdx: number, value: string) => {
    const parsed = parseTimeInput(value)
    if (parsed === null) return
    guessedLines.delete(lineIdx)
    const prev = editBuffer()
    const oldStart = prev[lineIdx]?.[0] ?? 0
    const delta = parsed - oldStart
    const next: WordTimingsMap = {}
    for (const key of Object.keys(prev)) next[+key] = [...prev[+key]]
    if (prev[lineIdx] !== undefined) {
      next[lineIdx] = prev[lineIdx].map((t) =>
        Math.max(0, Math.round((t + delta) * 1000) / 1000),
      )
    }
    setEditBuffer(next)
  }

  const handleWordTimeEdit = (
    lineIdx: number,
    wordIdx: number,
    value: string,
  ) => {
    const parsed = parseTimeInput(value)
    if (parsed === null) return
    guessedLines.delete(lineIdx)
    const next: WordTimingsMap = {}
    for (const key of Object.keys(editBuffer()))
      next[+key] = [...editBuffer()[+key]]
    if (next[lineIdx] === undefined) next[lineIdx] = []
    const line = [...next[lineIdx]]
    line[wordIdx] = parsed
    next[lineIdx] = line
    setEditBuffer(next)
  }

  const getEditWordTime = (lineIdx: number, wordIdx: number): number => {
    return editBuffer()[lineIdx]?.[wordIdx] ?? 0
  }

  const getEditLineTime = (lineIdx: number): number => {
    return editBuffer()[lineIdx]?.[0] ?? 0
  }

  const handleSaveEdits = () => {
    const merged = { ...wordTimings(), ...editBuffer() }
    for (const lineIdx of guessedLines) delete merged[lineIdx]
    // Start edits invalidate marker-authored ends/curves. The previous mapped
    // version remains available in the version menu.
    setWordEndTimings({})
    setWordSweepTimings({})

    const filename = loadPersistedLyrics()?.filename ?? 'edited.lrc'
    const canonical = canonicalLrcLines()
    const hasCanonical = canonical.length > 0

    let text: string
    if (hasCanonical) {
      const lineTimes = canonical.map(
        (e) => merged[e.lrcIndex]?.[0] ?? e.writtenTime,
      )
      text = buildLrcTextFromCanonical(canonical, lineTimes, merged)
    } else {
      text = lyricsLines()
        .map((line, i) => {
          if (!line.trim()) return ''
          const baseTime =
            merged[i]?.[0] ??
            (deps.duration() > 0
              ? (i / lyricsLines().length) * deps.duration()
              : i * 3)
          return `[${formatTimeLrcWord(baseTime)}] ${line}`
        })
        .filter((line) => line !== '')
        .join('\n')
    }

    const { lines: parsedEntries, sourceCount } = parseLrcEntries(text)
    const reordered =
      parsedEntries.length !== sourceCount ||
      parsedEntries.some((entry, idx) => entry.sourceIndex !== idx)
    let finalText = text
    let finalWordTimings = merged
    if (reordered) {
      const emitted = text.split('\n').filter((line) => line !== '')
      finalText = parsedEntries
        .map((entry) => emitted[entry.sourceIndex])
        .join('\n')
      const remapped: WordTimingsMap = {}
      for (let idx = 0; idx < parsedEntries.length; idx++) {
        const times = merged[parsedEntries[idx].sourceIndex]
        if (times !== undefined) remapped[idx] = times
      }
      finalWordTimings = remapped
    }

    setWordTimings(finalWordTimings)
    setRawLyricsText(finalText)
    persistLyrics(
      finalText,
      'lrc',
      filename,
      finalWordTimings,
      undefined,
      'edited',
    )
    keepBlocksOnLines(() => {
      setLrcLines(
        parsedEntries.map(({ time, text: lineText }) => ({
          time,
          text: lineText,
        })),
      )
      setLyricsLines([])
    })
    setEditMode(false)
    setEditBuffer({})
  }

  // ── Lyrics text editing ───────────────────────────────────────────
  // Rewrite the words themselves (fix typos, drop or add lines) while the
  // untouched lines keep their word-level timings verbatim. Saves as the
  // 'edited' version; see src/lib/whisper-lyrics.ts for the row model.
  // (The textEditMode signal lives with the other signals above.)

  const beginTextEdit = () => {
    if (lrcLines().length === 0 && lyricsLines().length === 0) return
    setEditMode(false)
    setTextEditMode(true)
  }

  const cancelTextEdit = () => {
    setTextEditMode(false)
  }

  const applyTextEdit = (rows: LyricsEditRow[]) => {
    // Mirror buildEditedLrc's dropping of empty timed rows so the timing
    // maps (keyed by the NEW line index) line up with the emitted lines.
    const kept = rows.filter(
      (row) => row.time === null || buildEditedLrc([row]) !== '',
    )
    const text = buildEditedLrc(kept)
    if (text.trim() === '') {
      // Nothing left to save — the UI disables Save on empty rows anyway.
      setTextEditMode(false)
      return
    }

    const isLrc = LRC_LINE_RE.test(text)
    const wt: WordTimingsMap = {}
    const wet: WordTimingsMap = {}
    const wst: WordSweepTimingsMap = {}
    if (isLrc) {
      // Untouched lines (rawText emitted verbatim) carry their word timings
      // to the line's new position; edited/added lines start unmapped.
      const sourceWt = wordTimings()
      const sourceWet = wordEndTimings()
      const sourceWst = wordSweepTimings()
      kept.forEach((row, i) => {
        if (row.rawText === null || row.originalIndex === null) return
        const src = row.originalIndex
        if (sourceWt[src] !== undefined) wt[i] = sourceWt[src]
        if (sourceWet[src] !== undefined) wet[i] = sourceWet[src]
        if (sourceWst[src] !== undefined) wst[i] = sourceWst[src]
      })
    }
    const hasWt = Object.keys(wt).length > 0
    const hasExtension =
      Object.keys(wet).length > 0 || Object.keys(wst).length > 0

    const version: LyricsVersion = {
      kind: 'edited',
      text,
      wordTimings: hasWt ? wt : undefined,
      wordEndTimings: Object.keys(wet).length > 0 ? wet : undefined,
      wordSweepTimings: Object.keys(wst).length > 0 ? wst : undefined,
      createdAt: Date.now(),
    }
    applyVersionToLive(version)
    // persistLyrics upserts the 'edited' version and makes it active.
    persistLyrics(
      text,
      isLrc ? 'lrc' : 'txt',
      loadPersistedLyrics()?.filename ?? 'lyrics.lrc',
      hasWt ? wt : undefined,
      undefined,
      'edited',
      hasExtension ? { wordEndTimings: wet, wordSweepTimings: wst } : undefined,
    )
    setTextEditMode(false)
  }

  const importWhisperLyrics = (segments: WhisperSegment[]): boolean => {
    const text = segmentsToLrc(segments)
    if (text === '') return false
    const version: LyricsVersion = {
      kind: 'whisper',
      text,
      createdAt: Date.now(),
    }
    applyVersionToLive(version)
    // persistLyrics upserts the 'whisper' version and makes it active.
    persistLyrics(
      text,
      'lrc',
      loadPersistedLyrics()?.filename ?? 'lyrics.lrc',
      undefined,
      undefined,
      'whisper',
    )
    // Whisper drafts always want a cleanup pass — open the editor directly.
    setTextEditMode(true)
    return true
  }

  // ── LRC mapping session ──────────────────────────────────────────
  //
  // Its own controller: see ./useLrcGenController.ts. The deps below are the
  // state it reads or writes but does not own. Accessors declared later in
  // this function (canonicalLrcLines, genViewData) are passed as arrows so
  // the reference is resolved on call rather than at wiring time.
  const gen = useLrcGenController({
    sessionId: deps.sessionId,
    elapsed: deps.elapsed,
    playing: deps.playing,
    duration: deps.duration,
    seekToWithWindow: deps.seekToWithWindow,
    melodyNotes: deps.melodyNotes,
    lyricsLines,
    setLyricsLines,
    lrcLines,
    setLrcLines,
    rawLyricsText,
    setRawLyricsText,
    lyricsSource,
    setLyricsSource,
    canonicalLrcLines: () => canonicalLrcLines(),
    wordTimings,
    setWordTimings,
    wordEndTimings,
    setWordEndTimings,
    wordSweepTimings,
    setWordSweepTimings,
    editBuffer,
    setEditMode,
    blocks,
    blockInstances,
    getBlockById,
    getBlockForLine,
    keepBlocksOnLines: (timeLines) => keepBlocksOnLines(timeLines),
    genViewData: () => genViewData(),
    loadPersistedLyrics,
    persistLyrics,
  })

  const {
    lrcGenMode,
    lrcGenInputMode,
    setLrcGenInputMode,
    lrcGenPass,
    setLrcGenPass,
    lrcGenLineIdx,
    lrcGenWordIdx,
    lrcGenLineTimes,
    setLrcGenLineTimes,
    lrcGenWordTimings,
    setLrcGenWordTimings,
    lrcGenWordEndTimings,
    lrcGenWordSweepTimings,
    lrcTimingOffsetMs,
    setLrcTimingOffsetMs,
    previewLineIdx,
    previewLoop,
    setPreviewLoop,
    liveHighlight,
    setLiveHighlight,
    highlightWord,
    toggleLinePreview,
    stopLinePreview,
    startLrcGen,
    handleNextLine,
    handleNextWord,
    handleMarkerSample,
    handleRedoCurrentLine,
    redoTargetLine,
    handleLrcGenFinish,
    handleLrcGenReset,
    applyAutoWordSync,
    wordPassProgress,
    isLineTouched,
    getGenLines,
    getGenWords,
    isTemplateMappedInGen,
    flushLrcGenProgress,
    clearLrcGenProgress,
  } = gen

  // ── Untimed lyrics, timed from the song's notes ─────────────────
  //
  // A paste, a .txt or an LRCLIB record with plain lyrics only used to be
  // spread evenly over the whole song: line 1 lit at 0:00, a line typically
  // 5 to 15 s out. With the vocal's notes in hand, the lines are placed on
  // the singing instead (lyrics-automap.ts) and kept as a version of their
  // own, Auto-timed, over the untimed Original.
  //
  // It is a rule, not a step of the import: whenever the untimed Original is
  // up and the notes are in, in either order. Lyrics brought in before the
  // notes (an analysis still running; on a phone, the notes read only when
  // the mic is first turned on) are timed when the notes come, on this visit
  // or a later one. Never over a mapping: only while nothing else has been
  // made of the lyrics (no mapping, edit or Auto-timed version: a singer who
  // switched back to the Original keeps it), not while they are being mapped
  // or edited, and not after the singer deleted Auto-timed.

  /** Untimed lyrics are up, nothing has timed them in any version, and
   *  nothing maps, edits or marks them now. */
  const untimedOriginalUp = (): boolean => {
    const text = rawLyricsText()
    const kind = activeVersionKind()
    return (
      // The Original, or a text edit of it (a typo fixed before the notes
      // came is still untimed lyrics).
      (kind === 'imported' || kind === 'edited') &&
      lrcLines().length === 0 &&
      text.trim() !== '' &&
      // A pasted LRC whose first line is a tag ("[ar:...]") comes in as text;
      // its own times stand.
      !LRC_LINE_RE.test(text) &&
      // Word times do not count: a singer who goes back from them gets the
      // lyrics timed as they were without them.
      !lyricsVersions().some((v) => v.kind !== 'word-times' && isTimed(v)) &&
      !autoTimeDeclined() &&
      !editMode() &&
      !textEditMode() &&
      !lrcGenMode() &&
      !blockMarkMode() &&
      // A tap-along left part-way on these lyrics is the singer's to finish.
      !gen.hasTapProgress()
    )
  }

  /** Times `text` from `notes` as the active version; false when the notes
   *  cannot carry the lines. */
  const autoTime = (text: string, notes: readonly TimedNote[]): boolean => {
    const lrc = automappedLrc(text, notes)
    if (lrc === null) return false
    // Read before the resets below: reading the stored lyrics puts their
    // repeats back as it goes.
    const filename = loadPersistedLyrics()?.filename ?? 'lyrics.txt'
    // A mapping of its own: no word times, sweeps or repeats carried over.
    setWordTimings({})
    setWordEndTimings({})
    setWordSweepTimings({})
    setBlocks([])
    setBlockInstances({})
    setRawLyricsText(lrc)
    setLrcLines(parseLrcFile(lrc))
    setLyricsLines([])
    persistLyrics(
      lrc,
      'lrc',
      `${filename.replace(/\.[^.]+$/, '')}.lrc`,
      undefined,
      undefined,
      'auto-time',
    )
    showNotification(KARAOKE_STAGE.linesTimed, 'info')
    return true
  }

  // Notes that could not carry these lines are not tried again until the
  // notes or the lyrics change.
  let triedInVain: { notes: readonly TimedNote[]; text: string } | null = null
  const timeIfDue = (): void => {
    const notes = deps.vocalNotes?.() ?? []
    if (notes.length === 0 || !untimedOriginalUp()) return
    const text = rawLyricsText()
    if (triedInVain?.notes === notes && triedInVain.text === text) return
    triedInVain = autoTime(text, notes) ? null : { notes, text }
  }

  // Looked at again once whatever changed has finished: an import sets the
  // text, the versions and the lines one after another, and timing the
  // lyrics halfway through would be undone by the rest of it.
  let alive = true
  onCleanup(() => {
    alive = false
  })
  let queued = false
  createEffect(() => {
    if ((deps.vocalNotes?.() ?? []).length === 0 || !untimedOriginalUp()) {
      return
    }
    if (queued) return
    queued = true
    queueMicrotask(() => {
      queued = false
      if (alive) untrack(timeIfDue)
    })
  })

  /** Hand `text` to the browser as a download named `name`. */
  const saveTextFile = (text: string, name: string, type: string) => {
    const blob = new Blob([text], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  /** The loaded lyrics' file name without what a download puts after it. */
  const lyricsBaseName = () =>
    (loadPersistedLyrics()?.filename ?? 'lyrics')
      .replace(/\.[^.]+$/, '')
      .replace(/\.mercurypitch$/, '')

  const handleDownloadLrc = () => {
    let lrcText = ''
    const wt = wordTimings()

    if (lrcLines().length > 0) {
      lrcText = buildLrcTextFromCanonical(canonicalLrcLines(), undefined, wt)
    } else if (rawLyricsText()) {
      lrcText = buildWordLevelLrc(rawLyricsText().split('\n'), wt)
    } else if (lyricsLines().length > 0) {
      lrcText = buildWordLevelLrc(lyricsLines(), wt)
    }

    if (!lrcText.trim()) return
    lrcText = withLrcTimingMetadata(lrcText, {
      wordEndTimings: wordEndTimings(),
      wordSweepTimings: wordSweepTimings(),
    })

    saveTextFile(
      lrcText,
      `${lyricsBaseName()}.mercurypitch.lrc`,
      'text/plain;charset=utf-8',
    )
  }

  /**
   * Download the lyrics as Enhanced LRC for music players.
   *
   * The same timings as the MercuryPitch LRC above, in the form other players
   * read: angle-bracket word stamps, bare stamps for rests and line ends, and
   * none of this app's own tags. The stored times need no correction: the
   * mapper's reaction time is taken off each tap as it is recorded, an applied
   * global shift is written into the stores, and an imported `[offset:]` tag
   * is applied to the line and word starts as the file is parsed. So no
   * `[offset:]` tag is written.
   */
  const handleDownloadEnhancedLrc = () => {
    const rows = canonicalLrcLines()
    const plainLines =
      rawLyricsText() !== '' ? rawLyricsText().split('\n') : lyricsLines()
    const title = stripAudioExtension(deps.songTitle ?? '')

    const text = buildEnhancedLrc(
      rows.length > 0
        ? rows
        : enhancedLrcEntriesFromPlainLines(plainLines, wordTimings()),
      {
        wordTimings: wordTimings(),
        wordEndTimings: wordEndTimings(),
        // A block marked before the lyrics were timed counted the lines
        // alone. Which of the two isn't saved, so both lines go without an
        // end.
        sungAgain: new Set([
          ...repeatRanges().map(({ endLrc }) => endLrc - 1),
          ...repeatedRows().map(({ startRow, len }) => startRow + len - 1),
        ]),
        title: title === 'Unknown' ? undefined : title,
      },
    )
    if (text === '') return
    // The song's own name: a player finds the lyrics beside a song by it.
    saveTextFile(text, `${lyricsBaseName()}.lrc`, 'text/plain;charset=utf-8')
  }

  /**
   * Download the mapping as a lyricsfile 1.0 document.
   *
   * Enhanced LRC stays the default export because it is what every other
   * player reads. This one carries what LRC cannot: per-word end times, the
   * duration, and the global offset — plus the sub-word splits, namespaced so
   * a reader that drops them still has a valid word-synced file.
   */
  const handleDownloadLyricsfile = () => {
    const canonical = canonicalLrcLines()
    const stores = {
      wordTimings: wordTimings(),
      wordEndTimings: wordEndTimings(),
      wordSweepTimings: wordSweepTimings(),
    }
    // Timed lyrics: each written line takes its own timings, renumbered past
    // the rests, with its inline stamps when the mapper recorded none
    // (lyricsfileInputFromCanonical). Plain text is numbered as it stands.
    const timed =
      canonical.length > 0
        ? lyricsfileInputFromCanonical(canonical, stores)
        : {
            lines: (rawLyricsText() !== ''
              ? rawLyricsText().split('\n')
              : lyricsLines()
            ).map((text) => ({ time: 0, text })),
            ...stores,
          }
    if (timed.lines.length === 0) return

    const title = stripAudioExtension(deps.songTitle ?? '').trim()
    const text = serialiseLyricsfile({
      ...timed,
      metadata: {
        title: title === '' || title === 'Unknown' ? undefined : title,
        durationMs: deps.duration() > 0 ? deps.duration() * 1000 : undefined,
      },
    })

    saveTextFile(
      text,
      `${lyricsBaseName()}.lyricsfile`,
      'text/yaml;charset=utf-8',
    )
  }

  const scroll = useLyricsScrollController({
    playing: deps.playing,
    currentLineIdx: () => currentLineIdx(),
    lyricsSource,
    editMode,
    lrcGenMode,
    lrcGenLineIdx,
  })
  const { userScrolled, setUserScrolled } = scroll

  // ── Memos ────────────────────────────────────────────────────────

  const baseCanonicalLrcLines = createMemo<CanonicalLrcEntry[]>(() => {
    const lrc = lrcLines()
    if (lrc.length === 0) return []
    return buildCanonicalEntries(lrc, deps.duration())
  })

  /**
   * The file lines of one pass of a block. A block marked on timed lyrics
   * counts the rows on the screen, the app's own rests included. One that
   * starts on such a rest was marked before the lyrics were timed and counts
   * lines, as do all of them until then.
   */
  const linesOfPass = (
    base: readonly CanonicalLrcEntry[],
    startRow: number,
    len: number,
  ): number[] =>
    (base[startRow]?.lrcIndex ?? -1) < 0
      ? Array.from({ length: len }, (_, i) => startRow + i)
      : base
          .slice(startRow, startRow + len)
          .map((row) => row.lrcIndex)
          .filter((line) => line >= 0)

  /** The file lines somebody sings. */
  const sungLines = (): number[] => {
    const lrc = lrcLines()
    const texts = lrc.length > 0 ? lrc.map((line) => line.text) : lyricsLines()
    return texts.flatMap((text, i) =>
      text.trim() === '' || text === '~Rest~' ? [] : [i],
    )
  }

  /**
   * Time the lines anew and keep every block on the ones it was marked on:
   * with other times, other rests stand between them.
   */
  const keepBlocksOnLines = (timeLines: () => void): void => {
    const marked = blocks()
    const before = { base: baseCanonicalLrcLines(), sung: sungLines() }
    timeLines()
    if (marked.length === 0) return
    const sung = sungLines()
    if (sung.length !== before.sung.length) return
    const base = baseCanonicalLrcLines()
    const rowOf = (line: number): number =>
      base.length === 0 ? line : base.findIndex((row) => row.lrcIndex === line)

    const moved = moveBlockRows(marked, blockInstances(), (first, last) => {
      const lines = linesOfPass(before.base, first, last - first + 1)
      const inPass = before.sung.flatMap((line, i) =>
        lines.includes(line) ? [sung[i]] : [],
      )
      return inPass.length === 0
        ? null
        : [rowOf(inPass[0]), rowOf(inPass[inPass.length - 1]) + 1]
    })
    setBlocks(moved.blocks)
    setBlockInstances(moved.blockInstances)
    persistBlocks(moved.blocks, moved.blockInstances)
  }

  /** The blocks sung several times and written once, by the rows saved. */
  const repeatedRows = createMemo(() => {
    const instances = blockInstances()
    return blocks().flatMap((b) => {
      // An instance is either the template's full index list ([s, s+1, …]) or a
      // detected [start, end) pair; both start at inst[0] and span lineIndices.
      const len = b.lineIndices.length
      if (b.repeatCount <= 1 || len === 0) return []
      return (instances[b.id] ?? []).map(([startRow]) => ({
        startRow,
        len,
        repeatCount: b.repeatCount,
      }))
    })
  })

  /** The same blocks by file line. */
  const repeatRanges = createMemo<RepeatRange[]>(() => {
    const base = baseCanonicalLrcLines()
    return repeatedRows().map(({ startRow, len, repeatCount }) => {
      const lines = linesOfPass(base, startRow, len)
      return {
        startLrc: lines[0],
        endLrc: Math.max(...lines) + 1,
        repeatCount,
      }
    })
  })

  const canonicalLrcLines = createMemo<CanonicalLrcEntry[]>(() => {
    const base = baseCanonicalLrcLines()
    if (base.length === 0) return []
    // Delay rests that follow a repeated block until all passes are sung.
    return applyRepeatBlocks(base, lrcLines(), repeatRanges())
  })

  const stableParsedLyrics = createMemo(() => {
    const dur = deps.duration()
    const canonical = canonicalLrcLines()
    const txt = lyricsLines()

    const map = new Map<
      number,
      {
        time: number
        endTime: number
        words: string[]
        key: string
        wordTimes?: number[]
        wordEndTimes?: number[]
        wordSweeps?: Record<number, WordSweepPoint[]>
        leadInFrom?: number
      }
    >()

    if (canonical.length > 0) {
      canonical.forEach((entry, i) => {
        // Find endTime by looking ahead to the next entry, skipping ~Rest~
        // entries only when they're at nearly the same timestamp as the current
        // line (within 0.5s). Rests at the same timestamp would collapse
        // lineDuration to ~0, killing word-by-word progressive highlighting —
        // but rests substantially later represent real pauses in the song and
        // should be honored as endTime so highlighting doesn't stretch across
        // long gaps.
        let endTime = dur
        for (let j = i + 1; j < canonical.length; j++) {
          const next = canonical[j]
          const timeDiff = next.time - entry.time
          if (next.type === 'rest' && timeDiff < 0.5) continue
          endTime = next.time
          break
        }
        // The vocal knows when a line really ends: clamp the display end to
        // the analyzed notes (plus release) so the last word never sweeps
        // across the silence before the next line — and give a start-only
        // mapped last word its true end the same way. Rests keep their raw
        // span (their dots ARE the silence).
        const notes = deps.melodyNotes?.() ?? []
        let displayEnd = endTime
        let wordEndTimes =
          entry.lrcIndex >= 0 ? wordEndTimings()[entry.lrcIndex] : undefined
        if (entry.words.length > 0 && notes.length > 0) {
          displayEnd = clampLineEndToVocal(
            entry.time,
            endTime,
            notes,
            entry.wordTimes?.at(-1),
          )
          const lastIdx = (entry.wordTimes?.length ?? 0) - 1
          if (lastIdx >= 0 && wordEndTimes?.[lastIdx] === undefined) {
            const lastEnd = synthesizeLastWordEnd(
              entry.wordTimes,
              displayEnd,
              notes,
              endTime,
            )
            if (lastEnd !== undefined) {
              const filled = wordEndTimes ? [...wordEndTimes] : []
              filled[lastIdx] = lastEnd
              wordEndTimes = filled
            }
          }
        }
        map.set(i, {
          key: `lrc-${i}`,
          time: entry.time,
          endTime: displayEnd,
          words: entry.words,
          wordTimes: entry.wordTimes,
          wordEndTimes,
          wordSweeps:
            entry.lrcIndex >= 0
              ? wordSweepTimings()[entry.lrcIndex]
              : undefined,
          // Carried through so surfaces that render from this map alone —
          // zen karaoke — can show the run-in cue without re-deriving it and
          // drifting from the canonical rule.
          leadInFrom: entry.leadInFrom,
        })
      })
      return map
    }
    if (txt.length > 0 && dur > 0) {
      txt.forEach((text, i) => {
        const words = text.split(/\s+/).filter((w: string) => w.length > 0)
        const startTime = (i / txt.length) * dur
        const endTime = ((i + 1) / txt.length) * dur
        map.set(i, { key: `txt-${i}`, time: startTime, endTime, words })
      })
      return map
    }
    return map
  })

  const blockStarts = createMemo(() => {
    const starts = new Map<
      number,
      {
        blockId: string
        label: string
        instanceIdx: number
        isTemplate: boolean
        repeatCount: number
        color: string
        startLine: number
        endLine: number
      }
    >()
    for (const [blockId, instances] of Object.entries(blockInstances())) {
      const block = getBlockById(blockId)
      if (!block) continue
      const color = getBlockColor(blockId)
      for (let i = 0; i < instances.length; i++) {
        const [s, e] = instances[i]
        starts.set(s, {
          blockId,
          label: block.label,
          instanceIdx: i,
          isTemplate: i === 0,
          repeatCount: block.repeatCount,
          color,
          startLine: s,
          endLine: e,
        })
      }
    }
    return starts
  })

  const displayLines = createMemo<DisplayLine[]>(() => {
    const raw = rawLyricsText()
    const ll = lyricsLines()
    const lrc = lrcLines()

    if (lrc.length > 0) {
      const canonical = canonicalLrcLines()
      return canonical.flatMap((entry) => {
        const isRest = entry.type === 'rest'
        const gapStart = entry.gapStart ?? entry.time
        const gapEnd = entry.gapEnd ?? entry.time
        // A zero-length explicit sentinel does not describe an actual pause.
        // Keep it in canonical data for round-tripping, but never place it
        // between visible lyric lines.
        if (isRest && gapEnd <= gapStart) return []
        return [
          {
            text: entry.text,
            isBlank: false,
            isRest,
            lyricsIndex: entry.canonicalIndex,
            restGapStart: entry.gapStart,
            restGapEnd: entry.gapEnd,
            restDotCount: entry.dotCount,
            leadInFrom: entry.leadInFrom,
          },
        ]
      })
    }
    if (!raw || ll.length === 0) return []

    const rawLines = raw.split('\n')
    let lyricIdx = 0
    return rawLines.map((rawLine) => {
      const trimmed = rawLine.trim()
      if (trimmed === '') {
        return { text: '', isBlank: true, isRest: false, lyricsIndex: -1 }
      }
      const idx = lyricIdx
      lyricIdx++
      return { text: trimmed, isBlank: false, isRest: false, lyricsIndex: idx }
    })
  })

  const lyricsSections = createMemo(() => {
    const lines =
      lrcLines().length > 0 ? lrcLines().map((l) => l.text) : lyricsLines()
    const sections: number[][] = []
    let current: number[] = []
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim() === '') {
        if (current.length > 0) {
          sections.push(current)
          current = []
        }
      } else {
        current.push(i)
      }
    }
    if (current.length > 0) sections.push(current)
    return sections
  })

  const hasMultipleSections = createMemo(() => lyricsSections().length >= 2)

  const genViewData = createMemo(() => {
    const lines = getGenLines()
    const canonical = lrcLines().length > 0 ? canonicalLrcLines() : undefined
    const curLine = lrcGenLineIdx()
    const curWord = lrcGenWordIdx()
    const lineTimes = lrcGenLineTimes()
    const wordTimes = lrcGenWordTimings()
    // Pointer samples can arrive at display frequency. The active marker uses
    // markerVisual for live progress, so rebuilding every song row here would
    // only create redundant work. Word/line transitions still rerun this memo
    // and pick up the latest completed timing data.
    const wordEnds = untrack(lrcGenWordEndTimings)
    const wordSweeps = untrack(lrcGenWordSweepTimings)
    return lines.map((line: string, i: number) => {
      const words = getGenWords(line)
      const entry = canonical?.[i]
      const blockForLine = getBlockForLine(i)
      const instance = blockForLine
        ? blockInstances()[blockForLine.blockId]?.[blockForLine.instanceIdx]
        : undefined
      // A repeat folds into one row, and opens while its words or a later line
      // of it are being tapped: the singer has to see them.
      const isPlaceholder =
        blockForLine !== null &&
        !blockForLine.isTemplate &&
        isTemplateMappedInGen(blockForLine.blockId) &&
        !(
          instance !== undefined &&
          (curLine > instance[0] || (curLine === instance[0] && curWord > 0)) &&
          curLine < instance[1]
        )
      const block = blockForLine
        ? getBlockById(blockForLine.blockId)
        : undefined
      return {
        index: i,
        line,
        words,
        isRest: entry?.type === 'rest' || line.trim() === '~Rest~',
        restGapStart: entry?.gapStart,
        restGapEnd: entry?.gapEnd,
        restDotCount: entry?.dotCount,
        isCurrent: i === curLine,
        isDone: i < curLine,
        isFuture: i > curLine,
        // Cursor position is not mapped-ness. A resumed session carries the
        // song's existing timings, so plenty of lines ahead of the cursor are
        // already mapped and dimming them like blanks said otherwise.
        isMapped: lineTimes[i] !== undefined,
        isSessionMapped: isLineTouched(i),
        lineTime: lineTimes[i],
        wordTimes: wordTimes[i],
        wordEndTimes: wordEnds[i],
        wordSweeps: wordSweeps[i] ?? {},
        activeWordIdx: i === curLine ? curWord : -1,
        blockInfo: blockForLine,
        blockLabel: block?.label,
        isPlaceholder,
        isPlaceholderStart: isPlaceholder && i === instance?.[0],
      }
    })
  })

  // ── Cleanup ──────────────────────────────────────────────────────

  onCleanup(() => {
    flushLrcGenProgress()
  })

  // ── Return ────────────────────────────────────────────────────────

  return {
    // Signals
    lyricsLines,
    setLyricsLines,
    lrcLines,
    setLrcLines,
    rawLyricsText,
    setRawLyricsText,
    currentLineIdx,
    setCurrentLineIdx,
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
    lyricsAlign,
    setLyricsAlign,
    editMode,
    setEditMode,
    wordTimings,
    setWordTimings,
    wordEndTimings,
    wordSweepTimings,
    editBuffer,
    setEditBuffer,
    editPopover,
    setEditPopover,
    lrcGenMode,
    lrcGenPass,
    setLrcGenPass,
    wordPassProgress,
    genShiftMs: gen.genShiftMs,
    shiftGenTimings: gen.shiftGenTimings,
    wordMarkers: gen.wordMarkers,
    activeWordMarker: gen.activeWordMarker,
    showWordMarkers: gen.showWordMarkers,
    setShowWordMarkers: gen.setShowWordMarkers,
    focusGenWord: gen.focusGenWord,
    moveWordStart: gen.moveWordStart,
    letterMode: gen.letterMode,
    setLetterMode: gen.setLetterMode,
    letterTarget: gen.letterTarget,
    openLetterTarget: gen.openLetterTarget,
    closeLetterTarget: gen.closeLetterTarget,
    letterSplits: gen.letterSplits,
    setLetterSplit: gen.setLetterSplit,
    clearLetterSplit: gen.clearLetterSplit,
    suggestSyllableSplits: gen.suggestSyllableSplits,
    syllableSuggestState: gen.syllableSuggestState,
    previewLineIdx,
    previewLoop,
    setPreviewLoop,
    liveHighlight,
    setLiveHighlight,
    highlightWord,
    toggleLinePreview,
    stopLinePreview,
    lrcGenInputMode,
    setLrcGenInputMode,
    lrcTimingOffsetMs,
    setLrcTimingOffsetMs,
    lrcGenLineIdx,
    lrcGenWordIdx,
    lrcGenLineTimes,
    lrcGenWordTimings,
    lrcGenWordEndTimings,
    lrcGenWordSweepTimings,
    setLrcGenLineTimes,
    setLrcGenWordTimings,
    blocks,
    setBlocks,
    blockInstances,
    setBlockInstances,
    blockMarkMode,
    setBlockMarkMode,
    markStartLine,
    setMarkStartLine,
    markEndLine,
    setMarkEndLine,
    showBlockForm,
    setShowBlockForm,
    blockEditTarget,
    setBlockEditTarget,
    userScrolled,
    setUserScrolled,
    loopStartLyricIdx,
    setLoopStartLyricIdx,
    loopEndLyricIdx,
    setLoopEndLyricIdx,
    handleSetLoopLyric,

    // Memos
    canonicalLrcLines,
    stableParsedLyrics,
    blockStarts,
    displayLines,
    lyricsSections,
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
    handleWordTimeEdit,
    getEditWordTime,
    getEditLineTime,
    handleSaveEdits,
    openWordPopover,
    closeWordPopover,
    commitPopoverValue,
    estimateWordTimings,
    formatTimeMs,
    formatTimeLrcWord,
    parseTimeInput,

    // Actions — lyrics text editing (words, not timings)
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

    // Actions — block management
    handleMarkBlock,
    handleUnlinkInstance,
    handleDeleteBlock,
    handleAddInstance,
    handleEditBlock,
    getBlockColor,
    getBlockById,
    getBlockForLine,
    detectBlockInstances,

    // Helpers
    hasMultipleSections,

    // LRC gen persistence helpers (needed by handleDownloadLrc called from JSX)
    loadPersistedLyrics,
    persistLyrics,

    // Lyric versions (switch / delete between saved mappings)
    lyricsVersions,
    activeVersionKind,
    switchVersion,
    deleteVersion,
    clearLyrics,
  }
}
