// ============================================================
// The card's renderer: who gets one, and that it gives everything back
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeGl, stubContext } from '@/lib/merc/fake-gl.test-fixtures'
import { cardMesh } from './card-mesh'
import type { CardRenderer } from './card-renderer'
import { createCardRenderer, turnMatrix } from './card-renderer'
import { lookAt, REVEAL_END } from './reveal-clock'
import type { CardFrame } from './reveal-frame'
import { cardFrame, NO_HAND, stageLayout } from './reveal-frame'

const mesh = cardMesh()
const PARTS: Record<string, string> = {
  [`0+${mesh.glow}`]: 'card',
  [`${mesh.side}+${mesh.glow - mesh.side}`]: 'side',
  [`${mesh.glow}+${mesh.count - mesh.glow}`]: 'glow',
}

/** How a draw meets what is there: the factors for its own colours and theirs. */
const BLENDS: Record<string, string> = {
  'ONE ONE_MINUS_SRC_ALPHA': 'over',
  'ONE_MINUS_DST_ALPHA ONE': 'into the gaps',
  'ONE ONE_MINUS_SRC_COLOR': 'as light',
}

/** What the shader has to be told of each, by uNear. */
const NEAR: Record<string, number> = {
  card: 0,
  'card, over': 0,
  'side, over': 1,
  'side, into the gaps': 2,
}

/** Merc's fake, with the calls this renderer makes besides, and every draw in
 *  words: on the floor or not, which part, how it is blended. */
function cardGl(name = 'Apple GPU') {
  const fake = createFakeGl()
  const noop = (): void => undefined
  const calls = {
    mipmaps: 0,
    draws: [] as string[],
    culled: [] as string[],
    side: [] as number[],
    meet: [] as number[],
    shine: NaN,
  }
  const now = {
    on: new Set<string>(),
    blend: '',
    cull: '',
    floor: false,
    near: 0,
    deep: true,
  }
  const names = [
    ...['BLEND', 'CULL_FACE', 'DEPTH_TEST', 'FRONT', 'BACK', 'ONE'],
    ...['ONE_MINUS_SRC_ALPHA', 'ONE_MINUS_SRC_COLOR', 'ONE_MINUS_DST_ALPHA'],
  ]
  Object.assign(fake.gl, Object.fromEntries(names.map((n) => [n, n])), {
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
    enable: (what: string) => now.on.add(what),
    disable: (what: string) => now.on.delete(what),
    cullFace: (which: string) => {
      now.cull = which
    },
    blendFunc: (own: string, there: string) => {
      now.blend = BLENDS[`${own} ${there}`] ?? 'unknown'
    },
    blendFuncSeparate: (own: string, there: string) => {
      now.blend = BLENDS[`${own} ${there}`] ?? 'unknown'
    },
    depthMask: (on: boolean) => {
      now.deep = on
    },
    clearColor: noop,
    clear: noop,
    pixelStorei: noop,
    texImage2D: noop,
    generateMipmap: () => {
      calls.mipmaps++
    },
    uniformMatrix3fv: noop,
    uniformMatrix4fv: noop,
    uniform2f: (at: { name: string }, ...v: number[]) => {
      if (at.name === 'uSide') calls.side = v
    },
    uniform3f: (at: { name: string }, ...v: number[]) => {
      if (at.name === 'uMeet') calls.meet = v
      if (at.name === 'uMir') now.floor = v[0] > 0
    },
    uniform1f: (at: { name: string }, v: number) => {
      if (at.name === 'uNear') now.near = v
      if (at.name === 'uShine') calls.shine = v
    },
    drawArrays: (_mode: number, first: number, count: number) => {
      fake.state.draws++
      const how = now.on.has('BLEND') ? `, ${now.blend}` : ''
      const what = `${PARTS[`${first}+${count}`]}${how}`
      calls.draws.push(`${now.floor ? 'floor: ' : ''}${what}`)
      calls.culled.push(now.on.has('CULL_FACE') ? now.cull : 'nothing')
      if (what in NEAR) expect(now.near).toBe(NEAR[what])
      // The side comes twice: the first may not hide the second.
      expect(now.deep).toBe(what !== 'side, into the gaps')
      // The glow lies over everything; all else has to hide what is behind it.
      expect(now.on.has('DEPTH_TEST')).toBe(what !== 'glow, as light')
    },
    isContextLost: () => fake.state.lost,
  })
  return { ...fake, calls }
}

const SHEETS = ['tA', 'tB', 'tP', 'mA', 'mB'] as const

let canvas: HTMLCanvasElement
let onLost: ReturnType<typeof vi.fn<() => void>>

const make = (isSoftware = false): CardRenderer | null =>
  createCardRenderer(canvas, {
    isSoftware: () => isSoftware,
    onLost,
    meet: 0.1,
  })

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
    expect(fake.state.draws).toBeGreaterThan(0)
  })

  it('has as many pixels as it is given', () => {
    const fake = cardGl()
    stubContext(fake.gl)
    make()?.resize(390, 844, 1.5)
    expect([canvas.width, canvas.height]).toEqual([585, 1266])
  })
})

describe('the side toward the eye', () => {
  const phone = stageLayout(390, 844, { top: 0, bottom: 0, foot: 106 })
  /** The resting card, turned by hand to an angle of its own. */
  const turned = (angle: number, mirror = 0): CardFrame => {
    const end = lookAt(REVEAL_END)
    const yaw = angle - (end.angle % 360)
    return { ...cardFrame(end, phone, { ...NO_HAND, yaw }), mirror }
  }
  const drawing = (...frames: CardFrame[]) => {
    const fake = cardGl()
    stubContext(fake.gl)
    const renderer = make()
    renderer?.resize(390, 844, 2)
    for (const sheet of SHEETS) renderer?.upload(sheet, canvas)
    for (const frame of frames) renderer?.draw(frame)
    return fake.calls
  }
  const SIDE = ['side, into the gaps', 'side, over']

  it('closes the card where the night would show through, then comes over the gold, then glows', () => {
    expect(drawing(turned(60)).draws).toEqual([
      'card',
      ...SIDE,
      'glow, as light',
    ])
  })

  it('tells the shader where the lights are, and how brightly they shine', () => {
    const frame = { ...turned(60), shine: 0.4 }
    const { side, facing, gap, flash } = frame.edge
    const told = drawing(frame)
    expect(told.side).toEqual([side, facing])
    expect(told.meet).toEqual([gap, 0.1, flash])
    expect(told.shine).toBe(0.4)
  })

  it('has no glow while the card shows a face', () => {
    expect(drawing(turned(353)).draws).toEqual(['card', ...SIDE])
    expect(drawing(turned(180)).draws).toEqual(['card', ...SIDE])
  })

  it('is on the floor too, under the card', () => {
    const { draws, culled } = drawing(turned(90, 1))
    expect(draws).toEqual([
      'floor: card, over',
      'floor: side, over',
      'floor: glow, as light',
      'card',
      ...SIDE,
      'glow, as light',
    ])
    // A mirrored card is wound the other way, and the side is drawn from the
    // back of its triangles. The glow has no back.
    expect(culled).toEqual([
      'FRONT',
      'BACK',
      'nothing',
      'BACK',
      'FRONT',
      'FRONT',
      'nothing',
    ])
  })

  it('leaves everything as the next picture needs it', () => {
    const once = drawing(turned(90, 1))
    const twice = drawing(turned(90, 1), turned(90, 1))
    expect(twice.draws).toEqual([...once.draws, ...once.draws])
    expect(twice.culled).toEqual([...once.culled, ...once.culled])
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
