import type { Accessor, JSX, Setter } from 'solid-js'
import { createEffect, createMemo, createSignal, createUniqueId, For, on, Show, untrack, } from 'solid-js'
import { AudioDeviceSettings } from '@/components/guitar/AudioDeviceSettings'
import { ChordSelector } from '@/components/guitar/ChordSelector'
import { DrumMachinePanel } from '@/components/guitar/DrumMachinePanel'
import { GUITAR_MODES } from '@/components/guitar/guitar-modes.messages'
import { GUITAR_ROOM } from '@/components/guitar/guitar-room.messages'
import { GuitarControlBar } from '@/components/guitar/GuitarControlBar'
import { GuitarFretboardCanvas } from '@/components/guitar/GuitarFretboardCanvas'
import { GuitarFretboardModeTabs } from '@/components/guitar/GuitarFretboardModeTabs'
import { GuitarRiffTracker } from '@/components/guitar/GuitarRiffTracker'
import { GuitarSignalFlow } from '@/components/guitar/GuitarSignalFlow'
import { GuitarTuner } from '@/components/guitar/GuitarTuner'
import { InteractiveGuitarFretboardCanvas } from '@/components/guitar/InteractiveGuitarFretboardCanvas'
import { KeyScaleSelector } from '@/components/guitar/KeyScaleSelector'
import { ChevronDown, Guitar } from '@/components/icons'
import { MicInsightHint } from '@/components/MicInsightHint'
import { OptionRow, OptionSection, OptionsSheet, } from '@/components/mobile/OptionsSheet'
import { BusyLink } from '@/components/shared'
import { ControlOverlay } from '@/components/shared/control-bar/ControlOverlay'
import { INSTRUMENT_BAR } from '@/components/shared/control-bar/instrument-bar.messages'
import { RUN_SCORE } from '@/components/shared/run-score.messages'
import { runFacts, runGrade } from '@/components/shared/run-score-copy'
import { SegmentedControl } from '@/components/shared/SegmentedControl'
import { MidiSongStatusBar } from '@/components/shared/status-bar/MidiSongStatusBar'
import barStyles from '@/components/shared/status-bar/SongStatusBar.module.css'
import { useEngines } from '@/contexts/EngineContext'
import { useGuitar } from '@/contexts/GuitarContext'
import { createLegacyGuitarPerformanceAdapter } from '@/features/guitar/legacy/createLegacyGuitarPerformanceAdapter'
import { Guitar3DStage } from '@/features/guitar/ui/Guitar3DStage'
import { GUITAR_NIGHT_PATH } from '@/features/guitar-night/route'
import { useMicInsights } from '@/features/mic-feedback/useMicInsights'
import { useLibraryMelodySelection } from '@/features/practice/useLibraryMelodySelection'
import { TAB_GUITAR } from '@/features/tabs/constants'
import type { InstrumentType } from '@/lib/audio-engine'
import { neckPlaces } from '@/lib/guitar/neck-places'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { defaultScoreTrack, isPitchedMidiSongTrack } from '@/lib/midi-song'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { NOTE_NAMES } from '@/lib/note-utils'
import { midiToFreq } from '@/lib/scale-data'
import { createPersistedSignal } from '@/lib/storage'
import { GP_FILE_EXTENSIONS, NoPlayableTracksError, parseGuitarProFile, } from '@/lib/tab/gp-import'
import { useFileDropZone } from '@/lib/use-file-drop-zone'
import { useMidiSongPicker } from '@/lib/use-midi-song-picker'
import { isMobile, isNarrow } from '@/lib/use-viewport'
import { activeTab, showNotification } from '@/stores'
import { melodyStore } from '@/stores/melody-store'
import { saveMidiSong } from '@/stores/saved-midi-songs-store'
import { recordActivity } from '@/stores/usage-store'
import type { MelodyItem } from '@/types'

/** Original tab fingering (Guitar Pro imports) is preserved through load. */

/**
 * What the collapsed mode HUD calls itself on a phone.
 *
 * Keyed by fretboard mode; anything unlisted falls back to a generic label,
 * so adding a mode cannot break the row — it just gets a plainer name.
 */
const GUITAR_MODE_HUD_LABELS: Record<string, string> = {
  get noteQuiz() {
    return GUITAR_MODES.hud('noteQuiz')
  },
  get earTraining() {
    return GUITAR_MODES.hud('earTraining')
  },
  get melodyTranscription() {
    return GUITAR_MODES.hud('melodyTranscription')
  },
  get callResponse() {
    return GUITAR_MODES.hud('callResponse')
  },
  get cagedTrainer() {
    return GUITAR_MODES.hud('cagedTrainer')
  },
  get chordProgression() {
    return GUITAR_MODES.hud('chordProgression')
  },
  get singToFretboard() {
    return GUITAR_MODES.hud('singToFretboard')
  },
  get transcriptionTrainer() {
    return GUITAR_MODES.hud('transcriptionTrainer')
  },
}
interface GuitarSongLoadData {
  midi: number
  noteName?: string
  startBeat: number
  duration: number
  targetFreq?: number
  trackId?: string
  stringIndex?: number
  fret?: number
}

function melodyToGuitarItems(items: MelodyItem[]): GuitarSongLoadData[] {
  return items.map((item) => ({
    midi: item.note.midi,
    noteName: item.note.name,
    startBeat: item.startBeat,
    duration: item.duration,
    targetFreq: item.note.freq,
  }))
}

/** "Score: 340", the number a text of its own beside its label. */
const scoreLine = (score: number): JSX.Element =>
  withSlots(GUITAR_MODES.score(slots('score')), { score: () => score })

/** "Streak: 12", the same way. */
const streakLine = (n: number): JSX.Element =>
  withSlots(GUITAR_MODES.streak(slots('n')), { n: () => n })

/** What the line under the song bar says of a tab that is open to play. */
function tabLoadedLine(song: string, pitched: number, drums: number): string {
  const parts = { song, pitched: GUITAR_ROOM.pitchedParts(pitched) }
  return drums === 0
    ? GUITAR_ROOM.loaded(parts)
    : GUITAR_ROOM.loadedWithDrums({
        ...parts,
        drums: GUITAR_ROOM.drumParts(drums),
      })
}

/** Why a tab did not load. A parser's own reasons are written in English. */
function tabRefusedLine(error: unknown): string {
  if (error instanceof NoPlayableTracksError) return GUITAR_ROOM.noTracks
  return error instanceof Error ? error.message : GUITAR_ROOM.failed
}

