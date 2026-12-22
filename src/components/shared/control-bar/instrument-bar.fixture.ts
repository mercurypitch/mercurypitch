// ============================================================
// The two instrument bars at rest, for their tests
// ============================================================
//
// What the Piano and Guitar control bars are handed with nothing playing: no
// microphone, no MIDI keyboard, no loop. A test names only what differs.

import type { GuitarControlBar } from '@/components/guitar/GuitarControlBar'
import type { PianoControlBar } from '@/components/piano/PianoControlBar'

export type PianoBarProps = Parameters<typeof PianoControlBar>[0]
export type GuitarBarProps = Parameters<typeof GuitarControlBar>[0]

const still = (): void => undefined

/** What both bars take. */
const atRest = {
  isPlaying: () => false,
  isPaused: () => false,
  onPlay: still,
  onPause: still,
  onResume: still,
  onStop: still,
  isCountingIn: () => false,
  countInBeat: () => 0,
  volume: () => 80,
  onVolumeChange: still,
  bpm: () => 96,
  onBpmChange: still,
  micActive: () => false,
  onMicToggle: still,
  midiConnected: () => false,
  onMidiToggle: still,
  showNoteLabels: () => false,
  onToggleNoteLabels: still,
}

/** The Piano bar at rest, playing its song once, with `over` in place. */
export const pianoBar = (over: Partial<PianoBarProps> = {}): PianoBarProps => ({
  ...atRest,
  playMode: () => 'once',
  playModeChange: still,
  practiceCycles: () => 4,
  onCyclesChange: still,
  currentCycle: () => 2,
  speed: () => 1,
  onSpeedChange: still,
  midiDevices: () => [],
  selectedMidiInputId: () => null,
  onMidiDeviceChange: still,
  zoomPercent: () => 150,
  onZoomIn: still,
  onZoomOut: still,
  loopEnabled: () => false,
  loopA: () => 0,
  loopB: () => 0,
  onSetLoopA: still,
  onSetLoopB: still,
  onToggleLoop: still,
  onClearLoop: still,
  ...over,
})

/** The Guitar bar at rest, with `over` in place. */
export const guitarBar = (
  over: Partial<GuitarBarProps> = {},
): GuitarBarProps => ({
  ...atRest,
  showUserNotes: () => false,
  onToggleUserNotes: still,
  ...over,
})

/** Two MIDI keyboards, by the names they give themselves. */
export const MIDI_KEYBOARDS = [
  { id: 'port-1', name: 'CASIO USB-MIDI' },
  { id: 'port-2', name: 'Launchkey Mini' },
] as unknown as ReturnType<PianoBarProps['midiDevices']>
