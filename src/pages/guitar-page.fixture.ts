// ============================================================
// The Guitar page at rest, for its tests
// ============================================================
//
// What the page reads of the guitar while no song is loaded and nothing
// plays: its controller, its fretboard, and its practice modes, each one
// waiting for its first note. And the tabs a Guitar Pro file may hold, by
// how many parts of each kind. A test names only what differs.

import type { GuitarContextValue } from '@/contexts/GuitarContext'
import type { MidiSong, MidiSongTrack } from '@/lib/midi-song'

type Modes = GuitarContextValue['modes']

/** What differs from the page at rest, by where the page reads it. */
export interface GuitarOver {
  readonly guitar?: Partial<GuitarContextValue['guitar']>
  readonly fretboard?: Partial<GuitarContextValue['fretboard']>
  readonly modes?: { readonly [Mode in keyof Modes]?: Partial<Modes[Mode]> }
}

const still = (): void => undefined

const CONTROLLER = {
  gameState: () => 'idle',
  songBpm: () => 120,
  playheadBeat: () => 0,
  totalBeats: () => 0,
  score: () => 0,
  totalNotes: () => 0,
  combo: () => 0,
  maxCombo: () => 0,
  currentSong: () => null,
  selectedSongName: () => '',
  mutedTrackIds: () => new Set<string>(),
  visibleTrackIds: () => new Set<string>(),
  instrumentType: () => 'guitar-acoustic',
  articulationId: () => 0,
  detectedMidi: () => null,
  detectedClarity: () => 0,
  isMicActive: () => false,
  getInputLevel: () => 0,
  startMic: async () => Promise.resolve(true),
  stopMic: still,
  startGame: still,
  stopGame: still,
}

const FRETBOARD = {
  guitarView: () => 'hero',
  setGuitarView: still,
  fretboardKey: () => 'C',
  setFretboardKey: still,
  fretboardScale: () => 'major',
  setFretboardScale: still,
  fretboardMode: () => 'explore',
  setFretboardMode: still,
  chordDegree: () => null,
  setChordDegree: still,
  selectedChord: () => null,
}

const MODES = {
  noteQuiz: {
    targetMidiClass: () => 0,
    foundMidis: () => new Set<number>(),
    score: () => 0,
    timeLeft: () => 30,
    roundActive: () => false,
  },
  earTraining: {
    difficulty: () => 'easy',
    streak: () => 0,
    accuracy: () => 0,
    feedback: () => null,
  },
  melodyTranscription: {
    phase: () => 'idle',
    currentNoteIndex: () => 0,
    phraseLength: () => 3,
    score: () => 0,
  },
  callResponse: {
    phase: () => 'idle',
    callNotes: () => [],
    userEchoNotes: () => [],
    userImprovNotes: () => [],
    totalScore: () => 0,
  },
  cagedTrainer: {
    activeShape: () => 'E',
    activeChord: () => 'C',
  },
  chordProgression: {
    progressionName: () => 'I-V-vi-IV',
    currentChordName: () => '',
    playing: () => false,
  },
  singToFretboard: {
    phase: () => 'listening',
    targetNoteName: () => '',
    streak: () => 0,
    totalFound: () => 0,
  },
  transcriptionTrainer: {
    phase: () => 'idle',
    currentTime: () => 0,
    duration: () => 0,
    foundNotes: () => [],
    loopEnabled: () => false,
    playbackRate: () => 1,
  },
  adaptiveJam: {
    currentChordRoot: () => 'C',
    currentChord: () => 'maj',
    userNoteDensity: () => 0,
    chordHistory: () => [],
  },
  riffTracker: { phase: () => 'idle' },
}

/** What `useGuitar` gives the page, with `over` in place. */
export const guitarAt = (over: GuitarOver = {}): GuitarContextValue =>
  ({
    guitar: { ...CONTROLLER, ...over.guitar },
    fretboard: { ...FRETBOARD, ...over.fretboard },
    modes: Object.fromEntries(
      Object.entries(MODES).map(([mode, atRest]) => [
        mode,
        { ...atRest, ...over.modes?.[mode as keyof Modes] },
      ]),
    ),
    drumMachine: {},
    drumBpm: () => 100,
    setDrumBpm: still,
    onFretNotePlayed: still,
  }) as unknown as GuitarContextValue

/** The Fretboard view in one practice mode, with what that mode holds. */
export const practicing = <Mode extends keyof Modes>(
  mode: Mode,
  state: Partial<Modes[Mode]> = {},
): GuitarOver => ({
  fretboard: { guitarView: () => 'interactive', fretboardMode: () => mode },
  modes: { [mode]: state },
})

/** A finished run: `score` points over `notes` notes, `combo` the longest. */
export const finishedRun = (
  score: number,
  notes: number,
  combo: number,
): GuitarOver => ({
  guitar: {
    gameState: () => 'finished',
    score: () => score,
    totalNotes: () => notes,
    maxCombo: () => combo,
  },
})

const PITCHED = {
  kind: 'pitched',
  notes: [{ midi: 60, startBeat: 0, duration: 1 }],
  noteCount: 1,
}
const DRUMS = { kind: 'percussion', notes: [], noteCount: 0 }

/** A Guitar Pro file's tab, by how many of its parts are pitched and drums. */
export function tabOf(pitched: number, drums: number): MidiSong {
  const parts = [
    ...Array.from({ length: pitched }, () => PITCHED),
    ...Array.from({ length: drums }, () => DRUMS),
  ]
  return {
    bpm: 96,
    tracks: parts.map((part, index) => ({
      ...part,
      id: `part-${index}`,
      name: `Part ${index + 1}`,
      instrumentName: 'Steel Guitar',
    })) as unknown as MidiSongTrack[],
  }
}

/** A picked file whose bytes `read` gives: at once, unless a test holds them. */
export const picked = (
  name: string,
  read: () => Promise<ArrayBuffer> = async () =>
    Promise.resolve(new ArrayBuffer(0)),
): File => ({ name, arrayBuffer: read }) as unknown as File
