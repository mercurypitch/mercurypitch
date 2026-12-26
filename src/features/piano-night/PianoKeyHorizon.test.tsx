// The 88 keys under a finger that stays down, and under a screen reader's tap.
import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ownsHeldFinger } from '@/tests/helpers/held-finger'
import { PianoKeyHorizon } from './PianoKeyHorizon'

afterEach(cleanup)

function draw() {
  const heard = { press: vi.fn(), release: vi.fn(), activate: vi.fn() }
  const none = new Set<number>()
  render(() => (
    <PianoKeyHorizon
      keyWindow={{
        compact: () => false,
        rangeIndex: () => 0,
        window: () => ({ startMidi: 21, endMidi: 108 }),
        canStep: () => false,
        step: () => {},
      }}
      inputMidis={() => none}
      projectMidis={() => none}
      hideProjectKeys={() => false}
      onPointerDown={heard.press}
      onPointerMove={() => {}}
      onPointerRelease={heard.release}
      onKeyboardActivate={heard.activate}
    />
  ))
  const key = screen.getByRole('button', { name: 'Play C4' })
  /** `later` is how many ms after what came before it. */
  const pointer = (type: string, later = 0, pointerType = 'touch'): void => {
    const event = new MouseEvent(type, { bubbles: true, button: 0 })
    Object.defineProperty(event, 'pointerId', { value: 1 })
    Object.defineProperty(event, 'pointerType', { value: pointerType })
    Object.defineProperty(event, 'timeStamp', {
      value: performance.now() + later,
    })
    fireEvent(key, event)
    if (type === 'pointerdown' && pointerType === 'touch')
      fireEvent(key, new Event('touchstart', { bubbles: true }))
  }
  return { ...heard, key, pointer }
}

describe("Piano Night's keys", () => {
  it('are not taken by iOS to select text from while a finger holds one', () => {
    const { key, press } = draw()
    expect(ownsHeldFinger(key)).toBe(true)
    expect(press).toHaveBeenCalledWith(expect.anything(), 60)
  })

  it('sound under a finger for as long as it is down, and no longer', () => {
    const { pointer, release, activate } = draw()
    pointer('pointerdown')
    pointer('pointerup', 60)
    expect(release).toHaveBeenCalledOnce()
    expect(activate).not.toHaveBeenCalled()
  })

  it("play the key of a screen reader's tap, which lifts at once", () => {
    const { pointer, activate } = draw()
    pointer('pointerdown')
    pointer('pointerup')
    expect(activate).toHaveBeenCalledExactlyOnceWith(60)
  })

  it.each(['touch', 'mouse'])('play nothing for a %s taken away', (type) => {
    const { pointer, activate } = draw()
    pointer('pointerdown', 0, type)
    pointer(type === 'touch' ? 'pointercancel' : 'pointerup', 0, type)
    expect(activate).not.toHaveBeenCalled()
  })
})
