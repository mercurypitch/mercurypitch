// ============================================================
// A slider, with a television's remote
// ============================================================
//
// On a TV the browser moves the focus with the four arrows, as long as the page
// leaves them alone. A slider cancelled all four, so a remote that reached
// Karaoke Night's seek bar or its music level could not go on to Play.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PillControl } from '@/components/mobile/PillControl'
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

describe('the music level', () => {
  const mountLevel = () => {
    const onLevel = vi.fn()
    render(() => (
      <PillControl
        level={0.5}
        off={false}
        onTap={() => {}}
        onLevel={onLevel}
        keyStep={0.25}
        ariaLabel="Music level"
      >
        <i />
      </PillControl>
    ))
    return { onLevel, pill: screen.getByRole('slider') }
  }

  it('changes with Up and Down and lets Left and Right leave', () => {
    const { onLevel, pill } = mountLevel()

    expect([keeps(pill, 'ArrowLeft'), keeps(pill, 'ArrowRight')]).toEqual([
      false,
      false,
    ])
    expect(onLevel).not.toHaveBeenCalled()

    expect([keeps(pill, 'ArrowUp'), keeps(pill, 'ArrowDown')]).toEqual([
      true,
      true,
    ])
    expect(onLevel.mock.calls).toEqual([[0.75], [0.25]])
  })

  it('still changes with all four where there is a keyboard', () => {
    device.tv = false
    const { onLevel, pill } = mountLevel()

    expect([keeps(pill, 'ArrowRight'), keeps(pill, 'ArrowLeft')]).toEqual([
      true,
      true,
    ])
    expect(onLevel.mock.calls).toEqual([[0.75], [0.25]])
  })
})
