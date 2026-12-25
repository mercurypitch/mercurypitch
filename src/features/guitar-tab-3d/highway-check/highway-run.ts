// ============================================================
// Highway run: the 3D highway, played for some seconds and timed
// ============================================================
//
// The renderer is the one Guitar Night plays on (createTabRenderer), on the
// same string highway, eight beats ahead. One thing is added that Guitar Night
// does not draw: each note lights up as it lands, as it will in the phone's
// Guitar room, and the lights cost time of their own. The loop differs too. GuitarTab3DView holds a
// phone to the rate and the density its tier allows (src/lib/device-tier.ts),
// so timing the view would read that rule back. Here the first two runs draw
// on every frame the screen asks for, and the third keeps that rule.
//
// The first frames of a run are drawn and not counted. They compile the song
// and warm the drawing up, which a player meets once and before the first note.
//
// Drawing on a canvas hands the work to another process, so our own time in
// render() is not the whole cost. The frame rate is: the screen stops asking
// while it waits. In case it does not, the run ends by reading one pixel
// back, which waits until everything asked for has been drawn.

import { createAdaptiveFrameRateLimiter } from '@/lib/frame-rate-limiter'
import { buildTabScene } from '../renderer/build-tab-scene'
import { tabCameraPreset } from '../renderer/camera-presets'
import type { DisplaySettings, TabRenderer } from '../renderer/TabRenderer'
import { createTabRenderer, VELVET_DISPLAY } from '../renderer/TabRenderer'
import type { FrameReading } from './frame-readings'
import { heldRate, readFrames } from './frame-readings'
import type { MadeUpTab } from './made-up-tab'
import { MADE_UP_BPM, OPEN_STRINGS } from './made-up-tab'

export interface HighwayRunSettings {
  id: 'full' | 'reduced' | 'today'
  label: string
  effects: NonNullable<DisplaySettings['effects']>
  /** Canvas pixels to a CSS pixel, at most. */
  scale: number
  /** Held to the rate and the density the app gives this phone today. */
  heldToToday: boolean
}

export const HIGHWAY_RUNS: readonly [
  HighwayRunSettings,
  HighwayRunSettings,
  HighwayRunSettings,
] = [
  {
    id: 'full',
    label: 'All effects',
    effects: 'full',
    scale: 2,
    heldToToday: false,
  },
  {
    id: 'reduced',
    label: 'Fewer effects',
    effects: 'reduced',
    scale: 1.5,
    heldToToday: false,
  },
  {
    id: 'today',
    label: "Held to the app's limit",
    effects: 'full',
    scale: 2,
    heldToToday: true,
  },
]

/** The rate and the density src/lib/device-tier.ts gives this phone. */
export interface TodaysRule {
  fps: number
  scale: number
}

export interface HighwayRunOptions {
  canvas: HTMLCanvasElement
  /** The canvas on the page, in CSS pixels. */
  width: number
  height: number
  devicePixelRatio: number
  tab: MadeUpTab
  settings: HighwayRunSettings
  seconds: number
  /** The rate of the screen (screenRate). */
  screen: number
  today?: TodaysRule
  signal?: AbortSignal
  createRenderer?: () => TabRenderer
}

export interface HighwayRunResult {
  settings: HighwayRunSettings
  reading: FrameReading
  /** Canvas pixels to a CSS pixel, as drawn. */
  scale: number
  /** How long the last frames were still being drawn after the run. */
  drainMs: number
}

type LandedNote = NonNullable<
  Parameters<typeof buildTabScene>[0]['feedback']
>['hitResults'][number]

/** Frames drawn before the count starts: a second of them at 30. */
export const WARM_UP_FRAMES = 30
/** What Guitar Night shows of the tab at once. */
const BEATS_AHEAD = 8
/** The same width at which Guitar Night moves its camera back. */
const NARROW_WIDTH = 720

const nextFrame = (): Promise<number> =>
  new Promise((resolve) => {
    requestAnimationFrame(resolve)
  })

