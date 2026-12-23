// ============================================================
// The falling-notes canvas, drawn on a context that can be read back
// ============================================================
//
// jsdom has no canvas. `readableCanvas` gives every canvas a context that
// keeps the runs of text drawn on it, a screen's width to draw in, and
// frames that come when a test asks for one: the canvas draws itself anew on
// each. A run of text measures half its size a character, as a font would.

import { vi } from 'vitest'
import type { FallingNote } from '@/stores/falling-notes-store'
import type { FallingNotesCanvas } from './FallingNotesCanvas'

export type CanvasProps = Parameters<typeof FallingNotesCanvas>[0]

/** A run of text on the canvas: the words, and where and how they stand. */
export interface CanvasText {
  readonly text: string
  readonly font: string
  readonly align: string
  readonly x: number
  readonly y: number
}

/** The canvas's box: the phone's width, and a stage's height. */
export const CANVAS = { width: 390, height: 600 } as const

const fontPx = (font: string): number =>
  Number(/(\d+(?:\.\d+)?)px/u.exec(font)?.[1] ?? 0)

/** A name of a key, or of the note on it: "C4", "F#3". */
const NOTE = /^[A-G]#?\d$/u

/**
 * Canvases that can be read. `frame()` draws once and gives the words of
 * that frame, the names of notes and keys left out. The spies are
 * `vi.restoreAllMocks()`'s and `vi.unstubAllGlobals()`'s to take back.
 */
export function readableCanvas(): { readonly frame: () => CanvasText[] } {
  let texts: CanvasText[] = []
  let next: (() => void) | null = null
  const pen: Record<string | symbol, unknown> = { font: '', textAlign: 'start' }
  pen.fillText = (text: string, x: number, y: number) => {
    texts.push({
      text,
      font: String(pen.font),
      align: String(pen.textAlign),
      x,
      y,
    })
  }
  pen.measureText = (text: string) => ({
    width: Array.from(text).length * fontPx(String(pen.font)) * 0.5,
  })
  const gradient = () => ({ addColorStop: () => undefined })
  pen.createLinearGradient = gradient
  pen.createRadialGradient = gradient
  const context = new Proxy(pen, {
    get: (target, key) => (key in target ? target[key] : () => undefined),
  })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    (() => context) as unknown as typeof HTMLCanvasElement.prototype.getContext,
  )
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(
    CANVAS.width,
  )
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(
    CANVAS.height,
  )
  vi.stubGlobal('requestAnimationFrame', (draw: () => void) => {
    next = draw
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
  return {
    frame: () => {
      texts = []
      next?.()
      return texts.filter((run) => !NOTE.test(run.text))
    },
  }
}

/** A note to play: middle C, a beat long, on the fifth beat. */
const NOTES: FallingNote[] = [
  {
    id: 0,
    midi: 60,
    name: 'C4',
    startBeat: 4,
    duration: 1,
    targetFreq: 261.6,
  },
]

/** A song under way, two bars of it in view, with `over` in place. */
export const canvasAt = (over: Partial<CanvasProps> = {}): CanvasProps => ({
  songNotes: () => NOTES,
  gameState: () => 'playing',
  playheadBeat: () => 0,
  hitResults: () => [],
  combo: () => 0,
  score: () => 0,
  totalNotes: () => 40,
  notesMissed: () => 0,
  currentPitch: () => null,
  isMicActive: () => false,
  ...over,
})
