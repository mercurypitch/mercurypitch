// ============================================================
// StemMixerFixedWorkspace — fixed 2-column layout
// ============================================================

import type { Component, JSX } from 'solid-js'
import type { Accessor, Setter } from 'solid-js'
import { Show } from 'solid-js'
import './StemMixerFixedWorkspace.css'
import type { MicInsight } from '@/features/mic-feedback/useMicInsights'
import type { FixedPanelId, WorkspaceLayout, } from '@/features/stem-mixer/useStemMixerLayoutController'
import type { LyricsAlign } from '@/features/stem-mixer/useStemMixerLyricsController'
import type { LyricsVersion, LyricsVersionKind } from '@/lib/lyrics-versions'
import type { AlignmentResult } from '@/lib/pitch-word-alignment'
import { karaokeFocus } from '@/stores/ui-store'
import { LyricsAlignSelect } from './LyricsAlignSelect'
import { LyricsVersionMenu } from './LyricsVersionMenu'
import { MicInsightHint } from './MicInsightHint'
import { PitchCanvasToolbar } from './PitchCanvasToolbar'
import type { MidiMelodyView } from './stem-mixer/MidiMelodyViewToggle'
import { MidiMelodyViewToggle } from './stem-mixer/MidiMelodyViewToggle'
import { PlayerLrcButton } from './stem-mixer/PlayerLrcButton'
import type { StemMixerLyricsPanelBodyProps } from './StemMixerLyricsPanelBody'
import { StemMixerLyricsPanelBody } from './StemMixerLyricsPanelBody'
import type { StemMixerMicMonitorProps } from './StemMixerMicMonitor'
import { StemMixerMicMonitor } from './StemMixerMicMonitor'
import type { StemMixerStemControlsProps } from './StemMixerStemControls'
import { StemMixerStemControls, StemStripViewToggle, } from './StemMixerStemControls'

interface StemMixerFixedWorkspaceProps {
  // Layout
  workspaceLayout: Accessor<WorkspaceLayout>
  /** A panel's height, or null for one that fills its column. */
  fixedPanelHeight: (id: FixedPanelId) => number | null
  handleFixedResizeStart: (id: string, e: PointerEvent) => void
  sidebarHidden: Accessor<boolean>

  // Canvas
  setCanvasRef: (id: string) => (el: HTMLCanvasElement) => void
  handleCanvasWheel: (e: WheelEvent) => void
  handleCanvasPointerDown: (e: PointerEvent) => void
  handleCanvasPointerMove: (e: PointerEvent) => void
  handleCanvasPointerUp: (e: PointerEvent) => void
  /** Right-click on a timeline canvas → loop context menu at the clicked time. */
  onCanvasContextMenu?: (e: MouseEvent) => void

  // Stem controls
  stemControls: Omit<StemMixerStemControlsProps, 'direction'>
  micMonitor: StemMixerMicMonitorProps

  // Lyrics panel body props
  lyricsPanel: Omit<
    StemMixerLyricsPanelBodyProps,
    'idSuffix' | 'showLyricNoteLabels' | 'alignmentResult'
  >

  // Lyrics header actions (not in lyricsPanel)
  handleForceSearch: () => void
  handleRemoveLyrics: () => void
  toggleEditMode: () => void
  beginTextEdit: () => void
  startLrcGen: () => void
  autoSyncWords: () => void
  lyricsVersions: Accessor<LyricsVersion[]>
  activeVersionKind: Accessor<LyricsVersionKind | null>
  switchVersion: (kind: LyricsVersionKind) => void
  deleteVersion: (kind: LyricsVersionKind) => void
  onGenerateFromVocal: () => void
  generatingFromVocal: Accessor<boolean>
  generatingLabel: Accessor<string>
  handleDownloadLrc: () => void
  handleDownloadEnhancedLrc: () => void
  handleDownloadLyricsfile: () => void
  lyricsFileInputRef: (el: HTMLInputElement) => void
  handleLyricsChange: (e: Event) => void
  setLyricsAlign: Setter<LyricsAlign>
  triggerChangeFile: () => void
  handlePasteLyricsHeader: () => void

  // Conditional MIDI
  showMidi: Accessor<boolean>
  /** The MIDI Melody panel shows its roll, or the same notes on a staff. */
  midiView: Accessor<MidiMelodyView>
  setMidiView: (view: MidiMelodyView) => void
  /** The Notes view's body; StemMixer builds it, the layout places it. */
  midiNotes: () => JSX.Element

