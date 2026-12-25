// ============================================================
// MicRefused: its ways on are in view when it comes in
// ============================================================
//
// On a phone on its side the console scrolls, and the last way on stood past
// its edge at most sizes, in every language. jsdom lays nothing out and has
// no scrollIntoView, so this holds what the block asks for.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal, Show } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MicRefused } from './MicRefused'

describe('a refused microphone', () => {
  const asked = vi.fn<(words: string | null, how: unknown) => void>()

  beforeEach(() => {
    asked.mockClear()
    Element.prototype.scrollIntoView = function (this: Element, how) {
      // Asked once it is in the page: before that there is nowhere to scroll.
      asked(this.isConnected ? this.textContent : 'not in the page', how)
    }
  })

  afterEach(() => {
    cleanup()
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('comes in with the last of its ways on in view, each time', () => {
    const [refused, setRefused] = createSignal(false)
    render(() => (
      <Show when={refused()}>
        <MicRefused onUseTap={() => {}} />
      </Show>
    ))
    expect(asked).not.toHaveBeenCalled()

    setRefused(true)
    expect(asked.mock.calls).toEqual([
      ['Use Tap instead', { block: 'nearest' }],
    ])

    // The next start takes the line away and is refused again.
    setRefused(false)
    setRefused(true)
    expect(asked).toHaveBeenCalledTimes(2)
  })

  it('comes in where nothing can be scrolled, and its way on works', () => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
    const onUseTap = vi.fn()
    render(() => <MicRefused onUseTap={onUseTap} />)
    fireEvent.click(screen.getByText('Use Tap instead'))
    expect(onUseTap).toHaveBeenCalledTimes(1)
  })
})