/** The times of `count` frames nothing was drawn on. */
export async function emptyFrames(count: number): Promise<number[]> {
  const times: number[] = []
  while (times.length < count) times.push(await nextFrame())
  return times
}

/** Waits until the canvas has drawn all it was asked to; in ms. */
function drain(canvas: HTMLCanvasElement): number {
  const from = performance.now()
  canvas.getContext('2d')?.getImageData(0, 0, 1, 1)
  return performance.now() - from
}

/** Lands every note before `beat`, from `next` on; the next one after them. */
function landUpTo(
  beat: number,
  notes: MadeUpTab['notes'],
  next: number,
  hitResults: LandedNote[],
): number {
  let at = next
  for (; at < notes.length; at += 1) {
    const note = notes[at]!
    if (note.startBeat >= beat) break
    hitResults.push({
      itemIndex: note.id,
      midiNote: note.midi,
      noteName: note.noteName,
      stringIndex: note.stringIndex,
      timing: 'great',
      score: 0,
      timestamp: Date.now(),
    })
  }
  return at
}

/** One run. Null when it was stopped before its end. */
export async function runHighway(
  options: HighwayRunOptions,
): Promise<HighwayRunResult | null> {
  const { canvas, width, height, tab, settings, signal } = options
  const today = settings.heldToToday ? options.today : undefined
  const scale = Math.min(
    options.devicePixelRatio,
    settings.scale,
    today?.scale ?? Number.POSITIVE_INFINITY,
  )
  const limiter = createAdaptiveFrameRateLimiter(
    () => today?.fps ?? Number.POSITIVE_INFINITY,
  )
  const display: DisplaySettings = {
    ...VELVET_DISPLAY,
    effects: settings.effects,
  }
  const renderer = (options.createRenderer ?? createTabRenderer)()
  await renderer.mount(canvas)
  renderer.resize(width, height, scale)
  renderer.setCamera(tabCameraPreset('flow', { narrow: width <= NARROW_WIDTH }))

  const times: number[] = []
  const drawMs: number[] = []
  const hitResults: LandedNote[] = []
  // From the middle, where a real song is at its fullest and the search
  // through the notes has as many behind it as ahead.
  const startIndex = Math.floor(tab.notes.length / 2)
  const startBeat = tab.notes[startIndex]?.startBeat ?? 0
  let landed = startIndex
  let playingFrom: number | null = null
  let countingFrom: number | null = null
  let warmUp = WARM_UP_FRAMES

  try {
    for (;;) {
      const now = await nextFrame()
      if (signal?.aborted === true) return null
      playingFrom ??= now
      if (!limiter.shouldRun(now / 1000)) continue
      const playheadBeat =
        startBeat + ((now - playingFrom) / 1000 / 60) * MADE_UP_BPM
      const drawFrom = performance.now()
      landed = landUpTo(playheadBeat, tab.notes, landed, hitResults)
      renderer.render(
        buildTabScene({
          notes: tab.notes,
          playheadBeat,
          visibleBeatWindow: BEATS_AHEAD,
          showNoteLabels: false,
          showFretboard: true,
          display,
          presentation: 'string-highway',
          tuning: { stringCount: OPEN_STRINGS.length, openMidi: OPEN_STRINGS },
          feedback: {
            hitResults,
            detectedMidi: null,
            detectedClarity: 0,
            showUserNotes: false,
          },
        }),
      )
      if (warmUp > 0) {
        warmUp -= 1
        continue
      }
      countingFrom ??= now
      times.push(now)
      drawMs.push(performance.now() - drawFrom)
      // After it is counted: a stall that outlasts the run is in the reading.
      if ((now - countingFrom) / 1000 > options.seconds) break
    }
    // The last frame gets its own time, so what is left is a backlog alone.
    await nextFrame()
    return {
      settings,
      reading: readFrames(
        times,
        drawMs,
        heldRate(options.screen, today?.fps ?? Number.POSITIVE_INFINITY),
      ),
      scale,
      drainMs: drain(canvas),
    }
  } finally {
    renderer.dispose()
  }
}
