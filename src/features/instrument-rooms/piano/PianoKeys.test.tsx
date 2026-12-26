// The key under a finger, a slide, a chord, and a screen reader's tap.
import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPianoInputState } from '@/features/piano/input/piano-input-state'
import { createTouchPianoInputPort } from '@/features/piano/input/touch-piano-input-port'
import { keyAt, PianoKeys } from './PianoKeys'

const OCTAVE = { startMidi: 60, endMidi: 72 }

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('the key at a point', () => {
  it('is the white one low down, whatever is over it', () => {
    expect(keyAt(0.01, 0.9, OCTAVE)).toBe(60)
    expect(keyAt(0.125, 0.9, OCTAVE)).toBe(62)
    expect(keyAt(0.999, 0.9, OCTAVE)).toBe(72)
  })
  it('is the black one between two whites, high up', () => {
    // C sharp straddles the line between C and D.
    expect(keyAt(0.125, 0.3, OCTAVE)).toBe(61)
    // None stands between E and F.
    expect(keyAt(0.37, 0.3, OCTAVE)).toBe(64)
    expect(keyAt(0.38, 0.3, OCTAVE)).toBe(65)
  })
  it('is none beside the keyboard', () => {
    expect(keyAt(-0.1, 0.5, OCTAVE)).toBeNull()
    expect(keyAt(1.1, 0.5, OCTAVE)).toBeNull()
  })
})

function draw(onPress: () => void = () => {}, names = false) {
  const input = createPianoInputState()
  const port = createTouchPianoInputPort({ input, sourceId: 'test' })
  const touch: typeof port = {
    ...port,
    press: (...asked) => {
      onPress()
      return port.press(...asked)
    },
  }
  render(() => (
    <PianoKeys
      keys={OCTAVE}
      down={new Set()}
      asked={new Set([64])}
      names={names}
      touch={touch}
    />
  ))
  const board = screen.getByTestId('piano-keys')
  board.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 400, height: 100 }) as DOMRect
  board.setPointerCapture = () => {}
  const down = (): number[] =>
    input.snapshot().pressedNotes.map(({ midi }) => midi)
  /** `later` is how many ms after what came before it, 100 for a finger. */
  const finger = (
    type: string,
    pointerId: number,
    clientX: number,
    later = 100,
  ): void => {
    const event = new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      button: 0,
      clientX,
      clientY: 90,
    })
    Object.defineProperty(event, 'pointerId', { value: pointerId })
    Object.defineProperty(event, 'pointerType', { value: 'touch' })
    Object.defineProperty(event, 'timeStamp', {
      value: performance.now() + later,
    })
    fireEvent(board, event)
    if (type === 'pointerdown')
      fireEvent(board, new Event('touchstart', { cancelable: true }))
  }
  return { down, finger }
}

describe('the names on the keys', () => {
  it('are marked as names of notes, for the line that says what they mean', () => {
    draw(undefined, true)
    const named = [...document.querySelectorAll('[data-note-name]')]
      .map((key) => key.textContent)
      .filter(Boolean)
    expect(named).toEqual(['C4', 'D', 'E', 'F', 'G', 'A', 'B', 'C5'])
  })
})

describe('fingers', () => {
  it('hold a chord, slide, and let go one by one', () => {
    const { down, finger } = draw()
    finger('pointerdown', 1, 10)
    finger('pointerdown', 2, 110)
    expect(down().sort()).toEqual([60, 64])
    finger('pointermove', 1, 60)
    expect(down().sort()).toEqual([62, 64])
    finger('pointerup', 1, 60)
    expect(down()).toEqual([64])
    finger('pointercancel', 2, 110)
    expect(down()).toEqual([])
  })

  it('are not taken by iOS to select text while they hold a key', () => {
    const { down, finger } = draw()
    finger('pointerdown', 1, 10)
    const touch = new Event('touchstart', { bubbles: true, cancelable: true })
    screen.getByRole('button', { name: 'C4' }).dispatchEvent(touch)

    expect(touch.defaultPrevented).toBe(true)
    expect(down()).toEqual([60])
  })

  it('let go of what they hold when the keys leave the screen', () => {
    const { down, finger } = draw()
    finger('pointerdown', 1, 10)
    expect(down()).toEqual([60])
    cleanup()
    expect(down()).toEqual([])
  })

  it("play a key a screen reader's double tap names, for a moment", () => {
    vi.useFakeTimers()
    const { down } = draw()
    fireEvent.click(screen.getByRole('button', { name: 'E4' }), { detail: 0 })
    expect(down()).toEqual([64])
    vi.advanceTimersByTime(400)
    expect(down()).toEqual([])
  })

  it("play it as long where a screen reader's tap is a pointer at once gone", () => {
    vi.useFakeTimers()
    // The first press opens the sound, which takes its time.
    const { down, finger } = draw(() => vi.advanceTimersByTime(40))
    const key = screen.getByRole('button', { name: 'C4' })
    finger('pointerdown', 1, 25, 0)
    finger('pointerup', 1, 25, 0)
    // The browsers that let a click follow play it no second time.
    fireEvent.click(key, { detail: 0 })
    vi.advanceTimersByTime(250)
    expect(down()).toEqual([60])

    // The same pointer on another key ends it.
    finger('pointerdown', 1, 110)
    expect(down()).toEqual([64])
    vi.advanceTimersByTime(400)
    expect(down()).toEqual([64])
    finger('pointerup', 1, 110)
    expect(down()).toEqual([])
  })
})
