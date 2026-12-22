// ============================================================
// The 3D tab at rest, for its tests
// ============================================================
//
// `controlsAt` gives what the Guitar page hands the 3D view: the tab's
// transport, its speed, its loop, its inputs and its score, with every
// control off and nothing played. A test puts what it is about on top.
// `marksDrawn` draws a note with marks of its own on a canvas that can be
// read back, in one of the renderer's two looks.

import { readableCanvas } from '@/components/falling-notes-canvas.fixture'
import type { GuitarTechnique } from '@/lib/guitar/guitar-notation'
import type { GuitarNote } from '@/lib/guitar/guitar-synth'
import { buildTabScene } from './renderer/build-tab-scene'
import { Canvas2dTabRenderer } from './renderer/canvas2d/Canvas2dTabRenderer'
import type { TabScene } from './renderer/TabRenderer'
import { DEFAULT_DISPLAY } from './renderer/TabRenderer'
import type { Tab3DControls } from './ui/Tab3DHud'

const nothing = (): void => undefined

/** A note judged, as the controls tell of it. */
type Judged = ReturnType<Tab3DControls['hitResults']>[number]

/** The controls of a tab at rest, with `over` in place. */
export const controlsAt = (
  over: Partial<Tab3DControls> = {},
): Tab3DControls => ({
  gameState: () => 'idle',
  togglePlay: nothing,
  songName: () => 'Canon in D',
  songBpm: () => 96,
  playheadBeat: () => 0,
  playbackRate: () => 1,
  setPlaybackRate: nothing,
  transpose: () => 0,
  setTranspose: nothing,
  transposeBounds: () => [-12, 12],
  showNoteLabels: () => false,
  setShowNoteLabels: nothing,
  showFretboard: () => false,
  setShowFretboard: nothing,
  loopEnabled: () => false,
  loopStartBeat: () => 4,
  setLoopStartBeat: nothing,
  loopEndBeat: () => 12,
  setLoopEndBeat: nothing,
  rampEnabled: () => false,
  setRampEnabled: nothing,
  startingRate: () => 0.5,
  setStartingRate: nothing,
  stepRate: () => 0.05,
  setStepRate: nothing,
  startPracticeLoop: nothing,
  stopPracticeLoop: nothing,
  score: () => 0,
  totalNotes: () => 0,
  maxCombo: () => 0,
  recentScores: () => [],
  startGame: nothing,
  stopGame: nothing,
  combo: () => 0,
  detectedMidi: () => null,
  detectedClarity: () => 0,
  hitResults: () => [],
  showUserNotes: () => true,
  isMicActive: () => false,
  startMic: nothing,
  stopMic: nothing,
  midiConnected: () => false,
  midiConnect: nothing,
  midiDisconnect: nothing,
  inputMode: () => 'keyboard',
  getInputLevel: () => 0,
  getInputTimeData: () => null,
  showInputMonitor: () => false,
  setShowInputMonitor: nothing,
  showGizmo: () => false,
  setShowGizmo: nothing,
  ...over,
})

/** A note a beat ahead of the play line: E4 on the fifth fret. */
export const noteAt = (over: Partial<GuitarNote> = {}): GuitarNote => ({
  id: 'note',
  midi: 64,
  noteName: 'E4',
  stringIndex: 0,
  fret: 5,
  startBeat: 1,
  duration: 2,
  targetFreq: 329.63,
  ...over,
})

/** A note the scorer judged. */
export const judgedAs = (timing: Judged['timing']): Judged => ({
  itemIndex: 'note',
  midiNote: 64,
  noteName: 'E4',
  stringIndex: 0,
  timing,
  score: 0,
  timestamp: 0,
})

/** The words the renderer draws, in one frame, for a note that carries
 *  `techniques`: in the Guitar page's look, or in `display`. */
export function marksDrawn(
  techniques: readonly GuitarTechnique[],
  display: TabScene['display'] = DEFAULT_DISPLAY,
): ReturnType<ReturnType<typeof readableCanvas>['frame']> {
  const canvas = readableCanvas()
  const renderer = new Canvas2dTabRenderer()
  renderer.mount(document.createElement('canvas'))
  const scene = buildTabScene({
    notes: [
      noteAt({ notation: { techniques } }),
      noteAt({ id: 'next', fret: 7, midi: 66, startBeat: 2 }),
    ],
    playheadBeat: 0,
    visibleBeatWindow: 8,
    showNoteLabels: true,
    showFretboard: true,
    display,
    loopSpan: { startBeat: 1, endBeat: 5, active: true },
  })
  requestAnimationFrame(() => renderer.render(scene))
  return canvas.frame()
}
