// The canvas drops a colour it cannot read and keeps the one before it.
import { describe, expect, it, vi } from 'vitest'
import { buildTabScene } from '../build-tab-scene'
import { DEFAULT_DISPLAY, VELVET_DISPLAY } from '../TabRenderer'
import { Canvas2dTabRenderer } from './Canvas2dTabRenderer'
import { lighten, luminance, withAlpha } from './color'

/** Every colour the renderer asks for in one frame. */
function coloursOf(
  display: typeof VELVET_DISPLAY,
  presentation: 'string-highway' | 'fret-axis',
): string[] {
  const colours: string[] = []
  const context = new Proxy({} as Record<PropertyKey, unknown>, {
    get: (kept, name) =>
      name in kept
        ? kept[name]
        : vi.fn(() => ({ addColorStop: vi.fn(), width: 6 })),
    set(kept, name, value) {
      const paints = ['fillStyle', 'strokeStyle', 'shadowColor']
      if (paints.includes(String(name)) && typeof value === 'string')
        colours.push(value)
      return Reflect.set(kept, name, value)
    },
  })
  const renderer = new Canvas2dTabRenderer()
  renderer.mount({
    clientHeight: 600,
    clientWidth: 960,
    getContext: () => context,
    height: 0,
    width: 0,
  } as unknown as HTMLCanvasElement)
  renderer.resize(960, 600, 1)
  renderer.render(
    buildTabScene({
      notes: [
        {
          id: 'rings',
          midi: 64,
          noteName: 'E4',
          stringIndex: 0,
          fret: 5,
          startBeat: 1,
          duration: 4,
          targetFreq: 329.63,
          notation: { techniques: [{ kind: 'let-ring' }] },
        },
      ],
      playheadBeat: 0.5,
      visibleBeatWindow: 8,
      recordingHistory: false,
      showNoteLabels: false,
      showFretboard: true,
      display,
      presentation,
    }),
  )
  return colours
}

describe('a colour moved toward white', () => {
  it('is one the other helpers can read', () => {
    expect(lighten('#204060', 0)).toBe('#204060')
    expect(lighten('#204060', 0.5)).toBe('#90a0b0')
    expect(lighten('#204060', 1)).toBe('#ffffff')
    expect(withAlpha(lighten('#204060', 0.5), 0.4)).toBe(
      'rgba(144, 160, 176, 0.4)',
    )
    expect(luminance(lighten('#000000', 0.5))).toBeCloseTo(128)
  })

  it('keeps two digits for a dark channel', () => {
    expect(lighten('#000000', 0.02)).toBe('#050505')
  })
})

describe('the highway', () => {
  it.each([
    ['string-highway', 'velvet', VELVET_DISPLAY],
    ['string-highway', 'classic', DEFAULT_DISPLAY],
    ['fret-axis', 'velvet', VELVET_DISPLAY],
    ['fret-axis', 'classic', DEFAULT_DISPLAY],
  ] as const)(
    'asks only for colours a canvas reads: %s, %s',
    (way, _, look) => {
      const colours = coloursOf(look, way)
      expect(colours.length).toBeGreaterThan(10)
      expect(colours.filter((colour) => colour.includes('NaN'))).toEqual([])
    },
  )
})
