// ============================================================
// The zen stage's sheets, with a television's remote
// ============================================================
//
// On a TV the browser moves the focus with the four arrows, as long as the page
// leaves them alone. The speeds in More cancelled all four, and a sheet had
// nothing on it to close it with: its grabber is for a finger, Escape for a
// keyboard. The tests beside these keep the row's arrows everywhere else.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { KaraokeMoreBinding } from '@/components/mobile/KaraokeMoreSheet'
import { KaraokeMoreSheet } from '@/components/mobile/KaraokeMoreSheet'
import type * as DeviceTier from '@/lib/device-tier'

const device = vi.hoisted(() => ({ tv: true }))

vi.mock('@/lib/device-tier', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceTier>()),
  isTvDevice: () => device.tv,
}))

afterEach(() => {
  cleanup()
  device.tv = true
})

/** Whether the page kept the key for itself: then the focus does not move. */
const keeps = (element: Element, key: string): boolean =>
  !fireEvent.keyDown(element, { key })

function mountMore() {
  const onSpeed = vi.fn()
  const close = vi.fn()
  const binding = {
    speed: () => 1,
    onSpeed,
    loopStart: () => null,
    loopEnd: () => null,
    loopOn: () => false,
    onSetPoint: () => null,
    onToggleLoop: () => {},
    onClearLoop: () => {},
  } as unknown as KaraokeMoreBinding
  render(() => (
    <KaraokeMoreSheet
      isOpen
      close={close}
      lyrics={{
        sizes: [],
        notes: {
          has: () => false,
          canFind: () => false,
          finding: () => false,
          on: () => false,
          toggle: () => {},
        },
      }}
      binding={binding}
    />
  ))
  return { onSpeed, close }
}

describe('the More sheet', () => {
  it('changes the speed with Left and Right and lets Up and Down leave', () => {
    const { onSpeed } = mountMore()
    const one = screen.getByRole('radio', { name: '1x' })

    expect([keeps(one, 'ArrowUp'), keeps(one, 'ArrowDown')]).toEqual([
      false,
      false,
    ])
    expect(onSpeed).not.toHaveBeenCalled()

    expect(keeps(one, 'ArrowRight')).toBe(true)
    expect(onSpeed.mock.calls).toEqual([[1.2]])
  })

  it('has a Close a remote can press, on a television alone', () => {
    const { close } = mountMore()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(close).toHaveBeenCalledOnce()

    cleanup()
    device.tv = false
    mountMore()
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
  })
})