// Small / touch screens hide the 3D-view overlays (input monitor + nav gizmo)
// by default (isMobile); the user can still toggle them on, and the choice is
// persisted per device.

interface GuitarPageProps {
  /** Shared volume signal (owned by AppShell, used across tabs). */
  volume: Accessor<number>
  setVolume: Setter<number>
}

/**
 * Guitar tab (TAB_GUITAR): fretboard practice + 9 interactive modes.
 *
 * All guitar state lives in GuitarContext, so it survives tab switches and the
 * keyboard/instrument/cleanup wiring in AppShell can share it. This page is the
 * view: it reads the context and renders. Context fields are destructured into
 * identically-named locals so the markup reads 1:1.
 */
export function GuitarPage(props: GuitarPageProps) {
  const { audioEngine } = useEngines()
  const ctx = useGuitar()
  const guitar = ctx.guitar
  const guitarPerformance = createLegacyGuitarPerformanceAdapter(guitar)

  // Start the guitar mic and SAY so when it fails — the toggles used to
  // discard startMic's boolean, leaving a dead click with no explanation.
  const startGuitarMic = (): void => {
    void guitar.startMic().then((ok) => {
      if (!ok) {
        showNotification(INSTRUMENT_BAR.micUnavailable, 'error')
      }
    })
  }
  // Bottom fretboard reference panel in the 3D view (toggle).
  const [show3dFretboard, setShow3dFretboard] = createSignal(true)
  // Input signal monitor overlay in the 3D view (toggle); persisted per device.
  // Defaults on in dev, off for players, and off on small / touch screens.
  const [showInputMonitor, setShowInputMonitor] = createPersistedSignal(
    'gp-tab3d-input-monitor',
    import.meta.env.DEV && !isMobile(),
    { validator: (v): v is boolean => typeof v === 'boolean' },
  )
  // Orientation gizmo (X/Y/Z axes) overlay in the 3D view (toggle); persisted
  // per device, shown by default on desktop, hidden on small / touch screens.
  const [showGizmo, setShowGizmo] = createPersistedSignal(
    'gp-tab3d-gizmo',
    !isMobile(),
    { validator: (v): v is boolean => typeof v === 'boolean' },
  )
  // Read-only mirror of the 3D HUD's dock (Tab3DHud owns/writes it) so the
  // mic-off hint can sit opposite the HUD: when the HUD is top-docked the hint
  // drops to the bottom, clearing a bar that grows taller as it wraps.
  const [hud3dDock] = createPersistedSignal<'top' | 'bottom'>(
    'gp-tab3d-hud-dock',
    isMobile() ? 'top' : 'bottom',
    { validator: (v): v is 'top' | 'bottom' => v === 'top' || v === 'bottom' },
  )

  // Audio input/output device picker panel.
  const [devicesOpen, setDevicesOpen] = createSignal(false)
  // Mobile: the guitar-specific status-bar controls (sound / view / import /
  // devices) collapse behind one "Options" button that opens this sheet, so
  // the top of a phone isn't five stacked rows.
  const [guitarOptionsOpen, setGuitarOptionsOpen] = createSignal(false)
  const soundOptions = (
    ['guitar-acoustic', 'guitar-electric', 'bass'] as const
  ).map((value) => ({
    value,
    get label(): string {
      return GUITAR_ROOM.sounds(value)
    },
  }))
  const viewOptions = (['interactive', 'hero', '3d'] as const).map((value) => ({
    value,
    get label(): string {
      return GUITAR_ROOM.views(value)
    },
    dataTour: value === 'interactive' ? 'guitar.view-fretboard' : undefined,
  }))
  // Recent run scores (%), most-recent-first, for the 3D corner score card.
  const [recentScores, setRecentScores] = createSignal<number[]>([])
  let prevGameState = guitar.gameState()
  createEffect(() => {
    const state = guitar.gameState()
    if (state === 'finished' && prevGameState !== 'finished') {
      const total = guitar.totalNotes()
      const pct =
        total > 0 ? Math.round((guitar.score() / (total * 100)) * 100) : 0
      setRecentScores((prev) => [pct, ...prev].slice(0, 4))
    }
    prevGameState = state
  })

  // Mic feedback: "can't hear you" / "too quiet" while playing along. Gate on
  // 'playing' only — during the count-in the user is waiting, not playing, so a
  // long count-in shouldn't trip the "can't hear you" message.
  const micInsights = useMicInsights({
    micActive: guitar.isMicActive,
    isPlaying: () => guitar.gameState() === 'playing',
    getLevel: guitar.getInputLevel,
    isDetecting: () =>
      guitar.detectedMidi() !== null || guitar.detectedClarity() > 0,
  })

  // Each practice run counts as real app usage (gates the survey).
  // Edge-triggered via on() so the effect depends only on the game state.
  createEffect(
    on(
      () => guitar.gameState(),
      (state) => {
        if (state === 'playing') recordActivity()
      },
    ),
  )
  useLibraryMelodySelection(melodyStore.getCurrentMelody, (melody) => {
    const items = melodyToGuitarItems(melody.items)
    guitar.loadSong(items, melody.name, melody.bpm, [], [], null)
  })
  // Feed detected notes into the riff tracker when recording.
  //
  // Driven off the articulation counter, not detectedMidi(): detectedMidi
  // de-duplicates consecutive same-pitch reads, so an E→E→E repeat wouldn't
  // re-fire a detectedMidi effect and the repeated picks would be dropped.
  // articulationId bumps on every distinct pick attack (incl. a re-pick of
  // the same pitch), so each attack is captured exactly once. Pitch/clarity
  // are read untracked — only the articulation change should trigger capture.
  // RiffTrackerState.addNote still applies its RIFF_MIN_NOTE_GAP_MS debounce.
  createEffect(
    on(
      () => guitar.articulationId(),
      (id) => {
        // The very first run fires with the initial counter value (0) and no
        // real pick behind it — skip it so we don't capture a phantom note.
        if (id === 0) return
        // Everything else is read untracked: articulationId is the sole
        // dependency, so capture happens once per attack and nothing else
        // (mode/phase/pitch changes) re-triggers it.
        untrack(() => {
          if (
            fretboardMode() !== 'riffTracker' ||
            riffTracker.phase() !== 'recording'
          ) {
            return
          }
          const midi = guitar.detectedMidi()
          const clarity = guitar.detectedClarity()
          if (midi !== null && clarity > 0.4) {
            riffTracker.addNote(midi, midiToFreq(midi), clarity)
          }
        })
      },
    ),
  )

  const drumMachine = ctx.drumMachine
  const drumBpm = ctx.drumBpm
  const setDrumBpm = ctx.setDrumBpm
  const handleFretNotePlayed = ctx.onFretNotePlayed
  const {
    guitarView,
    setGuitarView,
    fretboardKey,
    setFretboardKey,
    fretboardScale,
    setFretboardScale,
    fretboardMode,
    setFretboardMode,
    chordDegree,
    setChordDegree,
    selectedChord,
    lastPlayedNote,
    highlightedNotes,
    chordToneMidis,
  } = ctx.fretboard
  const {
    noteQuiz,
    earTraining,
    melodyTranscription,
    callResponse,
    cagedTrainer,
    chordProgression,
    singToFretboard,
    transcriptionTrainer,
    adaptiveJam,
    riffTracker,
  } = ctx.modes

  // The quiz lights every place a pitch stands on as one of them is played,
  // so its row counts places on both sides.
  const placesFound = createMemo(() =>
    neckPlaces((midi) => noteQuiz.foundMidis().has(midi)),
  )
  const placesToFind = createMemo(() =>
    neckPlaces((midi) => midi % 12 === noteQuiz.targetMidiClass()),
  )

  // Each label over the neck names the list or the slider beside it.
  const difficultyId = createUniqueId()
  const lengthId = createUniqueId()
  const speedId = createUniqueId()

  // The mode HUDs collapse on a phone. Closed by default: the fretboard is
  // what somebody opened this page for, and eight rows of practice controls
  // above it is how it ends up below the fold.
  const [modeHudOpen, setModeHudOpen] = createSignal(false)
  const modeHudLabel = createMemo(
    () => GUITAR_MODE_HUD_LABELS[fretboardMode()] ?? GUITAR_MODES.hudOther,
  )

  const picker = useMidiSongPicker<GuitarSongLoadData>({
    currentSong: () => guitar.currentSong(),
    fromMelodyItems: melodyToGuitarItems,
    fromScoreNotes: (notes) => notes,
    fromBackingNotes: (notes, trackId) => notes.map((n) => ({ ...n, trackId })),
    onSongLoaded: (items, name, bpm, backing, muted, song) =>
      guitar.loadSong(items, name, bpm, backing, muted, song),
    onScoreTrackChange: (items, name, bpm, backing, muted, song) =>
      guitar.changeScoreTrack(items, name, bpm, backing, muted, song),
    // The page remounts on every tab visit; the controller (and its loaded
    // song) live in GuitarContext — don't clobber them with the first melody.
    skipAutoLoad: () => guitar.selectedSongName() !== '',
  })

  // The line for a Guitar Pro file is kept as what says it, not as its words,
  // as the picker keeps its own: it is read anew when the language changes.
  const [gpLine, setGpLine] = createSignal<() => string>(() => '')
  const gpStatus = (): string => gpLine()()
  const sayGp = (line: () => string): void => {
    setGpLine(() => line)
  }
  let gpFileInput: HTMLInputElement | undefined

  const importGuitarProFile = async (file: File) => {
    sayGp(() => GUITAR_ROOM.loading({ file: file.name }))
    try {
      const { song, name } = await parseGuitarProFile(file)
      const score = defaultScoreTrack(song)
      const backing = song.tracks
        .filter((t) => t.id !== score?.id)
        .map((t) => t.id)
      const saved = saveMidiSong(name, song, score?.id ?? null, backing)
      picker.loadSavedSong(saved)
      const pitchedCount = song.tracks.filter(isPitchedMidiSongTrack).length
      const drumCount = song.tracks.length - pitchedCount
      sayGp(() =>
        score === null
          ? GUITAR_ROOM.drumsOnly(drumCount, { song: name })
          : tabLoadedLine(name, pitchedCount, drumCount),
      )
    } catch (err) {
      sayGp(() => tabRefusedLine(err))
    }
  }

  const dropZone = useFileDropZone({
    accept: /\.(mid|midi|gp|gp3|gp4|gp5|gpx)$/i,
    onFiles: (files) => {
      const file = files[0]
      if (/\.(mid|midi)$/i.test(file.name)) {
        void picker.importMidiFile(file)
      } else {
        void importGuitarProFile(file)
      }
    },
    onRejected: () => showNotification(GUITAR_ROOM.dropOther, 'info'),
  })

  // The tuner and the riff tracker are rows of their own, where the necks are
  // canvases that draw in whatever height they get. Their box grows with them.
  const holdsPanel = (): boolean =>
    guitarView() === 'interactive' &&
    (fretboardMode() === 'tuner' || fretboardMode() === 'riffTracker')

  return (
    <div id="guitar-practice-panel">
      {/* In flow above everything, so the canvas HUD (3D status chip,
          score cards) keeps the full canvas top to itself. */}
      <MidiSongStatusBar
        picker={picker}
        prefix="gp"
        dataTour="guitar.song-picker"
        currentSong={guitar.currentSong}
        mutedTrackIds={guitar.mutedTrackIds}
        onToggleMute={guitar.toggleTrackMute}
        visibleTrackIds={guitar.visibleTrackIds}
        onToggleVisibility={guitar.toggleTrackVisibility}
        playheadBeat={guitar.playheadBeat}
        totalBeats={guitar.totalBeats}
        songBpm={guitar.songBpm}
        onSeek={guitar.seekToBeat}
        songName={guitar.selectedSongName}
        isPlaying={() =>
          guitar.gameState() === 'playing' || guitar.gameState() === 'countdown'
        }
        extraStatus={gpStatus}
        extraActions={
          <Show
            when={!isNarrow()}
            fallback={
              <>
                {/* The room door, in the bar rather than two levels down the
                    options sheet — the same move Piano's chip row got. It
                    stays in the sheet as well: that is where somebody who
                    already found it will look. Icon only, because the phone
                    bar has one row to give.

                    Not in a native build, which ships no Guitar Night page:
                    there the link left the app for a page that is not in
                    it. A plain conditional on the constant, not a Show, so
                    the door and its address fold out of that bundle; the
                    same goes for the bar's chip at tablet width and the
                    sheet's row below. */}
                {IS_NATIVE_BUILD ? null : (
                  <BusyLink
                    class={barStyles.chipBtn}
                    href={GUITAR_NIGHT_PATH}
                    title="Open Guitar Night, the Velvet Rehearsal play-along room"
                    aria-label="Open Guitar Night"
                    data-testid="guitar-room-chip"
                    data-tour="guitar-room-chip"
                    busyLabel="Opening Guitar Night…"
                    spinnerSize={14}
                  >
                    <span class={barStyles.chipIcon} aria-hidden="true">
                      <Guitar />
                    </span>
                  </BusyLink>
                )}
                <button
                  class={barStyles.chipBtn}
                  data-tour="guitar.options"
                  onClick={() => setGuitarOptionsOpen(true)}
                  title={GUITAR_ROOM.optionsTip}
                  aria-label={GUITAR_ROOM.optionsName}
                >
                  <span class={barStyles.chipIcon} aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                    >
                      <line x1="4" y1="8" x2="20" y2="8" />
                      <line x1="4" y1="16" x2="20" y2="16" />
                      <circle
                        cx="9"
                        cy="8"
                        r="2.4"
                        fill="currentColor"
                        stroke="none"
                      />
                      <circle
                        cx="15"
                        cy="16"
                        r="2.4"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </span>
                  {/* Drawn at no width: wherever this button stands, the
                      chip shows its symbol alone. */}
                  <span class={barStyles.chipLabel}>Options</span>
                </button>
              </>
            }
          >
            <SegmentedControl
              label={GUITAR_ROOM.sound}
              dataTour="guitar.instruments"
              options={soundOptions}
              value={() => guitar.instrumentType()}
              onChange={(v) => guitar.setInstrumentType(v as InstrumentType)}
            />
            <SegmentedControl
              ariaLabel={GUITAR_ROOM.view}
              dataTour="guitar.view-toggle"
              options={viewOptions}
              value={guitarView}
              onChange={setGuitarView}
            />
            {IS_NATIVE_BUILD ? null : (
              <BusyLink
                class={barStyles.chipBtn}
                href={GUITAR_NIGHT_PATH}
                title="Open Guitar Night, the Velvet Rehearsal play-along room"
                busyLabel="Opening Guitar Night…"
              >
                <span class={barStyles.chipIcon} aria-hidden="true">
                  <Guitar />
                </span>
                <span class={barStyles.chipLabel}>Guitar Night</span>
              </BusyLink>
            )}
            <button
              class={barStyles.chipBtn}
              onClick={() => gpFileInput?.click()}
              title={GUITAR_ROOM.importGpTip}
            >
              {GUITAR_ROOM.importGp}
            </button>
            <button
              class={barStyles.chipBtn}
              aria-expanded={devicesOpen()}
              onClick={() => setDevicesOpen((v) => !v)}
              title={GUITAR_ROOM.devicesTip}
            >
              {GUITAR_ROOM.devices}
            </button>
          </Show>
        }
      />
      {/* Hidden GP file input — shared by the desktop button and the mobile
          options sheet. */}
      <input
        ref={gpFileInput}
        type="file"
        accept={GP_FILE_EXTENSIONS}
        style={{ display: 'none' }}
        onChange={(e) => {
          const input = e.currentTarget as HTMLInputElement
          const file = input.files?.[0]
          input.value = ''
          if (file) void importGuitarProFile(file)
        }}
      />

      {/* Mobile: the guitar controls collapse into one options sheet so the
          top of a phone isn't a stack of five rows (like Singing/Piano). */}
      <Show when={isNarrow()}>
        <OptionsSheet
          isOpen={guitarOptionsOpen()}
          close={() => setGuitarOptionsOpen(false)}
          ariaLabel={GUITAR_ROOM.optionsName}
        >
          <OptionSection label={GUITAR_ROOM.sound}>
            <SegmentedControl
              grow
              ariaLabel={GUITAR_ROOM.soundName}
              options={soundOptions}
              value={() => guitar.instrumentType()}
              onChange={(v) => guitar.setInstrumentType(v as InstrumentType)}
            />
          </OptionSection>
          <OptionSection label={GUITAR_ROOM.view}>
            <SegmentedControl
              grow
              ariaLabel={GUITAR_ROOM.viewName}
              options={viewOptions}
              value={guitarView}
              onChange={setGuitarView}
            />
          </OptionSection>
          <OptionSection label={GUITAR_ROOM.more}>
            {IS_NATIVE_BUILD ? null : (
              <OptionRow label="Guitar Night">
                <BusyLink
                  class={barStyles.chipBtn}
                  href={GUITAR_NIGHT_PATH}
                  busyLabel="Opening Guitar Night…"
                >
                  Open
                </BusyLink>
              </OptionRow>
            )}
            <OptionRow label={GUITAR_ROOM.gpTab}>
              <button
                class={barStyles.chipBtn}
                onClick={() => {
                  setGuitarOptionsOpen(false)
                  gpFileInput?.click()
                }}
              >
                {GUITAR_ROOM.import}
              </button>
            </OptionRow>
            <OptionRow label={GUITAR_ROOM.audioDevices}>
              <button
                class={barStyles.chipBtn}
                onClick={() => {
                  setGuitarOptionsOpen(false)
                  setDevicesOpen(true)
                }}
              >
                {GUITAR_ROOM.open}
              </button>
            </OptionRow>
          </OptionSection>
        </OptionsSheet>
      </Show>
      <Show when={devicesOpen()}>
        <GuitarSignalFlow
          inputMode={guitar.inputMode}
          detectedMidi={guitar.detectedMidi}
          isPlaying={() =>
            guitar.gameState() === 'playing' ||
            guitar.gameState() === 'countdown'
          }
          combo={guitar.combo}
        />
        <AudioDeviceSettings
          inputDeviceId={guitar.inputDeviceId}
          setInputDevice={(id) => void guitar.setInputDevice(id)}
          outputDeviceId={guitar.outputDeviceId}
          setOutputDevice={(id) => void guitar.setOutputDevice(id)}
          outputSupported={guitar.outputDeviceSupported()}
          getInputLevel={guitar.getInputLevel}
          isMicActive={guitar.isMicActive}
          startMic={startGuitarMic}
        />
      </Show>
      <Show when={guitarView() === 'interactive'}>
        <KeyScaleSelector
          selectedKey={fretboardKey}
          selectedScale={fretboardScale}
          onKeyChange={setFretboardKey}
          onScaleChange={setFretboardScale}
        >
          <GuitarFretboardModeTabs
            activeMode={fretboardMode}
            onModeChange={setFretboardMode}
          />
          <Show
            when={fretboardMode() === 'explore' || fretboardMode() === 'jam'}
          >
            <ChordSelector
              selectedKey={fretboardKey}
              selectedScale={fretboardScale}
              chordDegree={chordDegree}
              onDegreeChange={setChordDegree}
            />
          </Show>
        </KeyScaleSelector>
        {/* ── Mode HUDs ──────────────────────────────────────────
            Eight practice modes each hang their own controls here. On a
            desktop they sit above the fretboard and there is room. On a
            phone they stack and push the fretboard off the screen, so the
            whole set collapses to one row that opens on tap. Desktop is
            unchanged: the toggle is display:none and the body always shows.

            These go away entirely once Guitar Night reaches parity — hence
            a wrapper and a media query rather than a rebuild. */}
        <div
          class="gp-mode-hud-dock"
          classList={{ 'gp-mode-hud-dock--open': modeHudOpen() }}
        >
          <button
            type="button"
            class="gp-mode-hud-toggle"
            aria-expanded={modeHudOpen()}
            aria-controls="gp-mode-hud-body"
            data-testid="guitar-mode-hud-toggle"
            onClick={() => setModeHudOpen((open) => !open)}
          >
            <span>{modeHudLabel()}</span>
            <ChevronDown size={16} />
          </button>
          <div class="gp-mode-hud-body" id="gp-mode-hud-body">
            <Show when={fretboardMode() === 'noteQuiz'}>
              <div class="gp-quiz-hud">
                <div class="gp-quiz-target">
                  {withSlots(GUITAR_MODES.findAll(slots('note')), {
                    note: () => (
                      <span
                        style={{
                          color: 'var(--accent)',
                          'font-weight': '700',
                        }}
                      >
                        {NOTE_NAMES[noteQuiz.targetMidiClass()]}
                      </span>
                    ),
                  })}
                </div>
                <div class="gp-quiz-stats">
                  <span class="gp-quiz-timer">
                    {noteQuiz.roundActive()
                      ? GUITAR_MODES.timeLeft({ seconds: noteQuiz.timeLeft() })
                      : '--'}
                  </span>
                  <span class="gp-quiz-progress">
                    {withSlots(
                      GUITAR_MODES.found(placesFound(), slots('n', 'all')),
                      { n: placesFound, all: placesToFind },
                    )}
                  </span>
                  <span class="gp-quiz-score">
                    {scoreLine(noteQuiz.score())}
                  </span>
                </div>
              </div>
            </Show>
            <Show when={fretboardMode() === 'earTraining'}>
              <div class="gp-ear-panel">
                <div class="gp-ear-difficulty">
                  <label class="gp-key-scale-label" for={difficultyId}>
                    {GUITAR_MODES.difficulty}
                  </label>
                  <select
                    id={difficultyId}
                    class="gp-key-scale-select"
                    value={earTraining.difficulty()}
                    onChange={(e) =>
                      earTraining.setDifficulty(
                        e.currentTarget.value as 'easy' | 'medium' | 'hard',
                      )
                    }
                  >
                    <option value="easy">
                      {GUITAR_MODES.difficultyName('easy')}
                    </option>
                    <option value="medium">
                      {GUITAR_MODES.difficultyName('medium')}
                    </option>
                    <option value="hard">
                      {GUITAR_MODES.difficultyName('hard')}
                    </option>
                  </select>
                </div>
                <div class="gp-ear-hud">
                  <span class="gp-ear-label">{GUITAR_MODES.whatNote}</span>
                  <span class="gp-ear-streak">
                    {streakLine(earTraining.streak())}
                  </span>
                  <span class="gp-ear-accuracy">
                    {Math.round(earTraining.accuracy() * 100)}%
                  </span>
                  {earTraining.feedback() && (
                    <span
                      class="gp-ear-feedback"
                      classList={{
                        'gp-ear-correct': earTraining.feedback() === 'correct',
                        'gp-ear-wrong': earTraining.feedback() === 'wrong',
                      }}
                    >
                      {earTraining.feedback() === 'correct'
                        ? GUITAR_MODES.correct
                        : GUITAR_MODES.tryAgain}
                    </span>
                  )}
                </div>
              </div>
            </Show>
            <Show when={fretboardMode() === 'melodyTranscription'}>
              <div class="gp-transcription-hud">
                <div class="gp-transcription-left">
                  <span class="gp-transcription-label">
                    {GUITAR_MODES.melodyPhase(melodyTranscription.phase())}
                  </span>
                  <span class="gp-transcription-progress">
                    {withSlots(GUITAR_MODES.noteOf(slots('n', 'all')), {
                      n: () => melodyTranscription.currentNoteIndex() + 1,
                      all: () => melodyTranscription.phraseLength(),
                    })}
                  </span>
                </div>
                <div class="gp-transcription-right">
                  <span class="gp-transcription-score">
                    {scoreLine(melodyTranscription.score())}
                  </span>
                  <div class="gp-transcription-length">
                    <label class="gp-key-scale-label" for={lengthId}>
                      {GUITAR_MODES.length}
                    </label>
                    <select
                      id={lengthId}
                      class="gp-key-scale-select"
                      value={melodyTranscription.phraseLength()}
                      onChange={(e) =>
                        melodyTranscription.setPhraseLength(
                          Number(e.currentTarget.value),
                        )
                      }
                    >
                      <option value={2}>{GUITAR_MODES.lengthNotes(2)}</option>
                      <option value={3}>{GUITAR_MODES.lengthNotes(3)}</option>
                      <option value={4}>{GUITAR_MODES.lengthNotes(4)}</option>
                      <option value={5}>{GUITAR_MODES.lengthNotes(5)}</option>
                    </select>
                  </div>
                  <button
                    class="gp-btn"
                    onClick={() => melodyTranscription.startNewPhrase()}
                  >
                    {GUITAR_MODES.newPhrase}
                  </button>
                  <button
                    class="gp-btn"
                    onClick={() => melodyTranscription.skipPhrase()}
                  >
                    {GUITAR_MODES.skip}
                  </button>
                </div>
              </div>
            </Show>
            <Show when={fretboardMode() === 'callResponse'}>
              <div class="gp-callresponse-hud">
                <div class="gp-callresponse-left">
                  <span class="gp-callresponse-label">
                    {GUITAR_MODES.callPhase(callResponse.phase())}
                  </span>
                  <span class="gp-callresponse-phase-indicator">
                    {callResponse.phase() === 'callEcho'
                      ? GUITAR_MODES.echoed({
                          n: callResponse.userEchoNotes().length,
                          all: callResponse.callNotes().length,
                        })
                      : callResponse.phase() === 'responseImprov'
                        ? GUITAR_MODES.notes({
                            n: callResponse.userImprovNotes().length,
                          })
                        : ''}
                  </span>
                </div>
                <div class="gp-callresponse-right">
                  <span class="gp-callresponse-score">
                    {scoreLine(callResponse.totalScore())}
                  </span>
                  <Show when={callResponse.phase() === 'callEcho'}>
                    <button
                      class="gp-btn"
                      onClick={() => callResponse.finishEcho()}
                    >
                      {GUITAR_MODES.echoDone}
                    </button>
                  </Show>
                  <Show when={callResponse.phase() === 'responseImprov'}>
                    <button
                      class="gp-btn"
                      onClick={() => callResponse.finishImprov()}
                    >
                      {GUITAR_MODES.improvDone}
                    </button>
                  </Show>
                  <Show
                    when={
                      callResponse.phase() === 'callPlaying' ||
                      callResponse.phase() === 'responsePlaying'
                    }
                  >
                    <button
                      class="gp-btn"
                      onClick={() => callResponse.skipRound()}
                    >
                      {GUITAR_MODES.skip}
                    </button>
                  </Show>
                </div>
              </div>
            </Show>
            <Show when={fretboardMode() === 'cagedTrainer'}>
              <div class="gp-caged-hud">
                <div class="gp-caged-left">
                  <span class="gp-caged-label">
                    {withSlots(GUITAR_MODES.shape(slots('shape')), {
                      shape: () => cagedTrainer.activeShape(),
                    })}
                  </span>
                  <span class="gp-caged-chord">
                    {withSlots(GUITAR_MODES.shapeChord(slots('chord')), {
                      chord: () => cagedTrainer.activeChord(),
                    })}
                  </span>
                </div>
                <div class="gp-caged-right">
                  <button
                    class="gp-btn"
                    onClick={() => cagedTrainer.prevShape()}
                  >
                    {GUITAR_MODES.prev}
                  </button>
                  <button
                    class="gp-btn"
                    onClick={() => cagedTrainer.nextShape()}
                  >
                    {GUITAR_MODES.next}
                  </button>
                </div>
              </div>
            </Show>
            <Show when={fretboardMode() === 'chordProgression'}>
              <div class="gp-chordprog-hud">
                <div class="gp-chordprog-left">
                  <span class="gp-chordprog-progression">
                    {chordProgression.progressionName()}
                  </span>
                  <span class="gp-chordprog-chord">
                    {chordProgression.currentChordName()}
                  </span>
                </div>
                <div class="gp-chordprog-controls">
                  <button
                    class="gp-btn gp-btn-sm"
                    onClick={() => chordProgression.prevProgression()}
                  >
                    {GUITAR_MODES.prev}
                  </button>
                  <button
                    class="gp-btn gp-btn-sm"
                    onClick={() => chordProgression.toggle()}
                  >
                    {chordProgression.playing()
                      ? GUITAR_MODES.stop
                      : GUITAR_MODES.start}
                  </button>
                  <button
                    class="gp-btn gp-btn-sm"
                    onClick={() => chordProgression.nextProgression()}
                  >
                    {GUITAR_MODES.next}
                  </button>
                </div>
              </div>
            </Show>
            <Show when={fretboardMode() === 'singToFretboard'}>
              <div class="gp-singtofret-hud">
                <div class="gp-singtofret-left">
                  <span class="gp-singtofret-phase">
                    {GUITAR_MODES.singPhase(singToFretboard.phase(), {
                      note: singToFretboard.targetNoteName(),
                    })}
                  </span>
                </div>
                <div class="gp-singtofret-right">
                  <span class="gp-singtofret-streak">
                    {streakLine(singToFretboard.streak())}
                  </span>
                  <span class="gp-singtofret-total">
                    {withSlots(GUITAR_MODES.totalFound(slots('n')), {
                      n: () => singToFretboard.totalFound(),
                    })}
                  </span>
                </div>
              </div>
            </Show>
            <Show when={fretboardMode() === 'transcriptionTrainer'}>
              <div class="gp-tt-hud">
                <div class="gp-tt-left">
                  <span class="gp-tt-label">{GUITAR_MODES.transcribe}</span>
                  <span class="gp-tt-progress">
                    {transcriptionTrainer.phase() === 'idle'
                      ? GUITAR_MODES.loadToStart
                      : transcriptionTrainer.phase() === 'loaded'
                        ? GUITAR_MODES.pressPlay
                        : GUITAR_MODES.time({
                            time: transcriptionTrainer.currentTime().toFixed(1),
                            duration: transcriptionTrainer
                              .duration()
                              .toFixed(1),
                          })}
                  </span>
                </div>
                <div class="gp-tt-right">
                  <span class="gp-tt-score">
                    {withSlots(GUITAR_MODES.notes(slots('n')), {
                      n: () => transcriptionTrainer.foundNotes().length,
                    })}
                  </span>
                  <Show when={transcriptionTrainer.phase() === 'idle'}>
                    <label class="gp-tt-load-btn">
                      {GUITAR_MODES.loadAudio}
                      <input
                        type="file"
                        accept="audio/*"
                        style="display:none"
                        onChange={(e) => {
                          const file = e.currentTarget.files?.[0]
                          if (file) transcriptionTrainer.loadAudio(file)
                        }}
                      />
                    </label>
                  </Show>
                  <Show when={transcriptionTrainer.phase() !== 'idle'}>
                    <button
                      class="gp-btn gp-btn-sm"
                      onClick={() => transcriptionTrainer.play()}
                    >
                      {GUITAR_MODES.playAudio}
                    </button>
                    <button
                      class="gp-btn gp-btn-sm"
                      onClick={() => transcriptionTrainer.pause()}
                    >
                      {GUITAR_MODES.pauseAudio}
                    </button>
                    <button
                      class="gp-btn gp-btn-sm"
                      onClick={() => transcriptionTrainer.stop()}
                    >
                      {GUITAR_MODES.stopAudio}
                    </button>
                    <button
                      class="gp-btn gp-btn-sm"
                      onClick={() => transcriptionTrainer.toggleLoop()}
                    >
                      {transcriptionTrainer.loopEnabled()
                        ? GUITAR_MODES.loop
                        : GUITAR_MODES.noLoop}
                    </button>
                  </Show>
                </div>
              </div>
              <Show when={transcriptionTrainer.phase() !== 'idle'}>
                <div class="gp-tt-controls">
                  <label class="gp-tt-speed-label" for={speedId}>
                    {withSlots(GUITAR_MODES.speed(slots('rate')), {
                      rate: () =>
                        transcriptionTrainer.playbackRate().toFixed(2),
                    })}
                  </label>
                  <input
                    id={speedId}
                    type="range"
                    class="gp-tt-speed-slider"
                    min="0.25"
                    max="2"
                    step="0.05"
                    value={transcriptionTrainer.playbackRate()}
                    onInput={(e) =>
                      transcriptionTrainer.setPlaybackRate(
                        Number(e.currentTarget.value),
                      )
                    }
                  />
                  <button
                    class="gp-btn gp-btn-sm"
                    onClick={() => transcriptionTrainer.clearFoundNotes()}
                  >
                    {GUITAR_MODES.clearNotes}
                  </button>
                </div>
              </Show>
            </Show>
          </div>
        </div>
      </Show>
      <Show when={fretboardMode() === 'adaptiveJam'}>
        <div class="gp-aj-hud">
          <div class="gp-aj-left">
            <span class="gp-aj-label">
              {GUITAR_MODES.modeName('adaptiveJam')}
            </span>
            <span class="gp-aj-chord">
              {adaptiveJam.currentChordRoot()}
              {adaptiveJam.currentChord()}
            </span>
          </div>
          <div class="gp-aj-right">
            <span class="gp-aj-density">
              {withSlots(GUITAR_MODES.density(slots('density')), {
                density: () => adaptiveJam.userNoteDensity().toFixed(1),
              })}
            </span>
            <div class="gp-aj-history">
              <For each={adaptiveJam.chordHistory()}>
                {(c) => <span class="gp-aj-history-chip">{c}</span>}
              </For>
            </div>
          </div>
        </div>
      </Show>
      <div
        id="guitar-fretboard-container"
        classList={{ 'gp-holds-panel': holdsPanel() }}
        data-tour="guitar.fretboard"
        ref={dropZone.bind}
        style={{
          position: 'relative',
          // Reserve headroom for the top-docked floating control bar so it
          // sits above the fret grid instead of over the top string. The 3D
          // view has no floating bar (its own HUD floats), so no reserve.
          'padding-top': guitarView() === '3d' ? undefined : '60px',
        }}
      >
        <Show when={dropZone.isDragOver()}>
          <div class={barStyles.dropOverlay}>
            <span class={barStyles.dropLabel}>{GUITAR_ROOM.dropToLoad}</span>
          </div>
        </Show>
        {/* The 3D view carries its own transport/input controls in its
            overlay, so the floating bar is not rendered there. */}
        <Show when={guitarView() !== '3d'}>
          <ControlOverlay
            idPrefix="guitar"
            containerSelector="#guitar-fretboard-container"
            defaultDock="top"
          >
            <GuitarControlBar
              isPlaying={() =>
                guitar.gameState() === 'playing' ||
                guitar.gameState() === 'countdown'
              }
              isPaused={() => guitar.gameState() === 'paused'}
              onPlay={() => void guitar.startGame()}
              onPause={guitar.pauseGame}
              onResume={guitar.resumeGame}
              onStop={guitar.stopGame}
              isCountingIn={() => guitar.gameState() === 'countdown'}
              countInBeat={() =>
                guitar.playheadBeat() < 0
                  ? Math.ceil(-guitar.playheadBeat())
                  : 0
              }
              volume={props.volume}
              onVolumeChange={(vol) => {
                props.setVolume(vol)
                audioEngine?.setVolume(vol / 100)
              }}
              bpm={() =>
                guitarView() === 'interactive' ? drumBpm() : guitar.songBpm()
              }
              onBpmChange={(b) => {
                if (guitarView() === 'interactive') {
                  drumMachine.setBpm(b)
                  setDrumBpm(b)
                }
              }}
              micActive={guitar.isMicActive}
              onMicToggle={() =>
                guitar.isMicActive() ? guitar.stopMic() : startGuitarMic()
              }
              midiConnected={guitar.midiConnected}
              onMidiToggle={() =>
                guitar.midiConnected()
                  ? guitar.midiDisconnect()
                  : void guitar.midiConnect()
              }
              showNoteLabels={guitar.showNoteLabels}
              onToggleNoteLabels={() => guitar.setShowNoteLabels((p) => !p)}
              showUserNotes={guitar.showUserNotes}
              onToggleUserNotes={() => guitar.setShowUserNotes((p) => !p)}
            />
          </ControlOverlay>
        </Show>
        <MicInsightHint
          message={micInsights.message}
          insight={micInsights.insight}
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            'z-index': '6',
            'white-space': 'nowrap',
            // Clear the top chrome: the floating control bar (fretboard/hero
            // sit at top:68px below it), or — in 3D with the HUD docked top —
            // drop to the bottom, which is free and immune to HUD wrap.
            ...(guitarView() === '3d' && hud3dDock() === 'top'
              ? { bottom: '14px' }
              : { top: '68px' }),
          }}
        />
        <Show
          when={guitarView() === 'interactive'}
          fallback={
            <Show
              when={guitarView() === '3d'}
              fallback={
                <GuitarFretboardCanvas
                  fallingNotes={guitar.fallingNotes}
                  gameState={guitar.gameState}
                  playheadBeat={guitar.playheadBeat}
                  hitResults={guitar.hitResults}
                  combo={guitar.combo}
                  score={guitar.score}
                  visibleBeatWindow={guitar.visibleBeatWindow}
                  showNoteLabels={guitar.showNoteLabels}
                  songBpm={guitar.songBpm}
                  isActive={() => activeTab() === TAB_GUITAR}
                  detectedMidi={guitar.detectedMidi}
                  detectedClarity={guitar.detectedClarity}
                  showUserNotes={guitar.showUserNotes}
                  onStrum={guitar.strumString}
                />
              }
            >
              <Guitar3DStage
                source={guitarPerformance.stage}
                visibleBeatWindow={guitar.visibleBeatWindow}
                showNoteLabels={guitar.showNoteLabels}
                showFretboard={show3dFretboard}
                isActive={() => activeTab() === TAB_GUITAR}
                controls={{
                  gameState: guitar.gameState,
                  togglePlay: guitar.togglePlay,
                  songName: guitar.selectedSongName,
                  songBpm: guitar.songBpm,
                  playheadBeat: guitar.playheadBeat,
                  playbackRate: guitar.playbackRate,
                  setPlaybackRate: guitar.setPlaybackRate,
                  transpose: guitar.transpose,
                  setTranspose: guitar.setTranspose,
                  transposeBounds: guitar.transposeBounds,
                  showNoteLabels: guitar.showNoteLabels,
                  setShowNoteLabels: guitar.setShowNoteLabels,
                  showFretboard: show3dFretboard,
                  setShowFretboard: setShow3dFretboard,
                  loopEnabled: guitar.loopEnabled,
                  loopStartBeat: guitar.loopStartBeat,
                  setLoopStartBeat: guitar.setLoopStartBeat,
                  loopEndBeat: guitar.loopEndBeat,
                  setLoopEndBeat: guitar.setLoopEndBeat,
                  rampEnabled: guitar.rampEnabled,
                  setRampEnabled: guitar.setRampEnabled,
                  startingRate: guitar.startingRate,
                  setStartingRate: guitar.setStartingRate,
                  stepRate: guitar.stepRate,
                  setStepRate: guitar.setStepRate,
                  startPracticeLoop: guitar.startPracticeLoop,
                  stopPracticeLoop: guitar.stopPracticeLoop,
                  score: guitar.score,
                  totalNotes: guitar.totalNotes,
                  maxCombo: guitar.maxCombo,
                  recentScores,
                  startGame: () => void guitar.startGame(),
                  stopGame: guitar.stopGame,
                  combo: guitar.combo,
                  detectedMidi: guitar.detectedMidi,
                  detectedClarity: guitar.detectedClarity,
                  hitResults: guitar.hitResults,
                  showUserNotes: guitar.showUserNotes,
                  isMicActive: guitar.isMicActive,
                  startMic: startGuitarMic,
                  stopMic: guitar.stopMic,
                  midiConnected: guitar.midiConnected,
                  midiConnect: () => void guitar.midiConnect(),
                  midiDisconnect: guitar.midiDisconnect,
                  inputMode: guitar.inputMode,
                  getInputLevel: guitar.getInputLevel,
                  getInputTimeData: guitar.getInputTimeData,
                  showInputMonitor,
                  setShowInputMonitor,
                  showGizmo,
                  setShowGizmo,
                }}
              />
            </Show>
          }
        >
          <Show
            when={fretboardMode() === 'tuner'}
            fallback={
              <Show
                when={fretboardMode() === 'riffTracker'}
                fallback={
                  <InteractiveGuitarFretboardCanvas
                    selectedKey={fretboardKey}
                    selectedScale={fretboardScale}
                    highlightedNotes={highlightedNotes}
                    isActive={() =>
                      activeTab() === TAB_GUITAR &&
                      guitarView() === 'interactive'
                    }
                    lastPlayedNote={lastPlayedNote}
                    onNotePlayed={handleFretNotePlayed}
                    selectedChord={selectedChord}
                    chordToneMidis={chordToneMidis}
                    mode={fretboardMode}
                    quizFoundMidis={noteQuiz.foundMidis}
                    earTargetMidi={earTraining.targetMidi}
                    earFeedback={earTraining.feedback}
                    transcriptionResults={
                      fretboardMode() === 'callResponse'
                        ? callResponse.echoResults
                        : melodyTranscription.noteResults
                    }
                    transcriptionPhase={
                      fretboardMode() === 'callResponse'
                        ? () =>
                            callResponse.phase() === 'callEcho'
                              ? 'listening'
                              : 'feedback'
                        : melodyTranscription.phase
                    }
                    cagedHighlight={cagedTrainer.highlightedFrets}
                    viewFretRange={cagedTrainer.viewFretRange}
                    singTargetMidi={singToFretboard.targetMidi}
                  />
                }
              >
                <GuitarRiffTracker state={riffTracker} />
              </Show>
            }
          >
            <GuitarTuner
              isActive={() =>
                guitar.isMicActive() &&
                activeTab() === TAB_GUITAR &&
                guitarView() === 'interactive' &&
                fretboardMode() === 'tuner'
              }
              getTimeData={() =>
                guitar.getInputTimeData() ?? new Float32Array(0)
              }
              sampleRate={() => audioEngine?.audioCtx?.sampleRate ?? 0}
              onPlayNote={(freq) => void audioEngine?.previewNote(freq, 900)}
            />
          </Show>
        </Show>

        {/* Finished-run score: a non-blocking corner card (same pattern as
            Piano and Guitar-3D) instead of a modal — the fretboard stays
            visible behind it. Inside the container so it anchors to the
            canvas; 3D keeps its own HUD card. */}
        <Show when={guitar.gameState() === 'finished' && guitarView() !== '3d'}>
          {(() => {
            const pct = () => {
              const t = guitar.totalNotes()
              return t > 0 ? Math.round((guitar.score() / (t * 100)) * 100) : 0
            }
            return (
              <div class="fn-score-corner" aria-label={RUN_SCORE.name}>
                <span class="fn-score-corner-title">{RUN_SCORE.complete}</span>
                <span class="fn-score-corner-pct">{pct()}%</span>
                <span class="fn-score-corner-grade">{runGrade(pct())}</span>
                <span class="fn-score-corner-detail">
                  {runFacts(guitar.totalNotes(), guitar.maxCombo())}
                </span>
                <div class="fn-score-corner-actions">
                  <button
                    class="fn-btn fn-btn-play"
                    onClick={() => void guitar.startGame()}
                  >
                    {GUITAR_ROOM.playAgain}
                  </button>
                  <button class="fn-btn fn-btn-close" onClick={guitar.stopGame}>
                    {GUITAR_ROOM.close}
                  </button>
                </div>
              </div>
            )
          })()}
        </Show>
      </div>

      <Show
        when={
          guitarView() === 'interactive' &&
          (fretboardMode() === 'jam' ||
            fretboardMode() === 'adaptiveJam' ||
            fretboardMode() === 'chordProgression')
        }
      >
        <DrumMachinePanel drumMachine={drumMachine} />
      </Show>
    </div>
  )
}