  // Note labels toggle
  showNoteLabels: Accessor<boolean>
  setShowNoteLabels: Setter<boolean>
  showLyricLabels: Accessor<boolean>
  setShowLyricLabels: Setter<boolean>
  showLyricNoteLabels: Accessor<boolean>
  setShowLyricNoteLabels: Setter<boolean>
  showMicLine: Accessor<boolean>
  setShowMicLine: Setter<boolean>
  showUserNoteLabels: Accessor<boolean>
  setShowUserNoteLabels: Setter<boolean>
  showScoreDiffBars: Accessor<boolean>
  setShowScoreDiffBars: Setter<boolean>
  melodyAudio?: Accessor<boolean>
  onToggleMelodyAudio?: () => void

  // Mic-feedback message, shown in the Vocal Pitch panel header.
  micMessage: Accessor<string>
  micInsight: Accessor<MicInsight>
  // Live mic input level 0–1 (drives the "fill" meter) + whether mic is on.
  micLevel: Accessor<number>
  micActive: Accessor<boolean>

  // Whisper alignment
  whisperStatus: Accessor<string>
  whisperProgress: Accessor<number>
  transcribeElapsed: Accessor<number>
  alignmentResult: Accessor<AlignmentResult>
  startWhisperTranscription: () => void
  whisperLanguage: Accessor<string>
  setWhisperLanguage: Setter<string>

  // Focus mode panel visibility
  showWaveform: Accessor<boolean>
  showPitch: Accessor<boolean>
  showLyrics: Accessor<boolean>
}

export const StemMixerFixedWorkspace: Component<
  StemMixerFixedWorkspaceProps
