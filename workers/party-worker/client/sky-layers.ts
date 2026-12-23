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

/** Where something is, by its middle. */
export type Place = Record<'x' | 'y' | 'width' | 'height', number>

/** The same place where one is `scale`: heights of the sky as pixels, or pixels
 * of the page as those of a canvas. */
export const times = (
  { x, y, width, height }: Place,
  scale: number,
): Place => ({
  x: x * scale,
  y: y * scale,
  width: width * scale,
  height: height * scale,
})

/** Gives a layer its place, in pixels. */
export function putAt(
  layer: HTMLElement,
  { x, y, width, height }: Place,
): void {
  layer.style.width = `${width}px`
  layer.style.height = `${height}px`
  layer.style.left = `${x - width / 2}px`
  layer.style.top = `${y - height / 2}px`
}

/** A shape to take out of what burns, again in every frame. */
export interface Stencil {
  cut(ctx: CanvasRenderingContext2D, place: Place): void
  end(): void
}

/** The shape of a picture. It is kept as large as it was drawn last, pixel for
 * pixel, and stretched again only for another size: a set that draws without
 * its graphics chip takes long to stretch one in every frame. */
export function createStencil(picture: CanvasImageSource): Stencil {
  const own = document.createElement('canvas')
  own.width = own.height = 0
  return {
    cut(ctx, { x, y, width, height }) {
      if (Math.abs(own.height - height) > 1) {
        own.width = Math.max(1, Math.round(width))
        own.height = Math.max(1, Math.round(height))
        own.getContext('2d')?.drawImage(picture, 0, 0, own.width, own.height)
      }
      const [left, top] = [x - own.width / 2, y - own.height / 2]
      ctx.drawImage(own, Math.round(left), Math.round(top))
    },
    end() {
      own.width = own.height = 0
    },
  }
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
