// ============================================================
// Marble hall: which painter draws, from which pictures, and what it does
// when the graphics go
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFakeGl } from '@/lib/merc/fake-gl.test-fixtures'
import { LIVE_MERC_WAIT_MS } from '@/lib/merc/gpu-gate'
import { frameHall, HALL_DOORS, HALL_PICTURE } from './hall-view'
import type { HallScene, MarbleHall } from './marble-hall'
import { createMarbleHall } from './marble-hall'

const NIGHT = '/onboarding/museum/hall-night.webp'
const DAY = '/onboarding/museum/hall-day.webp'
const NIGHT_NEAR = '/onboarding/museum/hall-night-near.webp'
const PARTS = '/onboarding/museum/hall-parts.png'

/** What the hall asks of a card beyond what the shared one answers. */
const more = (): Record<string, unknown> => ({
  RENDERER: 0x1f01,
  createBuffer: () => ({}),
  bindBuffer: () => undefined,
  bufferData: () => undefined,
  getAttribLocation: () => 0,
  enableVertexAttribArray: () => undefined,
  vertexAttribPointer: () => undefined,
  disable: () => undefined,
  clear: () => undefined,
  texImage2D: vi.fn(),
  generateMipmap: () => undefined,
  pixelStorei: () => undefined,
  uniform1f: vi.fn(),
  getParameter: () => renderer,
})

type Card = ReturnType<typeof createFakeGl> & { extra: ReturnType<typeof more> }

/** The name the card gives itself. */
let renderer = 'Adreno (TM) 740'
/** The graphics cards handed out, and whether there are any. */
let cards: Card[] = []
let hasCard = true
let parallel = false
/** The plain canvas, when it is asked. */
let plain: {
  drawImage: ReturnType<typeof vi.fn>
  setTransform: ReturnType<typeof vi.fn>
  clearRect: ReturnType<typeof vi.fn>
  globalAlpha: number
}
/** What was asked of the network, and what fails. */
let asked: string[] = []
let fails = new Set<string>()

const host = (): HTMLElement => document.querySelector('#host')!
const canvases = (): HTMLCanvasElement[] => [
  ...host().querySelectorAll('canvas'),
]

const scene = (day = 0): HallScene => {
  const frame = frameHall(390, 349)
  return {
    camera: {
      x: HALL_DOORS[4].centerX,
      y: HALL_DOORS[4].centerY,
      scale: 0.6,
      middle: frame.middle,
    },
    place: 4,
    day,
    open: HALL_DOORS.map((_, door) => (door === 4 ? 1 : 0)),
    gone: HALL_DOORS.map(() => 0),
    zoom: 0,
  }
}

const onReady = vi.fn()
const onLost = vi.fn()
let hall: MarbleHall | undefined
const made = (sharpest = 1): MarbleHall => {
  hall = createMarbleHall({
    host: host(),
    onReady,
    onLost,
    sharpest: () => sharpest,
  })
  hall.size(390, 349, 189)
  return hall
}
/** Long enough for pictures that are there at once. */
const load = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(50)
}

beforeEach(() => {
  vi.useFakeTimers()
  document.body.innerHTML = '<div id="host"></div>'
  renderer = 'Adreno (TM) 740'
  cards = []
  hasCard = true
  parallel = false
  plain = {
    drawImage: vi.fn(),
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    globalAlpha: 1,
  }
  asked = []
  fails = new Set()
  onReady.mockClear()
  onLost.mockClear()
  vi.stubGlobal('devicePixelRatio', 3)
  vi.stubGlobal('fetch', (from: string) => {
    asked.push(from)
    return Promise.resolve({
      ok: !fails.has(from),
      status: fails.has(from) ? 503 : 200,
      blob: () => Promise.resolve({ from }),
    })
  })
  vi.stubGlobal('createImageBitmap', (file: { from: string }) =>
    Promise.resolve({ from: file.from, close: vi.fn() }),
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((
    kind: string,
  ) => {
    if (kind === '2d') return plain
    if (!hasCard) return null
    const fake = createFakeGl()
    fake.state.parallel = parallel
    fake.state.done = !parallel
    const extra = more()
    cards.push({ ...fake, extra })
    return Object.assign(fake.gl, extra)
  }) as unknown as HTMLCanvasElement['getContext'])
})

