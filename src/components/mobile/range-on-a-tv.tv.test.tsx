// ============================================================
// Native range sliders, with a television's remote
// ============================================================
//
// A native `<input type="range">` takes all four arrows as "more" and "less", so
// a remote that reached one could not leave it. The two arrows across the slider
// go to the next control there now, in the same open panel if it is in one.
// jsdom lays nothing out, so each control gets its box here.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MicSensitivitySlider } from '@/components/MicSensitivitySlider'
import { leaveRangeOnTv } from '@/components/mobile/tv-range-keys'
import { MixerTimeline } from '@/components/stem-mixer/rail/MixerTimeline'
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

/** Give an element a layout box in jsdom, which computes no layout of its own. */
function place(
  element: Element,
  left: number,
  top: number,
  width: number,
  height: number,
): void {
  const rect = {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(rect)
}

/** Whether the handler cancelled the key. */
const cancelled = (element: Element, key: string): boolean =>
  !fireEvent.keyDown(element, { key })

describe('leaveRangeOnTv', () => {
  it('moves focus to the nearest control below on Down and above on Up, leaving Left and Right alone', () => {
    render(() => (
      <div>
        <button type="button">Above far</button>
        <button type="button">Above near</button>
        <button type="button">Beside</button>
        <input ref={leaveRangeOnTv} type="range" aria-label="Level" />
        <button type="button">Below near</button>
        <button type="button">Below far</button>
      </div>
    ))

    const aboveFar = screen.getByRole('button', { name: 'Above far' })
    const aboveNear = screen.getByRole('button', { name: 'Above near' })
    const beside = screen.getByRole('button', { name: 'Beside' })
    const slider = screen.getByRole('slider', { name: 'Level' })
    const belowNear = screen.getByRole('button', { name: 'Below near' })
    const belowFar = screen.getByRole('button', { name: 'Below far' })

    place(aboveFar, 100, 10, 200, 32)
    place(aboveNear, 100, 60, 200, 32)
    place(beside, 10, 114, 80, 36)
    place(slider, 100, 120, 200, 24)
    place(belowNear, 100, 160, 200, 32)
    place(belowFar, 100, 220, 200, 32)

    slider.focus()
    expect(cancelled(slider, 'ArrowLeft')).toBe(false)
    expect(cancelled(slider, 'ArrowRight')).toBe(false)
    expect(slider).toHaveFocus()

    expect(cancelled(slider, 'ArrowDown')).toBe(true)
    expect(belowNear).toHaveFocus()

    slider.focus()
    expect(cancelled(slider, 'ArrowUp')).toBe(true)
    expect(aboveNear).toHaveFocus()
  })

  it('skips what a remote cannot use', () => {
    render(() => (
      <div>
        <input ref={leaveRangeOnTv} type="range" aria-label="Level" />
        <button type="button" disabled>
          Disabled
        </button>
        <details>
          <summary tabIndex={-1}>More</summary>
          <button type="button">In closed details</button>
        </details>
        <button type="button">Not laid out</button>
        <button type="button">Off the screen</button>
        <button type="button" style={{ visibility: 'hidden' }}>
          Invisible
        </button>
        <div aria-hidden="true">
          <button type="button">Aria hidden</button>
        </div>
        <button type="button" tabIndex={-1}>
          Untabbable
        </button>
        <button type="button" aria-disabled="true">
          Aria disabled
        </button>
        <button type="button">Reachable</button>
      </div>
    ))

    const slider = screen.getByRole('slider', { name: 'Level' })
    const reachable = screen.getByRole('button', { name: 'Reachable' })

    place(slider, 100, 20, 200, 24)
    document.querySelectorAll('button').forEach((button, index) => {
      place(button, 100, 60 + index * 36, 200, 32)
    })
    place(screen.getByText('Not laid out'), 0, 0, 0, 0)
    place(screen.getByText('Off the screen'), -240, 50, 200, 32)

    slider.focus()
    expect(cancelled(slider, 'ArrowDown')).toBe(true)
    expect(reachable).toHaveFocus()
  })

  it('goes on in its column, not to a nearer button beside it', () => {
    render(() => (
      <div>
        <input ref={leaveRangeOnTv} type="range" aria-label="Room noise" />
        <button type="button">Paste lyrics</button>
        <button type="button">Auto-calibrate</button>
      </div>
    ))

    const slider = screen.getByRole('slider', { name: 'Room noise' })
    const below = screen.getByRole('button', { name: 'Auto-calibrate' })
    // As they stand in the mixer at 1920x1080.
    place(slider, 14, 519, 271, 24)
    place(
      screen.getByRole('button', { name: 'Paste lyrics' }),
      308,
      560,
      335,
      44,
    )
    place(below, 14, 604, 271, 28)

    slider.focus()
    expect(cancelled(slider, 'ArrowDown')).toBe(true)
    expect(below).toHaveFocus()
  })

  it('stays inside the same open panel and cancels the key even when nothing lies in that direction', () => {
    render(() => (
      <div>
        <button type="button">Outside below</button>
        <div role="dialog" aria-label="Stage">
          <button type="button">Panel top</button>
          <input ref={leaveRangeOnTv} type="range" aria-label="Transparency" />
        </div>
      </div>
    ))

    const outsideBelow = screen.getByRole('button', { name: 'Outside below' })
    const panelTop = screen.getByRole('button', { name: 'Panel top' })
    const slider = screen.getByRole('slider', { name: 'Transparency' })

    place(panelTop, 400, 100, 200, 32)
    place(slider, 400, 150, 200, 24)
    place(outsideBelow, 400, 200, 200, 32)

    slider.focus()
    // Nothing below inside the dialog: focus stays put and the key is still cancelled.
    expect(cancelled(slider, 'ArrowDown')).toBe(true)
    expect(slider).toHaveFocus()

    // Up reaches the control above inside the same dialog.
    expect(cancelled(slider, 'ArrowUp')).toBe(true)
    expect(panelTop).toHaveFocus()
  })

  it('lets Up and Down move an upright fader, and Left and Right leave it', () => {
    render(() => (
      <div>
        <input type="range" aria-label="Vocals" />
        <input ref={leaveRangeOnTv} type="range" aria-label="Drums" />
        <input type="range" aria-label="Bass" />
        <button type="button">Solo Drums</button>
      </div>
    ))

    const vocals = screen.getByRole('slider', { name: 'Vocals' })
    const drums = screen.getByRole('slider', { name: 'Drums' })
    const bass = screen.getByRole('slider', { name: 'Bass' })
    place(vocals, 100, 100, 16, 130)
    place(drums, 200, 100, 16, 130)
    place(bass, 300, 100, 16, 130)
    place(screen.getByRole('button', { name: 'Solo Drums' }), 190, 60, 36, 32)

    drums.focus()
    expect(cancelled(drums, 'ArrowUp')).toBe(false)
    expect(cancelled(drums, 'ArrowDown')).toBe(false)
    expect(drums).toHaveFocus()

    expect(cancelled(drums, 'ArrowRight')).toBe(true)
    expect(bass).toHaveFocus()

    drums.focus()
    expect(cancelled(drums, 'ArrowLeft')).toBe(true)
    expect(vocals).toHaveFocus()
  })

  it('leaves all four arrows untouched when not on a TV', () => {
    device.tv = false
    render(() => (
      <div>
        <button type="button">Above</button>
        <input ref={leaveRangeOnTv} type="range" aria-label="Level" />
        <button type="button">Below</button>
      </div>
    ))

    const above = screen.getByRole('button', { name: 'Above' })
    const slider = screen.getByRole('slider', { name: 'Level' })
    const below = screen.getByRole('button', { name: 'Below' })

    place(above, 100, 20, 200, 32)
    place(slider, 100, 80, 200, 24)
    place(below, 100, 130, 200, 32)

    slider.focus()
    expect(cancelled(slider, 'ArrowUp')).toBe(false)
    expect(cancelled(slider, 'ArrowDown')).toBe(false)
    expect(cancelled(slider, 'ArrowLeft')).toBe(false)
    expect(cancelled(slider, 'ArrowRight')).toBe(false)
    expect(slider).toHaveFocus()
  })
})

describe('wired sliders on a TV', () => {
  it('lets a remote leave Room noise in MicSensitivitySlider without landing on its hidden ticks', () => {
    render(() => (
      <div>
        <button type="button">Strictness</button>
        <MicSensitivitySlider compact />
        <button type="button">Auto-calibrate</button>
      </div>
    ))

    const above = screen.getByRole('button', { name: 'Strictness' })
    const slider = screen.getByRole('slider', { name: 'Room noise' })
    const below = screen.getByRole('button', { name: 'Auto-calibrate' })

    place(above, 20, 10, 240, 32)
    place(slider, 20, 60, 240, 24)
    // Give the aria-hidden / tabindex=-1 tick buttons boxes right under the slider.
    document.querySelectorAll('[aria-hidden="true"] button').forEach((tick) => {
      place(tick, 20, 90, 60, 20)
    })
    place(below, 20, 130, 240, 36)

    slider.focus()
    expect(cancelled(slider, 'ArrowDown')).toBe(true)
    expect(below).toHaveFocus()

    slider.focus()
    expect(cancelled(slider, 'ArrowUp')).toBe(true)
    expect(above).toHaveFocus()
  })

  it('lets a remote leave MixerTimeline on Up and Down without seeking, while Left and Right still seek', () => {
    const onSeek = vi.fn()
    render(() => (
      <div>
        <button type="button">Above rail</button>
        <MixerTimeline
          elapsed={10}
          duration={30}
          formatTime={(s) => `0:${String(Math.floor(s)).padStart(2, '0')}`}
          onSeek={onSeek}
          loopStart={null}
          loopEnd={null}
          loopEnabled={false}
          minimumLoopGap={0.1}
          onMoveLoopPoint={() => {}}
        />
        <button type="button">Play</button>
      </div>
    ))

    const above = screen.getByRole('button', { name: 'Above rail' })
    const slider = screen.getByRole('slider', { name: 'Song position' })
    const play = screen.getByRole('button', { name: 'Play' })

    place(above, 100, 10, 300, 32)
    place(slider, 100, 60, 300, 24)
    place(play, 100, 110, 300, 40)

    slider.focus()
    expect(cancelled(slider, 'ArrowDown')).toBe(true)
    expect(play).toHaveFocus()
    expect(onSeek).not.toHaveBeenCalled()

    slider.focus()
    expect(cancelled(slider, 'ArrowUp')).toBe(true)
    expect(above).toHaveFocus()
    expect(onSeek).not.toHaveBeenCalled()

    slider.focus()
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    fireEvent.keyUp(slider, { key: 'ArrowRight' })
    expect(onSeek).toHaveBeenCalledWith(15)
  })

  it('keeps Up and Down seeking on MixerTimeline when not on a TV', () => {
    device.tv = false
    const onSeek = vi.fn()
    render(() => (
      <div>
        <button type="button">Above rail</button>
        <MixerTimeline
          elapsed={10}
          duration={30}
          formatTime={(s) => `0:${String(Math.floor(s)).padStart(2, '0')}`}
          onSeek={onSeek}
          loopStart={null}
          loopEnd={null}
          loopEnabled={false}
          minimumLoopGap={0.1}
          onMoveLoopPoint={() => {}}
        />
        <button type="button">Play</button>
      </div>
    ))

    const above = screen.getByRole('button', { name: 'Above rail' })
    const slider = screen.getByRole('slider', { name: 'Song position' })
    const play = screen.getByRole('button', { name: 'Play' })

    place(above, 100, 10, 300, 32)
    place(slider, 100, 60, 300, 24)
    place(play, 100, 110, 300, 40)

    slider.focus()
    fireEvent.keyDown(slider, { key: 'ArrowUp' })
    fireEvent.keyUp(slider, { key: 'ArrowUp' })
    expect(slider).toHaveFocus()
    expect(onSeek).toHaveBeenCalledWith(15)
  })
})
