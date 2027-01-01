// ============================================================
// The card's renderer: who gets one, and that it gives everything back
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeGl, stubContext } from '@/lib/merc/fake-gl.test-fixtures'
import type { CardRenderer } from './card-renderer'
import { createCardRenderer, turnMatrix } from './card-renderer'
import { lookAt, REVEAL_END } from './reveal-clock'
import { cardFrame, stageLayout } from './reveal-frame'

/** Merc's fake, with the calls this renderer makes besides. */
function cardGl(name = 'Apple GPU') {
  const fake = createFakeGl()
  const noop = (): void => undefined
  const calls = { mipmaps: 0 }
  Object.assign(fake.gl, {
    RENDERER: 0x1f01,
    getParameter: () => name,
    createBuffer: () => {
      const buffer = { kind: 'buffer' }
      fake.live.add(buffer)
      return buffer
    },
    deleteBuffer: (o: { kind: string }) => fake.live.delete(o),
    bindBuffer: noop,
    bufferData: noop,
    getAttribLocation: () => 0,
    enableVertexAttribArray: noop,
    vertexAttribPointer: noop,
    enable: noop,
    disable: noop,
    cullFace: noop,
    blendFunc: noop,
    clearColor: noop,
    clear: noop,
    pixelStorei: noop,
    texImage2D: noop,
    generateMipmap: () => {
      calls.mipmaps++
    },
    uniformMatrix3fv: noop,
    uniformMatrix4fv: noop,
    uniform3f: noop,
    isContextLost: () => fake.state.lost,
  })
  return { ...fake, calls }
}

const SHEETS = ['tA', 'tB', 'tP', 'mA', 'mB'] as const

let canvas: HTMLCanvasElement
let onLost: ReturnType<typeof vi.fn<() => void>>

const make = (isSoftware = false): CardRenderer | null =>
  createCardRenderer(canvas, { isSoftware: () => isSoftware, onLost })

beforeEach(() => {
  canvas = document.createElement('canvas')
  onLost = vi.fn<() => void>()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('who gets a renderer', () => {
  it('not a browser without WebGL 2', () => {
    stubContext(null)
    expect(make()).toBeNull()
  })

  it('not one that draws with the CPU, and its context goes back at once', () => {
    const fake = cardGl('Google SwiftShader')
    stubContext(fake.gl)
    expect(make(true)).toBeNull()
    expect(fake.loseContext).toHaveBeenCalledTimes(1)
  })
})

describe('drawing', () => {
  const phone = stageLayout(390, 844, { top: 0, bottom: 0, foot: 106 })

  it('draws nothing before all five sheets are there', () => {
    const fake = cardGl()
    stubContext(fake.gl)
    const renderer = make()
    renderer?.resize(390, 844, 2)
    renderer?.draw(cardFrame(lookAt(0), phone))
    expect(fake.state.draws).toBe(0)
    for (const sheet of SHEETS) renderer?.upload(sheet, canvas)
    expect(fake.calls.mipmaps).toBe(5)
    renderer?.draw(cardFrame(lookAt(0), phone))
    // The card and its reflection.
    expect(fake.state.draws).toBe(2)
    renderer?.draw(cardFrame(lookAt(REVEAL_END), phone))
    expect(fake.state.draws).toBe(3)
  })

  it('has as many pixels as it is given', () => {
    const fake = cardGl()
    stubContext(fake.gl)
    make()?.resize(390, 844, 1.5)
    expect([canvas.width, canvas.height]).toEqual([585, 1266])
  })
})

describe('compiling', () => {
  it('waits to be asked, and asks the driver once', () => {
    const fake = cardGl()
    stubContext(fake.gl)
    const renderer = make()
    expect(fake.programs()).toBe(0)
    expect(renderer?.linked()).toBe(false)
    renderer?.start()
    renderer?.start()
    expect(fake.programs()).toBe(1)
    expect(renderer?.linked()).toBe(true)
  })
})

describe('letting go', () => {
  it('gives back every object, the context and the canvas', () => {
    const fake = cardGl()
    stubContext(fake.gl)
    const renderer = make()
    renderer?.start()
    for (const sheet of SHEETS) renderer?.upload(sheet, canvas)
    // Five sheets, the mesh and the program.
    expect(fake.live.size).toBeGreaterThanOrEqual(7)
    renderer?.dispose()
    expect(fake.live.size).toBe(0)
    expect(fake.loseContext).toHaveBeenCalledTimes(1)
    expect([canvas.width, canvas.height]).toEqual([0, 0])
    renderer?.dispose()
    expect(fake.loseContext).toHaveBeenCalledTimes(1)
    expect(onLost).not.toHaveBeenCalled()
  })

  it('tells once of a context the browser took, and lets go of the canvas', () => {
    const fake = cardGl()
    stubContext(fake.gl)
    const renderer = make()
    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
    expect(onLost).toHaveBeenCalledTimes(1)
    renderer?.dispose()
    expect([canvas.width, canvas.height]).toEqual([0, 0])
  })
})

describe('the turn', () => {
  it('is none at rest, and shows the other side after half a round', () => {
    const near = (m: number[]) => m.map((v) => Math.round(v * 1e6) / 1e6 + 0)
    expect(near(turnMatrix(0, 0, 0))).toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1])
    expect(near(turnMatrix(180, 0, 0))).toEqual([-1, 0, 0, 0, 1, 0, 0, 0, -1])
  })
})
