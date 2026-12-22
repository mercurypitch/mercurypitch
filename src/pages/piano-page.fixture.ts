// ============================================================
// The Piano page at rest, for its tests
// ============================================================
//
// The controller and the transport the page is handed with no song loaded
// and nothing playing. A test names only what differs.

import type { PianoPage } from './PianoPage'

export type PianoPageProps = Parameters<typeof PianoPage>[0]

type FallingNotes = PianoPageProps['fallingNotes']

const still = (): void => undefined

/** The app's falling-notes controller at rest, with `over` in place. */
export const pageControllerAt = (
  over: Partial<FallingNotes> = {},
): FallingNotes =>
  ({
    isMicActive: () => false,
    startMic: async () => Promise.resolve(true),
    stopMic: still,
    gameState: () => 'idle',
    getInputLevel: () => 0,
    currentPitch: () => null,
    currentSong: () => null,
    songNotes: () => [],
    score: () => 0,
    totalNotes: () => 0,
    maxCombo: () => 0,
    mutedTrackIds: () => new Set<string>(),
    visibleTrackIds: () => new Set<string>(),
    toggleTrackMute: still,
    toggleTrackVisibility: still,
    loadSong: still,
    changeScoreTrack: still,
    ...over,
  }) as unknown as FallingNotes

/** A run that ended: `score` points over `notes` notes, `combo` the longest. */
export const finishedRun = (
  score: number,
  notes: number,
  combo: number,
): FallingNotes =>
  pageControllerAt({
    gameState: () => 'finished',
    score: () => score,
    totalNotes: () => notes,
    maxCombo: () => combo,
  })

/** The page's props at rest, with `over` in place. */
export const pianoPageAt = (
  over: Partial<PianoPageProps> = {},
): PianoPageProps => ({
  fallingNotes: pageControllerAt(),
  performance: {
    transport: {
      phase: () => 'ready',
      seekToBeat: still,
      timeline: {
        tempoBpm: () => 96,
        playheadBeat: () => 0,
        totalBeats: () => 0,
      },
    },
  } as unknown as PianoPageProps['performance'],
  volume: () => 80,
  onVolumeChange: still,
  loopEnabled: () => false,
  loopA: () => 0,
  loopB: () => 0,
  onSetLoopA: still,
  onSetLoopB: still,
  onToggleLoop: still,
  onClearLoop: still,
  onMoveLoopA: still,
  onMoveLoopB: still,
  ...over,
})
