import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { forgetLeaving, LEAVING_MS, noteLeaving } from '@/lib/page-leave'
import { requestUpdateCheck } from '@/lib/pwa-service-worker'
import { STALE_RELOAD_STAMP_KEY, StaleBuildRecovery, } from '../StaleBuildRecovery'

vi.mock('@/lib/pwa-service-worker', () => ({
  reloadToLatest: vi.fn(async () => Promise.resolve()),
  requestUpdateCheck: vi.fn(),
}))

/** A Storage stand-in holding at most the recovery stamp. */
function fakeStorage(stamp?: number): Storage {
  const store = new Map<string, string>()
  if (stamp !== undefined) store.set(STALE_RELOAD_STAMP_KEY, String(stamp))
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
    clear: () => store.clear(),
    key: () => null,
    get length() {
      return store.size
    },
  } as Storage
}

const NOW = 1_755_000_000_000

describe('StaleBuildRecovery', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('reloads on its own the first time, and says it is updating', () => {
    const reload = vi.fn(async () => Promise.resolve())
    const storage = fakeStorage()

    const { getByText, queryByText } = render(() => (
      <StaleBuildRecovery reload={reload} storage={storage} now={() => NOW} />
    ))

    expect(reload).toHaveBeenCalledTimes(1)
    expect(getByText(/updating to the latest version/i)).toBeDefined()
    expect(queryByText('Reload now')).toBeNull()
    // The stamp is what stops a second stale crash from looping.
    expect(storage.getItem(STALE_RELOAD_STAMP_KEY)).toBe(String(NOW))
    // The prompt flow is asked in parallel — a second rescue path.
    expect(requestUpdateCheck).toHaveBeenCalledTimes(1)
  })

  it('asks instead of looping when the last attempt was moments ago', () => {
    const reload = vi.fn(async () => Promise.resolve())
    const storage = fakeStorage(NOW - 5_000)

    const { getByText } = render(() => (
      <StaleBuildRecovery reload={reload} storage={storage} now={() => NOW} />
    ))

    // No automatic reload: it just failed to fix this.
    expect(reload).not.toHaveBeenCalled()

    fireEvent.click(getByText('Reload now'))
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('reloads automatically again once the cooldown has passed', () => {
    const reload = vi.fn(async () => Promise.resolve())
    const storage = fakeStorage(NOW - 10 * 60_000)

    render(() => (
      <StaleBuildRecovery reload={reload} storage={storage} now={() => NOW} />
    ))

    expect(reload).toHaveBeenCalledTimes(1)
    expect(storage.getItem(STALE_RELOAD_STAMP_KEY)).toBe(String(NOW))
  })

  it('treats denied storage as a first attempt', () => {
    const reload = vi.fn(async () => Promise.resolve())
    const storage = {
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('denied')
      },
    } as unknown as Storage

    render(() => (
      <StaleBuildRecovery reload={reload} storage={storage} now={() => NOW} />
    ))

    expect(reload).toHaveBeenCalledTimes(1)
  })
})

// "Leave site?" answered with Stay: the page is still here, and so is the card.
describe('StaleBuildRecovery whose reload is called off', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('asks, after it has waited, and says that it updates once pressed', async () => {
    const reload = vi.fn(async () => Promise.resolve())
    const { container, getByText, queryByText } = render(() => (
      <StaleBuildRecovery
        reload={reload}
        storage={fakeStorage()}
        now={() => NOW}
      />
    ))
    expect(queryByText('Reload now')).toBeNull()
    await vi.advanceTimersByTimeAsync(LEAVING_MS - 1)
    expect(queryByText('Reload now')).toBeNull()
    expect(container.querySelector('svg')).not.toBeNull()

    await vi.advanceTimersByTimeAsync(1)
    expect(getByText(/did not stick/i)).toBeDefined()
    expect(container.querySelector('svg')).toBeNull()
    fireEvent.click(getByText('Reload now'))

    expect(reload).toHaveBeenCalledTimes(2)
    expect(getByText(/updating to the latest version/i)).toBeDefined()
    expect(queryByText('Reload now')).toBeNull()

    await vi.advanceTimersByTimeAsync(LEAVING_MS)
    expect(getByText('Reload now')).toBeDefined()
  })
})

// A load the browser dropped because the page is being left looks like a
// missing file. The reload would cancel the way to the link (page-leave.ts).
describe('StaleBuildRecovery on a page that is being left', () => {
  const shown = (persisted: boolean): void => {
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted }))
  }
  const reload = vi.fn(async () => Promise.resolve())
  const leave = (stamp?: number): ReturnType<typeof render> => {
    noteLeaving(NOW)
    return render(() => (
      <StaleBuildRecovery
        reload={reload}
        storage={fakeStorage(stamp)}
        now={() => NOW + 20}
      />
    ))
  }

  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.clearAllMocks()
    forgetLeaving()
  })

  it('does not reload, and speaks of no new version', () => {
    const { container } = leave()

    expect(reload).not.toHaveBeenCalled()
    expect(container).toHaveTextContent('')
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('offers the reload, and does not take it, once the link has had its time', () => {
    const { getByText, queryByText } = leave()

    vi.advanceTimersByTime(LEAVING_MS)

    expect(reload).not.toHaveBeenCalled()
    expect(queryByText(/new version/i)).toBeNull()
    fireEvent.click(getByText('Reload now'))
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('reloads when Back brings the page as it was left', () => {
    leave()

    shown(false)
    expect(reload).not.toHaveBeenCalled()
    shown(true)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('keeps saying that it updates while that reload is under way', () => {
    const { getByText, queryByText } = leave()

    shown(true)
    vi.advanceTimersByTime(LEAVING_MS)

    expect(getByText(/updating to the latest version/i)).toBeDefined()
    expect(queryByText('Reload now')).toBeNull()
  })

  it('asks at once when Back comes moments after a reload that did not help', () => {
    const { getByText } = leave(NOW - 5_000)

    shown(true)

    expect(reload).not.toHaveBeenCalled()
    fireEvent.click(getByText('Reload now'))
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('leaves nothing behind when it is taken off the screen', () => {
    const { unmount } = leave()
    unmount()

    shown(true)
    vi.advanceTimersByTime(LEAVING_MS)
    expect(reload).not.toHaveBeenCalled()
  })
})

// ============================================================
// The banner says "working on it", so it uses the one spinner
// ============================================================
//
// It used to rotate the RotateCcw glyph — a circular arrow with an arrowhead
// and a gap — a full turn every 1.4s. The arrowhead is a landmark, so the eye
// tracks it going round and reads a tumbling object rather than progress;
// reported as "nauseating, spinning weirdly, not a proper spinner". A real
// indicator sweeps an arc with nothing to track on it.

describe('StaleBuildRecovery progress indicator', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  function mount(): HTMLElement {
    const { container } = render(() => (
      <StaleBuildRecovery
        reload={vi.fn(async () => Promise.resolve())}
        storage={fakeStorage()}
        now={() => NOW}
      />
    ))
    return container
  }

  it('shows the shared spinner', () => {
    expect(mount().querySelector('[data-testid="spinner"]')).not.toBeNull()
  })

  it('no longer rotates a refresh arrow', () => {
    // The arrowhead is the whole problem, and it is the one shape the
    // shared spinner does not draw.
    expect(mount().querySelector('polyline')).toBeNull()
  })
})
