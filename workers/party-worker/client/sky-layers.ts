// ============================================================
// Party sky layers — what the parts of the sky round a score share
// ============================================================

import type { Ground } from './score-show'

/** One part of a show (score-sky.ts). */
export interface Layer {
  /** Draws its moment, `now` in seconds since the number began to count up. */
  draw(now: number): void
  /** The show is over: takes down what isn't to stay. */
  end(): void
}

export function addCanvas(
  host: HTMLElement,
  className: string,
  width: number,
  height: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.className = className
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  host.appendChild(canvas)
  return canvas
}

/** Takes parts of the sky down, and gives the canvases' memory back at once. */
export function takeDown(layers: readonly HTMLElement[]): void {
  for (const layer of layers) {
    if (layer instanceof HTMLCanvasElement) layer.width = layer.height = 0
    if (layer.parentNode !== null) layer.parentNode.removeChild(layer)
  }
}

/** Gives a layer its place, by its middle, in pixels. */
export function putAt(
  layer: HTMLElement,
  { x, y, width, height }: Record<'x' | 'y' | 'width' | 'height', number>,
): void {
  layer.style.width = `${width}px`
  layer.style.height = `${height}px`
  layer.style.left = `${x - width / 2}px`
  layer.style.top = `${y - height / 2}px`
}

export type OrbPlace = NonNullable<Ground['orb']>

/** Where the orb is, in heights of the sky. */
export function placeOf(orb: HTMLElement, box: ClientRect): OrbPlace {
  const { left, top, width, height } = orb.getBoundingClientRect()
  return {
    x: (left + width / 2 - box.left) / box.height,
    y: (top + height / 2 - box.top) / box.height,
    width: width / box.height,
  }
}
