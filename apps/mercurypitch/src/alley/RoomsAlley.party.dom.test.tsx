// ============================================================
// Home's way in to a party on a TV
// ============================================================

import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { RoomsAlley } from './RoomsAlley'

vi.mock('@irchiinnuss/mobile-runtime/platform', () => ({
  hapticTap: vi.fn(async () => undefined),
}))

let view: RenderedShell | null = null
const button = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-testid="alley-party"]')

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(
    () => undefined,
  )
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  )
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })),
  )
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('a party on a TV, from the Rooms tab', () => {
  it('has a button, until a running one shows its own way back', () => {
    const [isOn, setOn] = createSignal(false)
    const open = vi.fn()
    const party = {
      label: 'Party on a TV',
      short: 'Party',
      hint: '',
      isOn,
      isOpen: () => false,
      open,
    }
    view = renderShell(() => <RoomsAlley party={party} />)
    expect(button()?.getAttribute('aria-label')).toBe('Party on a TV')
    button()?.click()
    expect(open).toHaveBeenCalledTimes(1)
    setOn(true)
    expect(button()).toBeNull()
  })

  it('has none on a build without the party', () => {
    view = renderShell(() => <RoomsAlley />)
    expect(button()).toBeNull()
  })
})
