// ============================================================
// A page for the Voice Mirror's tests, and a canvas that keeps its words
// ============================================================
//
// jsdom has no canvas, and nothing on the Mirror is still: it counts in,
// records and paints. `openPage` gives a test a page whose clock it runs
// itself and whose canvases keep the words written on them, in order, so a
// painted card reads as a list of lines; `leavePage` puts everything back.
// A run of text measures half its size a character, as a font would, so a
// long line is drawn smaller here too.

import { cleanup, fireEvent, screen } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { freshEdges } from './mirror-edges.fixture'

/** Every line written on a canvas of the page, in order. */
export const painted: string[] = []

function stubCanvas(): void {
  const pen: Record<string | symbol, unknown> = {
    font: '',
    fillText: (text: string) => {
      painted.push(text)
    },
    measureText: (text: string) => ({
      width:
        Array.from(text).length *
        Number(/(\d+)px/u.exec(String(pen.font))?.[1] ?? 0) *
        0.5,
    }),
  }
  const gradient = () => ({ addColorStop: () => undefined })
  pen.createLinearGradient = gradient
  pen.createRadialGradient = gradient
  const context = new Proxy(pen, {
    get: (target, key) => (key in target ? target[key] : () => undefined),
  })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    (() => context) as unknown as typeof HTMLCanvasElement.prototype.getContext,
  )
  // The demo of a task draws its path in one, and asks whether it may move.
  vi.stubGlobal(
    'Path2D',
    class {
      moveTo(): void {}
      lineTo(): void {}
    },
  )
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
}

/** The clipboard takes what it is handed, or refuses it. */
export function clipboard(takes: boolean): void {
  const write = () =>
    takes ? Promise.resolve() : Promise.reject(new Error('refused'))
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { write, writeText: write },
  })
}

/** A page nobody has touched, whose clock stands still. */
export function openPage(): void {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
    ],
  })
  Object.defineProperty(HTMLImageElement.prototype, 'decode', {
    configurable: true,
    value: () => Promise.resolve(),
  })
  localStorage.clear()
  freshEdges()
  stubCanvas()
  painted.length = 0
  // A browser that copies a picture has this too.
  vi.stubGlobal('ClipboardItem', vi.fn())
  clipboard(true)
}

/** Puts back what a screen left behind it. Call it after each. */
export function leavePage(): void {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  localStorage.clear()
  history.replaceState(null, '', '/')
}

/** Lets the page's clock run on, with whatever waits for it. */
export const pass = (ms: number): Promise<unknown> =>
  vi.advanceTimersByTimeAsync(ms)

/** The first element there that `selector` matches. */
export function found(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector)
  if (element === null) throw new Error(`no ${selector} on the page`)
  return element
}

/** Presses the button of that name and waits for what it does at once. */
export async function press(name: string): Promise<void> {
  fireEvent.click(screen.getByRole('button', { name }))
  await pass(0)
}