afterEach(() => {
  hall?.free()
  hall = undefined
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('with a graphics card', () => {
  it('draws once the painting and its parts are there, and not before', async () => {
    const marble = made()
    marble.want('night')
    marble.draw(scene())
    expect(marble.has('night')).toBe(false)
    expect(cards[0].state.draws).toBe(0)
    await load()
    expect(asked).toEqual([NIGHT, PARTS])
    expect(onReady).toHaveBeenCalled()
    expect(marble.has('night')).toBe(true)
    expect(marble.has('day')).toBe(false)
    marble.draw(scene())
    expect(cards[0].state.draws).toBe(1)
  })

  it('lets go of a picture once the card has taken it', async () => {
    const close = vi.fn()
    vi.stubGlobal('createImageBitmap', () => Promise.resolve({ close }))
    made().want('night')
    await load()
    expect(asked).toEqual([NIGHT, PARTS])
    expect(close).toHaveBeenCalledTimes(2)
  })

  it('has as many pixels as the card takes on this screen, and no more', () => {
    const marble = made(3)
    const size = (): number[] => [canvases()[0].width, canvases()[0].height]
    expect(size()).toEqual([1170, 1047])
    marble.size(320, 312, 170)
    expect(size()).toEqual([960, 936])
    hall?.free()
    made(2)
    expect(size()).toEqual([780, 698])
  })

  it('takes the doors from near only where they are drawn that large', async () => {
    made(1).want('night')
    await load()
    expect(asked).not.toContain(NIGHT_NEAR)
    hall?.free()
    asked = []
    made(3).want('night')
    await load()
    expect(asked).toEqual([NIGHT, PARTS, NIGHT_NEAR])
  })

  it('draws the sky it has while the other one is on its way', async () => {
    const marble = made()
    marble.want('night')
    await load()
    marble.draw(scene(1))
    const day = (): unknown => {
      const calls = vi.mocked(cards[0].extra.uniform1f as () => void).mock
        .calls as unknown as [{ name: string }, number][]
      return calls.filter(([uniform]) => uniform.name === 'uDay').at(-1)?.[1]
    }
    expect(day()).toBe(0)
    marble.want('day')
    await load()
    expect(asked).toContain(DAY)
    marble.draw(scene(1))
    expect(day()).toBe(1)
  })

  it('waits beside the page for a shader that takes its time', async () => {
    parallel = true
    const marble = made()
    marble.want('night')
    await load()
    expect(marble.has('night')).toBe(false)
    expect(cards[0].count('link')).toBe(0)
    cards[0].state.done = true
    await vi.advanceTimersByTimeAsync(50)
    expect(marble.has('night')).toBe(true)
    expect(cards).toHaveLength(1)
  })

  it('goes on without the light when the shader never comes', async () => {
    parallel = true
    const marble = made()
    marble.want('night')
    await vi.advanceTimersByTimeAsync(LIVE_MERC_WAIT_MS + 100)
    expect(cards[0].loseContext).toHaveBeenCalled()
    expect(marble.has('night')).toBe(true)
    marble.draw(scene())
    expect(plain.drawImage).toHaveBeenCalledTimes(1)
    expect(canvases()).toHaveLength(1)
  })

  it('asks again for a picture that did not come', async () => {
    fails.add(NIGHT)
    const marble = made()
    marble.want('night')
    await load()
    expect(marble.has('night')).toBe(false)
    expect(onReady).not.toHaveBeenCalled()
    fails.clear()
    await vi.advanceTimersByTimeAsync(2_100)
    expect(asked.filter((from) => from === PARTS)).toHaveLength(1)
    expect(marble.has('night')).toBe(true)
    expect(onReady).toHaveBeenCalled()
  })

  it('leaves a network alone that has no picture to give', async () => {
    fails.add(NIGHT)
    fails.add(PARTS)
    const marble = made()
    marble.want('night')
    await vi.advanceTimersByTimeAsync(60_000)
    const times = asked.length
    expect(times).toBeLessThanOrEqual(12)
    await vi.advanceTimersByTimeAsync(600_000)
    expect(asked).toHaveLength(times)
    expect(marble.has('night')).toBe(false)

    // Until the browser says that there is one again.
    fails.clear()
    window.dispatchEvent(new Event('online'))
    await load()
    expect(marble.has('night')).toBe(true)
    marble.free()
    window.dispatchEvent(new Event('online'))
    await load()
    expect(asked).toHaveLength(times + 2)
  })
})

describe('without one', () => {
  const drawsPlainly = async (): Promise<void> => {
    const marble = made()
    marble.want('night')
    await load()
    expect(asked).toEqual([NIGHT])
    expect(marble.has('night')).toBe(true)
    marble.draw(scene())
    const { width, height } = HALL_PICTURE
    const [picture, ...place] = plain.drawImage.mock.calls[0]
    expect(picture).toMatchObject({ from: NIGHT })
    expect(place).toEqual([0, 0, width, height])

    // The middle of the door is in the middle of the card.
    const [across, , , down, right, below] =
      plain.setTransform.mock.calls.at(-1) ?? []
    const { camera } = scene()
    const at = {
      x: (camera.x - HALL_PICTURE.x) * across + right,
      y: (camera.y - HALL_PICTURE.y) * down + below,
    }
    expect([across, down]).toEqual([camera.scale, camera.scale])
    expect(at.x).toBeCloseTo(195, 5)
    expect(at.y).toBeCloseTo(camera.middle, 5)
  }

  it('draws the same painting on a plain canvas', async () => {
    hasCard = false
    await drawsPlainly()
    expect(cards).toEqual([])
  })

  it('takes a card that is only pretended for none, and gives it back', async () => {
    renderer = 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader)'
    await drawsPlainly()
    expect(cards[0].loseContext).toHaveBeenCalled()
  })

  it('has no canvas and no error where the page has neither', async () => {
    hasCard = false
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null)
    const marble = made()
    marble.want('night')
    await load()
    marble.draw(scene())
    expect(marble.has('night')).toBe(false)
    expect(onReady).not.toHaveBeenCalled()
  })
})

