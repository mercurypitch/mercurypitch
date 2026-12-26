// ============================================================
// A slider, with a television's remote
// ============================================================
//
// On a TV the browser moves the focus with the four arrows, as long as the page
// leaves them alone. A slider cancelled all four, so a remote that reached
// Karaoke Night's seek bar could not go on to Play.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Scrubber } from '@/components/mobile/Scrubber'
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

describe('the seek bar', () => {
  it('seeks with Left and Right and lets Up and Down leave', () => {
    const onSeek = vi.fn()
    render(() => <Scrubber value={10} duration={40} onSeek={onSeek} />)
    const bar = screen.getByRole('slider', { name: 'Playback position' })

    expect([keeps(bar, 'ArrowUp'), keeps(bar, 'ArrowDown')]).toEqual([
      false,
      false,
    ])
    expect(onSeek).not.toHaveBeenCalled()

    expect([keeps(bar, 'ArrowRight'), keeps(bar, 'ArrowLeft')]).toEqual([
      true,
      true,
    ])
    expect(onSeek.mock.calls).toEqual([[11], [9]])
  })

  it('still seeks with all four where there is a keyboard', () => {
    device.tv = false
    const onSeek = vi.fn()
    render(() => <Scrubber value={10} duration={40} onSeek={onSeek} />)
    const bar = screen.getByRole('slider', { name: 'Playback position' })

    expect([keeps(bar, 'ArrowUp'), keeps(bar, 'ArrowDown')]).toEqual([
      true,
      true,
    ])
    expect(onSeek.mock.calls).toEqual([[11], [9]])
  })
})