> = (props) => {
  const lp = () => props.lyricsPanel
  const heightOf = (id: FixedPanelId): JSX.CSSProperties => {
    const height = props.fixedPanelHeight(id)
    return height === null ? {} : { height: `${height}px` }
  }
  return (
    <Show when={props.workspaceLayout() === 'fixed-2col'}>
      <div class="sm-fixed-layout">
        <div class="sm-fixed-main">
          {/* Left Column: Waveform Overview + Lyrics */}
          <div class="sm-fixed-col sm-fixed-col-left">
            <Show when={!karaokeFocus() || props.showWaveform()}>
              <div
                class="sm-workspace-panel"
                style={heightOf('overview')}
                data-fixed-panel="overview"
              >
                <div class="sm-panel-header">Waveform Overview</div>
                <canvas
                  ref={props.setCanvasRef('overview')}
                  class="sm-canvas sm-canvas-overview"
                  data-canvas-id="overview"
                  onPointerDown={(e) => props.handleCanvasPointerDown(e)}
                  onPointerMove={(e) => props.handleCanvasPointerMove(e)}
                  onPointerUp={(e) => props.handleCanvasPointerUp(e)}
                  onContextMenu={(e) => props.onCanvasContextMenu?.(e)}
                />
                <div
                  class="sm-resize-handle"
                  onPointerDown={(e) =>
                    props.handleFixedResizeStart('overview', e)
                  }
                  onContextMenu={(e) => e.preventDefault()}
                />
              </div>
            </Show>
            <Show when={!karaokeFocus() || props.showLyrics()}>
              {/* `sm-panel-fill`, not an inline `flex: 1; min-height: 0`:
                  inline styles outrank every stylesheet rule, so while that
                  lived here nothing could give the panel a floor
                  (StemMixerFixedWorkspace.css has it), and on a short window
                  it collapsed to a couple of pixels, taking the lyrics
                  search results with it. */}
              <div
                class="sm-workspace-panel sm-panel-fill"
                data-tour="mixer.lyrics"
              >
                <div class="sm-panel-header" data-tour="mixer.lyrics-actions">
                  Lyrics
                  <Show when={lp().lyricsSource() === 'api'}>
                    <span class="sm-lyrics-source">found</span>
                  </Show>
                  <Show when={lp().lyricsSource() === 'upload'}>
                    <span class="sm-lyrics-source sm-lyrics-source-upload">
                      uploaded
                    </span>
                  </Show>
                  <Show
                    when={
                      (lp().lyricsSource() === 'upload' && !lp().editMode()) ||
                      (lp().lyricsSource() === 'api' && !lp().editMode())
                    }
                  >
                    <button
                      class="sm-lyrics-edit-btn"
                      data-tour="mixer.lyric-source"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.handleForceSearch()
                      }}
                      title="Search Lyrics Online"
                      style={{ 'margin-right': '4px' }}
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
                        />
                      </svg>
                    </button>
                    <button
                      class="sm-lyrics-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.toggleEditMode()
                      }}
                      title="Edit word timings"
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M16.474 5.408l2.118 2.117-10.8 10.8-2.544.426.426-2.544 10.8-10.8zM13.296 2.38l1.414 1.414-1.908 1.908-1.414-1.414L13.296 2.38zM3.5 20.5h3l9.9-9.9-3-3L3.5 17.5v3z"
                        />
                      </svg>
                    </button>
                    <button
                      class="sm-lyrics-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.beginTextEdit()
                      }}
                      title="Edit lyrics text"
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M3 4h18v2H3V4zm0 5h9v2H3V9zm0 5h6v2H3v-2zm0 5h6v2H3v-2zm17.6-9.1c.4-.4.4-1 0-1.4l-1.1-1.1c-.4-.4-1-.4-1.4 0l-1.2 1.2 2.5 2.5 1.2-1.2zM10 17.5V20h2.5l6.2-6.2-2.5-2.5L10 17.5z"
                        />
                      </svg>
                    </button>
                    <button
                      class="sm-lyrics-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.handleRemoveLyrics()
                      }}
                      title="Remove lyrics"
                      aria-label="Remove lyrics"
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"
                        />
                      </svg>
                    </button>
                  </Show>
                  <Show
                    when={
                      lp().lyricsSource() !== 'none' &&
                      !lp().editMode() &&
                      !lp().lrcGenMode()
                    }
                  >
                    <button
                      class="sm-lyrics-gen-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.autoSyncWords()
                      }}
                      title="Auto word-sync: time every word from the vocal stem"
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M7.5 5.6 9 2l1.5 3.6L14 7l-3.5 1.4L9 12 7.5 8.4 4 7l3.5-1.4zm9 4.8L18 8l1.5 2.4L22 12l-2.5 1.6L18 16l-1.5-2.4L14 12l2.5-1.6zM9 16l1 2.5L12.5 20 10 21.5 9 24l-1-2.5L5.5 20 8 18.5 9 16z"
                        />
                      </svg>
                    </button>
                    <button
                      class="sm-lyrics-gen-btn"
                      data-tour="mixer.lyric-sync"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.startLrcGen()
                      }}
                      title="Map lyric timing with the marker or onset taps"
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
                        />
                      </svg>
                    </button>
                  </Show>
                  <LyricsVersionMenu
                    versions={props.lyricsVersions}
                    activeKind={props.activeVersionKind}
                    onSwitch={props.switchVersion}
                    onDelete={props.deleteVersion}
                    onGenerateFromVocal={props.onGenerateFromVocal}
                    generatingFromVocal={props.generatingFromVocal}
                    generatingLabel={props.generatingLabel}
                  />
                  <Show when={lp().lrcGenMode()}>
                    <span class="sm-lyrics-gen-label">LRC Gen</span>
                  </Show>
                  <Show
                    when={
                      lp().lyricsSource() !== 'none' &&
                      !lp().editMode() &&
                      !lp().lrcGenMode()
                    }
                  >
                    <button
                      class={`sm-lyrics-markmode-btn${lp().blockMarkMode() ? ' sm-lyrics-markmode-btn--active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        lp().setBlockMarkMode((prev) => !prev)
                        lp().setMarkStartLine(null)
                        lp().setMarkEndLine(null)
                      }}
                      title={
                        lp().blockMarkMode()
                          ? 'Exit mark mode'
                          : 'Mark repeat blocks'
                      }
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M3 3h18v4H3V3zm0 7h12v4H3v-4zm0 7h18v4H3v-4z"
                        />
                      </svg>
                    </button>
                  </Show>
                  <Show
                    when={lp().lyricsSource() !== 'none' && !lp().editMode()}
                  >
                    <button
                      class="sm-lyrics-download-btn"
                      data-tour="mixer.lyric-export"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.handleDownloadLrc()
                      }}
                      title="Download LRC file"
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"
                        />
                      </svg>
                    </button>
                    <PlayerLrcButton onSave={props.handleDownloadEnhancedLrc} />
                  </Show>
                  <Show
                    when={lp().lyricsSource() !== 'none' && !lp().editMode()}
                  >
                    <button
                      class="sm-lyrics-download-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.handleDownloadLyricsfile()
                      }}
                      title="Download .lyricsfile: carries word end times, the duration and any sub-word splits, which LRC has no room for"
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 7V3.5L18.5 9H13zM8 13h8v1.5H8V13zm0 3h8v1.5H8V16z"
                        />
                      </svg>
                    </button>
                  </Show>
                  <Show
                    when={lp().lyricsSource() === 'upload' && !lp().editMode()}
                  >
                    <button
                      class="sm-lyrics-change-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.triggerChangeFile()
                      }}
                      title="Change lyrics file"
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
                        />
                      </svg>
                    </button>
                    <button
                      class="sm-lyrics-paste-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.handlePasteLyricsHeader()
                      }}
                      title="Paste lyrics from clipboard"
                      style={{ 'margin-left': '4px' }}
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M19 2h-4.18C14.4.84 13.3 0 12 0S9.6.84 9.18 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm7 18H5V4h2v3h10V4h2v16z"
                        />
                      </svg>
                    </button>
                  </Show>
                  <Show when={lp().lyricsSource() === 'none'}>
                    <button
                      class="sm-lyrics-edit-btn"
                      data-tour="mixer.lyric-source"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.handleForceSearch()
                      }}
                      title="Search Lyrics Online"
                      style={{ 'margin-right': '4px' }}
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
                        />
                      </svg>
                    </button>
                    <button
                      class="sm-lyrics-upload-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.triggerChangeFile()
                      }}
                      title="Load LRC / TXT file"
                    >
                      <svg viewBox="0 0 24 24" width="11" height="11">
                        <path
                          fill="currentColor"
                          d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"
                        />
                      </svg>
                    </button>
                  </Show>
                  <input
                    type="file"
                    accept=".txt,.lrc,.lyricsfile"
                    ref={props.lyricsFileInputRef}
                    hidden
                    onChange={(e) => props.handleLyricsChange(e)}
                  />
                  <div class="sm-lyrics-toolbar">
                    <div class="sm-lyrics-zoom">
                      <button
                        class="sm-lyrics-zoom-btn"
                        onClick={() =>
                          lp().setLyricsFontSize((prev) =>
                            Math.max(0.45, +(prev - 0.1).toFixed(2)),
                          )
                        }
                        title="Smaller text"
                      >
                        A−
                      </button>
                      <button
                        class="sm-lyrics-zoom-btn"
                        onClick={() =>
                          lp().setLyricsFontSize((prev) =>
                            Math.min(4, +(prev + 0.1).toFixed(2)),
                          )
                        }
                        title="Larger text"
                      >
                        A+
                      </button>
                    </div>
                    <LyricsAlignSelect
                      lyricsAlign={lp().lyricsAlign}
                      setLyricsAlign={props.setLyricsAlign}
                      hitTarget="compact"
                    />
                    <Show when={lp().hasMultipleSections()}>
                      <div class="sm-lyrics-col-toggle">
                        <button
                          class={`sm-lyrics-col-btn${lp().lyricsColumns() === 1 ? ' sm-lyrics-col-active' : ''}`}
                          onClick={() => lp().setLyricsColumns(1)}
                          title="Single column"
                        >
                          <svg viewBox="0 0 24 24" width="10" height="10">
                            <rect
                              x="4"
                              y="4"
                              width="16"
                              height="16"
                              rx="1"
                              fill="currentColor"
                            />
                          </svg>
                        </button>
                        <button
                          class={`sm-lyrics-col-btn${lp().lyricsColumns() === 2 ? ' sm-lyrics-col-active' : ''}`}
                          onClick={() => lp().setLyricsColumns(2)}
                          title="Two columns"
                        >
                          <svg viewBox="0 0 24 24" width="10" height="10">
                            <rect
                              x="3"
                              y="4"
                              width="8"
                              height="16"
                              rx="1"
                              fill="currentColor"
                            />
                            <rect
                              x="13"
                              y="4"
                              width="8"
                              height="16"
                              rx="1"
                              fill="currentColor"
                            />
                          </svg>
                        </button>
                      </div>
                    </Show>
                    <Show when={props.alignmentResult().totalWords > 0}>
                      <button
                        class={`sm-lyrics-note-toggle${props.showLyricNoteLabels() ? ' active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          props.setShowLyricNoteLabels((prev) => !prev)
                        }}
                        title={
                          props.showLyricNoteLabels()
                            ? 'Hide note labels on words'
                            : 'Show note labels on words'
                        }
                      >
                        <svg viewBox="0 0 24 24" width="10" height="10">
                          <ellipse
                            cx="7"
                            cy="19"
                            rx="4"
                            ry="3"
                            fill="currentColor"
                          />
                          <rect
                            x="10"
                            y="4"
                            width="2.5"
                            height="15"
                            rx="1"
                            fill="currentColor"
                          />
                          <path
                            fill="currentColor"
                            d="M12.5 4 C14 4, 19 3, 20 8 C21 12, 17 11, 12.5 10 Z"
                          />
                        </svg>
                      </button>
                    </Show>
                  </div>
                </div>
                <StemMixerLyricsPanelBody
                  {...lp()}
                  idSuffix="-fixed"
                  showLyricNoteLabels={props.showLyricNoteLabels}
                  alignmentResult={props.alignmentResult}
                />
              </div>
            </Show>
          </div>

          {/* Right Column: Live Waveform + Vocal Pitch */}
          <div class="sm-fixed-col sm-fixed-col-right">
            <Show when={!karaokeFocus() || props.showWaveform()}>
              <div
                class="sm-workspace-panel"
                style={heightOf('live')}
                data-fixed-panel="live"
              >
                <div class="sm-panel-header">Live Waveform</div>
                <canvas
                  ref={props.setCanvasRef('live')}
                  class="sm-canvas sm-canvas-live"
                  data-canvas-id="live"
                />
                <div
                  class="sm-resize-handle"
                  onPointerDown={(e) => props.handleFixedResizeStart('live', e)}
                  onContextMenu={(e) => e.preventDefault()}
                />
              </div>
            </Show>
            <Show when={!karaokeFocus() || props.showPitch()}>
              <div
                class="sm-workspace-panel"
                classList={{
                  'sm-panel-fill': props.fixedPanelHeight('pitch') === null,
                }}
                style={heightOf('pitch')}
                data-fixed-panel="pitch"
                data-tour="mixer.pitch"
              >
                <div class="sm-panel-header">
                  Vocal Pitch
                  <Show when={props.micActive()}>
                    <div
                      class="sm-mic-meter"
                      title="Mic input level"
                      aria-hidden="true"
                      style={{ '--mic-level': String(props.micLevel()) }}
                    >
                      <div class="sm-mic-meter-fill" />
                    </div>
                  </Show>
                  <Show when={props.whisperStatus() === 'loading'}>
                    <span class="pitch-alignment-stats whisper-processing">
                      Loading whisper
                      {props.whisperProgress() > 0
                        ? ` (${Math.round(props.whisperProgress())}%)`
                        : '...'}
                    </span>
                  </Show>
                  <Show when={props.whisperStatus() === 'processing'}>
                    <span class="pitch-alignment-stats whisper-processing">
                      Transcribing
                      {props.transcribeElapsed() >= 0
                        ? ` (${props.transcribeElapsed()}s)`
                        : '...'}
                    </span>
                  </Show>
                  <Show
                    when={
                      props.whisperStatus() === 'done' &&
                      props.alignmentResult().totalWords > 0
                    }
                  >
                    <span
                      class="pitch-alignment-stats"
                      title={`${props.alignmentResult().mappedWords} of ${props.alignmentResult().totalWords} words mapped to pitch`}
                    >
                      {Math.round(props.alignmentResult().accuracy * 100)}%
                      mapped
                    </span>
                  </Show>
                  <Show when={props.whisperStatus() === 'ready'}>
                    <select
                      class="sm-whisper-lang-select"
                      value={props.whisperLanguage()}
                      onChange={(e) =>
                        props.setWhisperLanguage(e.currentTarget.value)
                      }
                      title="Whisper transcription language"
                    >
                      <option value="en">EN</option>
                      <option value="hr">HR</option>
                    </select>
                    <button
                      class="sm-transcribe-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        props.startWhisperTranscription()
                      }}
                      title="Transcribe words from vocal stem"
                    >
                      Transcribe
                    </button>
                  </Show>
                  <PitchCanvasToolbar
                    showNoteLabels={props.showNoteLabels}
                    setShowNoteLabels={props.setShowNoteLabels}
                    showLyricLabels={props.showLyricLabels}
                    setShowLyricLabels={props.setShowLyricLabels}
                    showMicLine={props.showMicLine}
                    setShowMicLine={props.setShowMicLine}
                    showUserNoteLabels={props.showUserNoteLabels}
                    setShowUserNoteLabels={props.setShowUserNoteLabels}
                    melodyAudio={props.melodyAudio}
                    onToggleMelodyAudio={props.onToggleMelodyAudio}
                    showScoreDiffBars={props.showScoreDiffBars}
                    setShowScoreDiffBars={props.setShowScoreDiffBars}
                  />
                </div>
                <canvas
                  ref={props.setCanvasRef('pitch')}
                  class="sm-canvas sm-canvas-pitch"
                  data-canvas-id="pitch"
                  onPointerDown={(e) => props.handleCanvasPointerDown(e)}
                  onPointerMove={(e) => props.handleCanvasPointerMove(e)}
                  onPointerUp={(e) => props.handleCanvasPointerUp(e)}
                  onContextMenu={(e) => props.onCanvasContextMenu?.(e)}
                />
                {/* Overlay the mic hint on the canvas (not in the fixed-height
                    header) so a long message can't balloon the header on
                    narrow panels. pointer-events:none lets canvas edits pass.
                    `width: max-content`: an absolute box at `left: 50%` is
                    only offered the right half of the lane to shrink into, so
                    without it the pill wrapped at half the lane's width into a
                    tall blob, whatever its max-width allowed. */}
                <MicInsightHint
                  message={props.micMessage}
                  insight={props.micInsight}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: '10px',
                    transform: 'translateX(-50%)',
                    width: 'max-content',
                    'max-width': 'calc(100% - 16px)',
                    'font-size': '0.7rem',
                    'z-index': '4',
                  }}
                />
                <div
                  class="sm-resize-handle"
                  onPointerDown={(e) =>
                    props.handleFixedResizeStart('pitch', e)
                  }
                  onContextMenu={(e) => e.preventDefault()}
                />
              </div>
            </Show>
            <Show when={props.showMidi()}>
              <div
                class="sm-workspace-panel"
                style={heightOf('midi')}
                data-fixed-panel="midi"
              >
                <div class="sm-panel-header">
                  MIDI Melody
                  <MidiMelodyViewToggle
                    view={props.midiView()}
                    onChange={props.setMidiView}
                  />
                </div>
                {/* Hidden, never unmounted: the frame loop holds its ref. */}
                <canvas
                  ref={props.setCanvasRef('midi')}
                  class="sm-canvas sm-canvas-midi"
                  data-canvas-id="midi"
                  hidden={props.midiView() === 'notes'}
                  onPointerDown={(e) => props.handleCanvasPointerDown(e)}
                  onPointerMove={(e) => props.handleCanvasPointerMove(e)}
                  onPointerUp={(e) => props.handleCanvasPointerUp(e)}
                  onWheel={(e) => props.handleCanvasWheel(e)}
                />
                <Show when={props.midiView() === 'notes'}>
                  {props.midiNotes()}
                </Show>
                <div
                  class="sm-resize-handle"
                  onPointerDown={(e) => props.handleFixedResizeStart('midi', e)}
                  onContextMenu={(e) => e.preventDefault()}
                />
              </div>
            </Show>
          </div>
        </div>

        {/* Right Sidebar: Stem Controls */}
        <aside
          class="sm-sidebar"
          classList={{ 'sm-sidebar-hidden': props.sidebarHidden() }}
        >
          <div
            class="sm-workspace-panel"
            style={{
              flex: '1',
              display: 'flex',
              'flex-direction': 'column',
            }}
          >
            <div class="sm-panel-header">
              Stem Controls
              <StemStripViewToggle />
            </div>
            <StemMixerStemControls {...props.stemControls} direction="column" />
            <StemMixerMicMonitor {...props.micMonitor} />
          </div>
        </aside>
      </div>
    </Show>
  )
}
