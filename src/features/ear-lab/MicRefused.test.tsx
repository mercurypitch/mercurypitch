// ============================================================
// MicRefused: what it says, and its ways on in view when it comes in
// ============================================================
//
// The website and the app draw the same Ear Lab, and a refused microphone is
// allowed in another place on each: the browser, and the phone's Settings.
// One that is allowed and would not open, as during a call, is neither's: the
// app used to say that it was off, and sent the singer to Settings, where it
// stood on.
//
// On a phone on its side the console scrolls, and the last way on stood past
// its edge at most sizes, in every language. jsdom lays nothing out and has
// no scrollIntoView, so this holds what the block asks for.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal, Show } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CaptureFailure } from '@/components/room-kit/useExerciseCapture'
import type * as NativeBuild from '@/lib/native-build'
import { registerShellApi } from '@/stores/native-shell-store'
import { MicRefused } from './MicRefused'

/** Merc's Ear Lab, on the website unless a test says the app. */
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => {
  const actual = await importOriginal<typeof NativeBuild>()
  return {
    ...actual,
    EAR_LAB_WITH_MERC: true,
    get IS_NATIVE_BUILD() {
      return build.native
    },
  }
})

describe('what a microphone that did not open says', () => {
  /** The line and the ways on under it, in the order they stand. */
  function lines(why: CaptureFailure): (string | null)[] {
    const view = render(() => <MicRefused why={why} onUseTap={() => {}} />)
    return Array.from(view.container.children, (child) => child.textContent)
  }

  afterEach(() => {
    build.native = false
    cleanup()
  })

  it('names the browser on the website where it was refused', () => {
    expect(lines('denied')).toEqual([
      'The microphone is not available, so nothing started. Allow microphone access in the browser and start again, or answer by tapping.',
      'Use Tap instead',
    ])
  })

  it("names the phone's Settings in the app where it was refused, and opens them", () => {
    build.native = true
    const openAppSettings = vi.fn(async () => Promise.resolve(true))
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings,
    })
    try {
      expect(lines('denied')).toEqual([
        'The microphone is off for Mercury Pitch, so nothing started. Turn it on in Settings and start again, or answer by tapping.',
        'Open Settings',
        'Use Tap instead',
      ])
      fireEvent.click(screen.getByText('Open Settings'))
      expect(openAppSettings).toHaveBeenCalledTimes(1)
    } finally {
      unregister()
    }
  })

  it('sends nobody to settings where it is allowed and would not open', () => {
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings: vi.fn(async () => Promise.resolve(true)),
    })
    try {
      for (const native of [true, false]) {
        build.native = native
        expect(lines('unavailable')).toEqual([
          'The microphone did not open. Check that no other app is using it, then try again.',
          'Use Tap instead',
        ])
        cleanup()
      }
    } finally {
      unregister()
    }
  })
})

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
        <MicRefused why="denied" onUseTap={() => {}} />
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
    render(() => <MicRefused why="denied" onUseTap={onUseTap} />)
    fireEvent.click(screen.getByText('Use Tap instead'))
    expect(onUseTap).toHaveBeenCalledTimes(1)
  })
})
