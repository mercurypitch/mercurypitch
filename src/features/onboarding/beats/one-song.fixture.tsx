// ============================================================
// One song with its sound and its microphone stood in for
// ============================================================
//
// A test file mocks the two modules itself (vi.mock has to stand there), with
// the stand-ins of one-song-stand-ins.fixture.ts.

import { cleanup, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { BeatOneSong } from './BeatOneSong'
import { heard, mic, PRICES, shop } from './one-song-stand-ins.fixture'

class FakeObserver {
  observe = () => undefined
  disconnect = () => undefined
}

export const onLeave = vi.fn()
export const onOpenPage = vi.fn()
export const onSplitBand = vi.fn()
export const onBuyPack = vi.fn()

export function begin(): void {
  vi.useFakeTimers()
  Object.assign(heard, {
    levels: {},
    shots: [],
    left: 0,
    muted: false,
    starts: 0,
    says: 'awake',
  })
  Object.assign(mic, {
    opens: true,
    isOpen: false,
    asked: 0,
    allowed: false,
    hears: { singing: false, level: 0 },
    says: 'refused',
    beds: [],
    midi: null,
    asks: false,
  })
  Object.assign(shop, { prices: PRICES, isDown: false, asked: 0 })
  onLeave.mockReset()
  onOpenPage.mockReset()
  onSplitBand.mockReset()
  onBuyPack.mockReset()
  vi.stubGlobal('ResizeObserver', FakeObserver)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  Element.prototype.setPointerCapture = () => undefined
}

export function clearAway(): void {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
}

export const settle = async (ms = 0): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

export async function open(
  heardBefore = false,
  startRoom?: string,
): Promise<HTMLElement> {
  const { container } = render(() => (
    <BeatOneSong
      heardBefore={heardBefore}
      startRoom={startRoom}
      onLeave={onLeave}
      onOpenPage={onOpenPage}
      onSplitBand={onSplitBand}
      onBuyPack={onBuyPack}
    />
  ))
  await settle()
  return container
}
