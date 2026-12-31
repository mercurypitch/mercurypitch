import { cleanup, render } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ResolvedAtmosphere } from './museum-data'
import { MuseumSkyCanvas } from './MuseumSkyCanvas'

function mockCanvas2d(): { fillRect: ReturnType<typeof vi.fn> } {
  const fillRect = vi.fn()
  const grad = { addColorStop: vi.fn() }
  const ctx = {
    setTransform: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    createLinearGradient: vi.fn(() => grad),
    createRadialGradient: vi.fn(() => grad),
    fillRect,
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    drawImage: vi.fn(),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
  } as unknown as CanvasRenderingContext2D

  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => ctx as never,
  )
  return { fillRect }
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('MuseumSkyCanvas reduced-motion and pause lifecycle', () => {
  it('repaints the static sky when atmosphere changes under prefers-reduced-motion', () => {
    const { fillRect } = mockCanvas2d()
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    const raf = vi.fn(() => 1)
    vi.stubGlobal('requestAnimationFrame', raf)

    const [atmo, setAtmo] = createSignal<ResolvedAtmosphere>('night')
    render(() => (
      <MuseumSkyCanvas atmosphere={atmo} parallax={() => ({ x: 0, y: 0 })} />
    ))

    const initialDraws = fillRect.mock.calls.length
    expect(initialDraws).toBeGreaterThan(0)
    expect(raf).not.toHaveBeenCalled()

    // Switching from night to day under reduced motion must repaint cleanly.
    setAtmo('day')
    expect(fillRect.mock.calls.length).toBeGreaterThan(initialDraws)
  })

  it('cancels the rAF loop while paused and restarts it once unpaused', () => {
    mockCanvas2d()
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    let nextId = 1
    const raf = vi.fn(() => nextId++)
    const cancel = vi.fn()
    vi.stubGlobal('requestAnimationFrame', raf)
    vi.stubGlobal('cancelAnimationFrame', cancel)

    const [paused, setPaused] = createSignal(false)
    render(() => (
      <MuseumSkyCanvas
        atmosphere={() => 'night'}
        parallax={() => ({ x: 0, y: 0 })}
        paused={paused}
      />
    ))

    expect(raf).toHaveBeenCalledTimes(1)
    setPaused(true)
    expect(cancel).toHaveBeenCalledWith(1)

    setPaused(false)
    expect(raf).toHaveBeenCalledTimes(2)
  })
})
