// ============================================================
// The mic button: the state a room names, and the voice it is handed
// ============================================================
//
// How the mic is drawn has its own tests (mic/MicFace.test.tsx). Here the
// voice is the capture's own frames read as the rooms read them
// (newestLevel), on frames flushed by hand, so the button is driven exactly
// as it is on the singer's turn.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as NativeBuild from '@/lib/native-build'
import { registerShellApi } from '@/stores/native-shell-store'
import { leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { announceAppReturn } from './app-leave'
import type { MicState } from './mic-state'
import { MicBlocked, MicButton } from './RoomControls'
import styles from './RoomControls.module.css'
import type { CaptureFailure } from './useExerciseCapture'
import { newestLevel } from './voice-level'

/** The build this runs in: the website, unless a test says the app. */
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => {
  const actual = await importOriginal<typeof NativeBuild>()
  return {
    ...actual,
    get IS_NATIVE_BUILD() {
      return build.native
    },
  }
})

let queued: FrameRequestCallback[] = []
let clock = 0

/** `count` screen frames. */
function frames(count: number): void {
  for (let i = 0; i < count; i++) {
    clock += 16
    const due = queued
    queued = []
    for (const callback of due) callback(clock)
  }
}

/** The capture's frames: a voice at -10 dBFS, or the room at -60. */
const VOICE = { rms: 0.32 }
const ROOM = { rms: 0.001 }

interface Mounted {
  setState: (state: MicState) => void
  heard: { rms: number }[]
  button: HTMLButtonElement
  /** How much light the mic draws over itself now: its circles and its glow. */
  light: () => number
}

function mount(state: MicState, opts: { still?: boolean } = {}): Mounted {
  const [current, setState] = createSignal<MicState>(state)
  const heard: { rms: number }[] = []
  render(() => (
    <MicButton
      state={current()}
      level={() => newestLevel(heard)}
      pulse={false}
      still={opts.still}
      disabled={false}
      label="Mic"
      onClick={() => undefined}
      testId="mic"
    />
  ))
  const button = screen.getByRole('button', {
    name: 'Mic',
  }) as HTMLButtonElement
  return {
    setState,
    heard,
    button,
    light: () =>
      [...button.querySelectorAll<HTMLElement>('span')].reduce(
        (sum, part) => sum + Number(part.style.opacity),
        0,
      ),
  }
}

beforeEach(() => {
  queued = []
  clock = 1000
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    queued.push(callback)
    return queued.length
  })
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
})

afterEach(() => {
  cleanup()
  setAppLocale('en')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the state the room names', () => {
  it('puts the state on the button as the room moves it', () => {
    const mic = mount('ready')
    const seen = [mic.button.dataset.state]

    for (const state of ['wait', 'sing', 'done'] as const) {
      mic.setState(state)
      seen.push(mic.button.dataset.state)
    }

    expect(seen).toEqual(['ready', 'wait', 'sing', 'done'])
  })

  it('fills the mic only on the singer turn', () => {
    const filled = (button: HTMLElement): boolean =>
      button.querySelector('path[fill="currentColor"]') !== null
    const mic = mount('wait')
    const waiting = filled(mic.button)

    mic.setState('sing')

    expect(waiting).toBe(false)
    expect(filled(mic.button)).toBe(true)
  })
})

describe('the voice it is handed', () => {
  it('shows it is listening in silence, and lights up as the singer sings', () => {
    const mic = mount('sing')
    mic.heard.push(ROOM)
    frames(100)
    const silent = mic.light()

    mic.heard.push(VOICE)
    frames(12)

    expect(silent).toBeGreaterThan(0)
    expect(mic.light()).toBeGreaterThan(silent * 1.4)
  })

  it('shows nothing of it before the singer turn', () => {
    const mic = mount('wait')
    mic.heard.push(VOICE)

    frames(30)

    expect(mic.light()).toBe(0)
    expect(queued).toHaveLength(0)
  })

  it('is drawn once in a room held still, and moves in none of its states', () => {
    const mic = mount('ready', { still: true })
    mic.heard.push(VOICE)
    const seen: number[] = []

    for (const state of ['wait', 'sing', 'done'] as const) {
      mic.setState(state)
      frames(5)
      seen.push(mic.light())
    }

    expect(seen[0]).toBe(0)
    expect(seen[1]).toBeGreaterThan(0)
    expect(seen[2]).toBe(0)
    expect(queued).toHaveLength(0)
  })
})

