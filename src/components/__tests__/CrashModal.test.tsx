import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { reloadToLatest } from '@/lib/pwa-service-worker'
import { setAppError } from '@/stores/app-store'
import { CrashModal, hardResetAppData } from '../CrashModal'

vi.mock('@/lib/pwa-service-worker', () => ({
  reloadToLatest: vi.fn(async () => Promise.resolve()),
}))

describe('CrashModal', () => {
  afterEach(() => {
    cleanup()
    setAppError(null)
    vi.clearAllMocks()
  })

  it('reloads through the worker-cache escape, not location.reload', () => {
    // A plain reload is answered by the controlling service worker from its
    // precache — if the crash came from a build the origin has replaced, that
    // reload lands in the identical crash (dev, 2026-08-16). The button must
    // always take the path that can actually move to a working build.
    setAppError({ error: new Error('boom'), time: Date.now() })

    const { getByText } = render(() => <CrashModal />)
    fireEvent.click(getByText('Reload App'))

    expect(reloadToLatest).toHaveBeenCalledTimes(1)
  })

  it('Reset App Data tears down the worker and its caches before reloading', async () => {
    // Clearing storage while leaving the service worker registered and its
    // precache intact reloads the very build that was crashing — the reset
    // is only as hard as what it deletes (owner report, 2026-08-17).
    const deleteCache = vi.fn(async () => true)
    const unregister = vi.fn(async () => true)
    const reload = vi.fn()

    await hardResetAppData({
      cacheStorage: {
        keys: vi.fn(async () => ['mercurypitch-assets-a', 'other']),
        delete: deleteCache,
      } as unknown as CacheStorage,
      swContainer: {
        getRegistrations: vi.fn(async () => [{ unregister }]),
      } as unknown as ServiceWorkerContainer,
      reload,
    })

    expect(deleteCache).toHaveBeenCalledWith('mercurypitch-assets-a')
    expect(deleteCache).toHaveBeenCalledWith('other')
    expect(unregister).toHaveBeenCalledTimes(1)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('starts again while the browser is still installing a worker', async () => {
    // The browser answers unregister() only once that install is over. On a
    // slow line, in the first seconds of a visit, the reset cleared
    // everything and then stood there.
    vi.useFakeTimers()
    try {
      const reload = vi.fn()
      void hardResetAppData({
        cacheStorage: {
          keys: vi.fn(async () => []),
          delete: vi.fn(),
        } as unknown as CacheStorage,
        swContainer: {
          getRegistrations: vi.fn(async () => [
            { unregister: () => new Promise(() => {}) },
          ]),
        } as unknown as ServiceWorkerContainer,
        reload,
      })

      await vi.advanceTimersByTimeAsync(2_000)

      expect(reload).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('still reloads when the teardown itself fails', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const reload = vi.fn()
    await hardResetAppData({
      cacheStorage: {
        keys: vi.fn(async () => {
          throw new Error('denied')
        }),
        delete: vi.fn(),
      } as unknown as CacheStorage,
      reload,
    })
    expect(reload).toHaveBeenCalledTimes(1)
    errSpy.mockRestore()
  })

  // REQ-CRASH-004. The songs in the database belong to the identity: without
  // it they are still on the device and nobody can open them.
  it('keeps who the singer is, and clears the rest', async () => {
    localStorage.setItem('mp:userId', 'u1')
    localStorage.setItem('mp:authToken', 't1')
    localStorage.setItem('pitchperfect_theme', 'light')
    localStorage.setItem('mercurypitch_ear_ratings', '{}')
    localStorage.setItem('pitchperfect_library', '{}')
    sessionStorage.setItem('mercuryPitchRoutePoints', '[]')

    await hardResetAppData({ reload: vi.fn() })

    const left = Array.from({ length: localStorage.length }, (_, i) =>
      localStorage.key(i),
    )
    // And the mark that keeps the account from bringing the settings back
    // (settings-after-reset.test.ts).
    expect(left.sort()).toEqual(['mp:authToken', 'mp:userId', 'mp_sync_reset'])
    expect(sessionStorage.length).toBe(0)
    localStorage.clear()
  })
})

// REQ-CRASH-003: one press of the button that clears a singer's record must
// not be enough, least of all on a phone, where it stands beside Report Bug.
describe('the question before the crash card clears anything', () => {
  beforeEach(() => {
    localStorage.setItem('pitchperfect_session_history', '[1]')
    vi.spyOn(console, 'error').mockImplementation(() => {})
    setAppError({ error: new Error('boom'), time: Date.now() })
  })
  afterEach(() => {
    cleanup()
    setAppError(null)
    localStorage.clear()
    vi.restoreAllMocks()
  })

  const kept = (): string | null =>
    localStorage.getItem('pitchperfect_session_history')
  const reset = (): HTMLElement => screen.getByText('Reset App Data')

  it('asks first, and says what goes and what stays', () => {
    render(() => <CrashModal />)
    expect(screen.queryByTestId('crash-reset-ask')).toBeNull()

    fireEvent.click(reset())

    expect(kept()).toBe('[1]')
    expect(screen.getByTestId('crash-reset-ask').textContent).toContain(
      'This clears your settings, melodies, practice history, scores, voiceprints, lesson progress, practice plan, custom scales, annotations and unfinished lyric timings on this device. Karaoke songs and your sign-in stay.',
    )
    // The other way out of the row is gone while the question stands, and the
    // answer that loses nothing has the focus.
    expect(screen.queryByText('Report Bug')).toBeNull()
    expect(document.activeElement).toBe(screen.getByText('Cancel'))
  })

  it('goes back on Cancel, with nothing cleared and the focus where it was', () => {
    render(() => <CrashModal />)
    fireEvent.click(reset())
    fireEvent.click(screen.getByText('Cancel'))

    expect(kept()).toBe('[1]')
    expect(screen.queryByTestId('crash-reset-ask')).toBeNull()
    expect(document.activeElement).toBe(reset().closest('button'))
  })

  it('clears on the second press', async () => {
    render(() => <CrashModal />)
    fireEvent.click(reset())
    fireEvent.click(reset())

    // jsdom cannot reload a page; what it can show is that the record went.
    await vi.waitFor(() => expect(kept()).toBeNull())
  })
})

// REQ-CRASH-002: an insecure origin and an old WebView have no clipboard.
describe('Copy without a clipboard', () => {
  afterEach(() => {
    cleanup()
    setAppError(null)
    vi.unstubAllGlobals()
    Reflect.deleteProperty(document, 'execCommand')
  })

  /** The browser's older way: it takes what is selected, or refuses it. */
  function olderWay(takes: boolean): { text: () => string } {
    let held = ''
    vi.stubGlobal('navigator', {
      ...navigator,
      userAgent: navigator.userAgent,
      clipboard: undefined,
    })
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: (command: string) => {
        const box = document.querySelector('textarea')
        if (command === 'copy' && takes) held = box?.value ?? ''
        return takes
      },
    })
    return { text: () => held }
  }

  function crashed(): void {
    const error = new Error('boom')
    error.stack = 'Error: boom\n    at drawSong (song.ts:12:3)'
    setAppError({ error, time: Date.now() })
  }

  it('hands over the stack all the same, and leaves nothing behind', async () => {
    const held = olderWay(true)
    crashed()
    render(() => <CrashModal />)
    fireEvent.click(screen.getByText('Copy'))

    expect(await screen.findByText('Copied!')).not.toBeNull()
    expect(held.text()).toBe('Error: boom\n    at drawSong (song.ts:12:3)')
    expect(document.querySelector('textarea')).toBeNull()
  })

  it('says so where that is refused too', async () => {
    olderWay(false)
    crashed()
    render(() => <CrashModal />)
    fireEvent.click(screen.getByText('Copy'))

    expect(await screen.findByText('Unable to copy')).not.toBeNull()
    expect(document.querySelector('textarea')).toBeNull()
  })
})
