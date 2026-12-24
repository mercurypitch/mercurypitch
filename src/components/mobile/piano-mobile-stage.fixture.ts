// ============================================================
// The phone Piano stage at rest, for its tests
// ============================================================
//
// The controller, the transport and the song picker the stage is handed with
// one song's tempo and nothing playing. A test names only what differs.

import type { PianoMobileStageProps } from './PianoMobileStage'

type FallingNotes = PianoMobileStageProps['fallingNotes']
type Performance = PianoMobileStageProps['performance']
type Picker = PianoMobileStageProps['picker']

const still = (): void => undefined

/** The app's falling-notes controller at rest, with `over` in place. */
export const fallingNotesAt = (
  over: Partial<FallingNotes> = {},
): FallingNotes =>
  ({
    isMicActive: () => false,
    getInputLevel: () => 0,
    startMic: async () => Promise.resolve(true),
    stopMic: still,
    zoomPercent: () => 150,
    zoomIn: still,
    zoomOut: still,
    showNoteLabels: () => false,
    toggleNoteLabels: still,
    isCountingIn: () => false,
    countInBeat: () => 0,
    pianoPlayMode: () => 'once',
    setPianoPlayMode: still,
    pianoCurrentCycle: () => 2,
    setPianoCurrentCycle: still,
    pianoRepeatCycles: () => 4,
    setPianoRepeatCycles: still,
    midiConnected: () => false,
    midiConnect: async () => Promise.resolve(),
    midiDisconnect: still,
    midiDevices: () => [],
    selectedMidiInputId: () => null,
    selectMidiInput: still,
    ...over,
  }) as unknown as FallingNotes

/** The transport in `phase`, sixteen beats of a song at 96 BPM and a bit. */
export const performanceIn = (
  phase: ReturnType<Performance['transport']['phase']> = 'ready',
): Performance =>
  ({
    transport: {
      phase: () => phase,
      play: async () => Promise.resolve(),
      pause: still,
      stop: still,
      speed: () => 1,
      setSpeed: still,
      setTempoBpm: still,
      seekToBeat: still,
      timeline: {
        // As a file's tempo map gives it; the stage rounds what it shows.
        tempoBpm: () => 96.4,
        playheadBeat: () => 0,
        totalBeats: () => 16,
      },
    },
  }) as unknown as Performance

/** The song picker with neither of its lists open, with `over` in place. */
export const pickerAt = (over: Partial<Picker> = {}): Picker =>
  ({
    isModalOpen: () => false,
    setIsModalOpen: still,
    trackModalSong: () => null,
    setTrackModalSong: still,
    pendingScoreId: () => '',
    setPendingScoreId: still,
    pendingBackingIds: () => new Set<string>(),
    setPendingBackingIds: still,
    applyTrackSelection: still,
    ...over,
  }) as unknown as Picker