describe('graphics that go', () => {
  const lose = (): void =>
    void canvases()[0].dispatchEvent(new Event('webglcontextlost'))

  it('come back on a canvas of their own, with the pictures', async () => {
    const marble = made()
    marble.want('night')
    await load()
    const [first] = canvases()
    expect(onLost).not.toHaveBeenCalled()
    lose()
    expect(onLost).toHaveBeenCalledTimes(1)
    onReady.mockClear()
    expect(marble.has('night')).toBe(false)
    expect(canvases()).toHaveLength(1)
    expect(canvases()[0]).not.toBe(first)
    await load()
    expect(cards).toHaveLength(2)
    expect(marble.has('night')).toBe(true)
    expect(onReady).toHaveBeenCalled()
  })

  it('take no picture that was on its way to the canvas before', async () => {
    let coming: (() => void)[] = []
    vi.stubGlobal(
      'createImageBitmap',
      () =>
        new Promise((come) => {
          coming.push(() => come({ close: vi.fn() }))
        }),
    )
    const marble = made()
    marble.want('night')
    await load()
    const before = coming
    coming = []
    lose()
    before.forEach((come) => come())
    await load()
    expect(marble.has('night')).toBe(false)
    coming.forEach((come) => come())
    await load()
    expect(marble.has('night')).toBe(true)
  })

  it('stay gone after the third time, and the hall does not', async () => {
    const marble = made()
    marble.want('night')
    for (let times = 0; times < 3; times++) {
      await load()
      lose()
    }
    await load()
    expect(cards).toHaveLength(3)
    marble.draw(scene())
    expect(plain.drawImage).toHaveBeenCalled()
  })

  it('leave nothing behind once the card is gone', async () => {
    const marble = made()
    marble.want('night')
    marble.free()
    await load()
    expect(canvases()).toHaveLength(0)
    expect(onReady).not.toHaveBeenCalled()
    expect(cards[0].loseContext).toHaveBeenCalled()
  })
})