describe('a mic that would not open', () => {
  beforeEach(() => {
    build.native = true
  })
  afterEach(() => {
    build.native = false
  })

  it('says why, and offers Try again, where the app cannot open its Settings', () => {
    render(() => (
      <MicBlocked
        block="denied"
        onRetry={() => undefined}
        retryTestId="retry"
      />
    ))

    expect(screen.getByRole('alert').textContent).toBe(
      'Merc needs the microphone to hear you. Allow it in Settings, then try again.',
    )
    expect(screen.queryByTestId('mic-open-settings')).toBeNull()
    expect(screen.getByTestId('retry').className).toBe(styles.done)
  })

  it('gives a refused mic one wide Open Settings, and no Try again beside it', () => {
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings: async () => Promise.resolve(true),
    })
    try {
      render(() => (
        <MicBlocked
          block="denied"
          onRetry={() => undefined}
          retryTestId="retry"
          saidBy="merc"
        />
      ))

      const settings = screen.getByTestId('mic-open-settings')
      expect(settings.className).toBe(styles.done)
      expect(settings.textContent).toBe('Open Settings')
      // Alone in its row, so it takes the row's whole width.
      expect(settings.parentElement?.children).toHaveLength(1)
      expect(screen.queryByTestId('retry')).toBeNull()
      // Merc says why: no second notice under him.
      expect(screen.queryByRole('alert')).toBeNull()
    } finally {
      unregister()
    }
  })

  it('looks at the mic again by itself when the app comes back from Settings', () => {
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings: async () => Promise.resolve(true),
    })
    const retry = vi.fn()
    try {
      const view = render(() => (
        <MicBlocked block="denied" onRetry={retry} retryTestId="retry" />
      ))
      // The phone's own prompt took the app out of the front and brought it
      // back just as the refusal landed: no second ask for it.
      announceAppReturn()
      expect(retry).not.toHaveBeenCalled()

      screen.getByTestId('mic-open-settings').click()
      // Back from the phone's Settings: the app is in front again.
      announceAppReturn()
      expect(retry).toHaveBeenCalledTimes(1)
      // Once for each time it left.
      announceAppReturn()
      expect(retry).toHaveBeenCalledTimes(1)

      // Gone once the mic is no longer refused: a return does nothing.
      view.unmount()
      announceAppReturn()
      expect(retry).toHaveBeenCalledTimes(1)
    } finally {
      unregister()
    }
  })

  it('looks again when the page shows after the singer went to Settings another way', () => {
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings: async () => Promise.resolve(true),
    })
    const retry = vi.fn()
    let visibility: DocumentVisibilityState = 'visible'
    const spy = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockImplementation(() => visibility)
    try {
      render(() => (
        <MicBlocked block="denied" onRetry={retry} retryTestId="retry" />
      ))

      visibility = 'hidden'
      document.dispatchEvent(new Event('visibilitychange'))
      expect(retry).not.toHaveBeenCalled()
      visibility = 'visible'
      document.dispatchEvent(new Event('visibilitychange'))
      expect(retry).toHaveBeenCalledTimes(1)
      // The shell's word on the same return asks nothing more.
      announceAppReturn()
      expect(retry).toHaveBeenCalledTimes(1)
    } finally {
      spy.mockRestore()
      unregister()
    }
  })

  it('waits for the page to show when the shell says the app is back first', () => {
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings: async () => Promise.resolve(true),
    })
    const retry = vi.fn()
    let visibility: DocumentVisibilityState = 'visible'
    const spy = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockImplementation(() => visibility)
    try {
      render(() => (
        <MicBlocked block="denied" onRetry={retry} retryTestId="retry" />
      ))
      screen.getByTestId('mic-open-settings').click()
      visibility = 'hidden'
      document.dispatchEvent(new Event('visibilitychange'))

      // Android's resume can reach the shell before the page shows, and the
      // mic cannot open on a hidden page (shared-audio-context.ts): asked
      // then, it would fail as a mic that did not open.
      announceAppReturn()
      expect(retry).not.toHaveBeenCalled()

      visibility = 'visible'
      document.dispatchEvent(new Event('visibilitychange'))
      expect(retry).toHaveBeenCalledTimes(1)
      announceAppReturn()
      expect(retry).toHaveBeenCalledTimes(1)
    } finally {
      spy.mockRestore()
      unregister()
    }
  })

  it('keeps a Try again where Settings would not open, and the app never left', async () => {
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings: async () => Promise.resolve(false),
    })
    const retry = vi.fn()
    try {
      render(() => (
        <MicBlocked block="denied" onRetry={retry} retryTestId="retry" />
      ))
      expect(screen.queryByTestId('retry')).toBeNull()

      screen.getByTestId('mic-open-settings').click()

      const again = await screen.findByTestId('retry')
      expect(again.textContent).toBe('Try again')
      // And the line asks for that tap again.
      expect(screen.getByRole('alert').textContent).toContain(
        'Allow it in Settings, then try again.',
      )
      again.click()
      expect(retry).toHaveBeenCalledTimes(1)
    } finally {
      unregister()
    }
  })

  it('offers Try again alone for a mic that would not open, and waits for the tap', () => {
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openAppSettings: async () => Promise.resolve(true),
    })
    const retry = vi.fn()
    try {
      render(() => (
        <MicBlocked block="unavailable" onRetry={retry} retryTestId="retry" />
      ))

      expect(screen.queryByTestId('mic-open-settings')).toBeNull()
      expect(screen.getByTestId('retry').className).toBe(styles.done)
      announceAppReturn()
      expect(retry).not.toHaveBeenCalled()
    } finally {
      unregister()
    }
  })
})

describe('a mic that would not open on the website', () => {
  /** The line over the way back, and what the way back says. */
  function said(block: CaptureFailure): (string | null)[] {
    const retry = vi.fn()
    render(() => (
      <MicBlocked block={block} onRetry={retry} retryTestId="retry" />
    ))
    const again = screen.getByTestId('retry')
    again.click()
    expect(retry).toHaveBeenCalledTimes(1)
    return [screen.getByRole('alert').textContent, again.textContent]
  }

  it("sends a refused one to the browser's site settings, not to the phone's", () => {
    expect(said('denied')).toEqual([
      "Merc needs the microphone to hear you. Allow it in your browser's site settings.",
      'Try again',
    ])
  })

  it('turns the line for a refused one with the language', () => {
    const { container } = render(() => (
      <MicBlocked
        block="denied"
        onRetry={() => undefined}
        retryTestId="retry"
      />
    ))
    expect(leftBehind(container, [])).toEqual(NOTHING)
  })

  it('says of any other failure what the app says', () => {
    expect(said('unavailable')).toEqual([
      'The microphone did not open. Check that no other app is using it, then try again.',
      'Try again',
    ])
  })
})
