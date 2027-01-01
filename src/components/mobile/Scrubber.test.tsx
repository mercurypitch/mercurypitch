// ============================================================
// Scrubber: the loop's A and B, drawn on the phone's seek bar
// ============================================================
//
// The phone stage's More sheet sets A and B; the bar the singer watches has
// to show where they are, as the desktop timeline does. Drawn only: the
// marks take no taps, so a seek near A is still a seek.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Scrubber } from '@/components/mobile/Scrubber'

afterEach(cleanup)

interface Loop {
  start: number | null
  end: number | null
  on: boolean
}

function mountWith(initial: Loop | undefined, duration = 40) {
  const [loop, setLoop] = createSignal<Loop | undefined>(initial)
  render(() => (
    <Scrubber value={0} duration={duration} onSeek={() => {}} loop={loop()} />
  ))
  return { setLoop }
}

/** Where each mark sits along the bar, as its CSS says. */
const drawn = () =>
  ['scrubber-loop-a', 'scrubber-loop-b', 'scrubber-loop-span'].map((id) => {
    const element = screen.queryByTestId(id)
    if (element === null) return null
    return {
      left: element.style.left,
      width: element.style.width || undefined,
    }
  })

describe('the loop on the seek bar', () => {
  it('draws A, B and the span between them where they are in the song', () => {
    mountWith({ start: 10, end: 20, on: true })

    expect(drawn()).toEqual([
      { left: '25%', width: undefined },
      { left: '50%', width: undefined },
      { left: '25%', width: '25%' },
    ])
  })

  it('draws A alone until B is set, and follows a new B', () => {
    const { setLoop } = mountWith({ start: 8, end: null, on: false })
    const aAlone = drawn()

    setLoop({ start: 8, end: 30, on: true })

    expect([aAlone, drawn()]).toEqual([
      [{ left: '20%', width: undefined }, null, null],
      [
        { left: '20%', width: undefined },
        { left: '75%', width: undefined },
        { left: '20%', width: '55%' },
      ],
    ])
  })

  it('draws nothing with no loop set, and nothing before the song has a length', () => {
    mountWith({ start: null, end: null, on: false })
    const unset = drawn()
    cleanup()
    mountWith({ start: 10, end: 20, on: true }, 0)

    expect([unset, drawn()]).toEqual([
      [null, null, null],
      [null, null, null],
    ])
  })

  it('tells a loop that is off from one that is on', () => {
    const { setLoop } = mountWith({ start: 10, end: 20, on: false })
    const state = () =>
      screen.getByTestId('scrubber-loop-span').getAttribute('data-on')
    const off = state()

    setLoop({ start: 10, end: 20, on: true })

    expect([off, state()]).toEqual(['false', 'true'])
  })
})

describe('the mark on the seek bar', () => {
  it('stands where it is in the song, and is not there without one', () => {
    const [mark, setMark] = createSignal<number | null>(30)
    render(() => (
      <Scrubber value={0} duration={40} onSeek={() => {}} mark={mark()} />
    ))
    expect(screen.getByTestId('scrubber-mark').style.left).toBe('75%')

    setMark(null)
    expect(screen.queryByTestId('scrubber-mark')).toBeNull()
  })

  it('waits for the song to have a length', () => {
    render(() => (
      <Scrubber value={0} duration={0} onSeek={() => {}} mark={30} />
    ))
    expect(screen.queryByTestId('scrubber-mark')).toBeNull()
  })
})

describe('the line on a stage whose controls hide', () => {
  it('seeks to where the finger came down, though the line is shorter once the controls are back', () => {
    const [length, setLength] = createSignal(520)
    const onSeek = vi.fn()
    render(() => (
      <Scrubber value={0} duration={60} onSeek={onSeek} stay hidden />
    ))
    const line = screen.getByRole('slider')
    line.getBoundingClientRect = () =>
      ({ left: 800 - length(), width: length() }) as DOMRect
    line.setPointerCapture = () => undefined
    const touch = (type: string, clientX: number): void => {
      const event = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX,
      })
      Object.defineProperties(event, {
        pointerId: { value: 1 },
        pointerType: { value: 'touch' },
        isPrimary: { value: true },
      })
      line.dispatchEvent(event)
    }
    // The stage hears the touch first, and its controls take their room back.
    document.body.addEventListener('pointerdown', () => setLength(288), {
      capture: true,
      once: true,
    })

    touch('pointerdown', 540)
    const second = new MouseEvent('pointerdown', { bubbles: true })
    Object.defineProperty(second, 'isPrimary', { value: false })
    document.body.dispatchEvent(second)
    touch('pointermove', 543)
    touch('pointerup', 543)

    expect(onSeek).toHaveBeenCalledTimes(1)
    expect(onSeek.mock.calls[0]![0]).toBeCloseTo(30.6, 1)
  })
})
