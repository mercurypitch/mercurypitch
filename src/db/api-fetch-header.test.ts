// ============================================================
// One more header for the API, and the answers it gives: the native app's two seams
// ============================================================
//
// The native app sends its version with every request to the API and hears
// every answer, through two setters in api-fetch.ts: a header with a value
// still to come, and a hook. The web installs neither, so each of its
// requests goes out as before, in the same tick, with nothing added. The
// header's name here is made up: api-fetch.ts knows no header of its own.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Reachability from '@/db/api-reachability'

vi.mock('@/stores/notifications-store', () => ({ showNotification: vi.fn() }))
vi.mock('@/db/api-reachability', async (importOriginal) => {
  const actual = await importOriginal<typeof Reachability>()
  return { ...actual, admitApiCall: vi.fn(actual.admitApiCall) }
})

import { admitApiCall, resetApiReachabilityForTests, } from '@/db/api-reachability'
import { showNotification } from '@/stores/notifications-store'
import type { ApiFetchOptions } from './api-fetch'
import { API_READ_DEADLINE_MS, ApiDeadlineError, fetchWithDeadline, resetApiUnreachableNoticeForTests, setApiAnswerHook, setApiRequestHeader, } from './api-fetch'

const API = 'https://api.example.test'
const NAME = 'X-Made-Up'
const VALUE = 'ios 1.0.0 412'

/** A fetch that answers every request at once, `status` with an empty body. */
function answering(status = 200) {
  return vi.fn(
    async (_input: string, _init?: RequestInit) =>
      new Response(null, { status }),
  )
}

/** A request nobody answers: it settles only when its signal aborts. */
function heldFetch() {
  return vi.fn(
    (_input: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'))
        })
      }),
  )
}

/** The headers a call to the fetch double was sent with. */
function sentHeaders(
  fetchMock: ReturnType<typeof answering>,
  call = 0,
): Headers {
  return new Headers(fetchMock.mock.calls[call]?.[1]?.headers)
}

/** A value that is not known yet, and the way to make it known. */
function later(): {
  value: Promise<string | null>
  settle: (value: string | null) => void
} {
  let settle!: (value: string | null) => void
  const value = new Promise<string | null>((resolve) => {
    settle = resolve
  })
  return { value, settle }
}

/** Where a promise stands once the timers have been advanced. */
function track<T>(promise: Promise<T>) {
  const state: { settled: boolean; value?: T; error?: unknown } = {
    settled: false,
  }
  promise.then(
    (value) => {
      state.settled = true
      state.value = value
    },
    (error: unknown) => {
      state.settled = true
      state.error = error
    },
  )
  return state
}

beforeEach(() => {
  vi.useFakeTimers()
  resetApiReachabilityForTests()
  resetApiUnreachableNoticeForTests()
  vi.mocked(showNotification).mockClear()
  vi.mocked(admitApiCall).mockClear()
})

afterEach(() => {
  setApiRequestHeader(null)
  setApiAnswerHook(null)
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('a request to the API, with a header installed', () => {
  it('carries it beside its own Authorization and Content-Type, in each shape headers come in', async () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)
    setApiRequestHeader({
      origin: API,
      name: NAME,
      value: Promise.resolve(VALUE),
    })
    const shapes: HeadersInit[] = [
      { Authorization: 'Bearer t', 'Content-Type': 'application/json' },
      new Headers({
        Authorization: 'Bearer t',
        'Content-Type': 'application/json',
      }),
      [
        ['Authorization', 'Bearer t'],
        ['Content-Type', 'application/json'],
      ],
    ]

    for (const headers of shapes) {
      await fetchWithDeadline(`${API}/api/userSettings`, {
        method: 'POST',
        body: '{}',
        headers,
      })
    }

    expect(
      shapes.map((_, call) => {
        const sent = sentHeaders(fetchMock, call)
        return [
          sent.get(NAME),
          sent.get('Authorization'),
          sent.get('Content-Type'),
        ]
      }),
    ).toEqual([
      [VALUE, 'Bearer t', 'application/json'],
      [VALUE, 'Bearer t', 'application/json'],
      [VALUE, 'Bearer t', 'application/json'],
    ])
  })

  it('keeps the value of a request that names the header itself', async () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)
    setApiRequestHeader({
      origin: API,
      name: NAME,
      value: Promise.resolve(VALUE),
    })

    await fetchWithDeadline(`${API}/api/app/x`, {
      headers: { 'x-made-up': 'ios 0.0.0 412' },
    })

    expect(sentHeaders(fetchMock).get(NAME)).toBe('ios 0.0.0 412')
  })

  it('leaves only once the value is known, and then carries it', async () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)
    const identity = later()
    setApiRequestHeader({ origin: API, name: NAME, value: identity.value })

    const call = track(fetchWithDeadline(`${API}/api/userSettings`))
    await vi.advanceTimersByTimeAsync(1_500)
    const sentBefore = fetchMock.mock.calls.length
    identity.settle(VALUE)
    await vi.advanceTimersByTimeAsync(0)

    expect(sentBefore).toBe(0)
    expect(call.settled).toBe(true)
    expect(sentHeaders(fetchMock).get(NAME)).toBe(VALUE)
  })

  it('is admitted only once the value is known, and its deadline starts then', async () => {
    const fetchMock = heldFetch()
    vi.stubGlobal('fetch', fetchMock)
    const identity = later()
    setApiRequestHeader({ origin: API, name: NAME, value: identity.value })

    const call = track(fetchWithDeadline(`${API}/api/userSettings`))
    await vi.advanceTimersByTimeAsync(1_900)
    const admittedWhileWaiting = vi.mocked(admitApiCall).mock.calls.length
    identity.settle(VALUE)
    await vi.advanceTimersByTimeAsync(API_READ_DEADLINE_MS - 1)
    const settledInTime = call.settled
    await vi.advanceTimersByTimeAsync(1)

    expect(admittedWhileWaiting).toBe(0)
    expect(settledInTime).toBe(false)
    expect(call.error).toBeInstanceOf(ApiDeadlineError)
  })

  it('is never sent when its caller aborts during the wait, and the API hears nothing of it', async () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)
    const identity = later()
    setApiRequestHeader({ origin: API, name: NAME, value: identity.value })
    const caller = new AbortController()

    const call = track(
      fetchWithDeadline(`${API}/api/userSettings`, { signal: caller.signal }),
    )
    await vi.advanceTimersByTimeAsync(500)
    caller.abort()
    await vi.advanceTimersByTimeAsync(0)
    identity.settle(VALUE)
    await vi.advanceTimersByTimeAsync(0)

    expect((call.error as Error | undefined)?.name).toBe('AbortError')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(admitApiCall).not.toHaveBeenCalled()
    expect(showNotification).not.toHaveBeenCalled()
  })

  it('goes without the header once the value is null, and a later request waits for nothing', async () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)
    const identity = later()
    setApiRequestHeader({ origin: API, name: NAME, value: identity.value })

    const first = fetchWithDeadline(`${API}/api/userSettings`)
    identity.settle(null)
    await first
    // No timer moves from here: a request that waited on one would never
    // settle, and the test would time out instead of passing.
    await fetchWithDeadline(`${API}/api/userSettings`)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(sentHeaders(fetchMock, 0).has(NAME)).toBe(false)
    expect(sentHeaders(fetchMock, 1).has(NAME)).toBe(false)
  })
})

describe('a request that is not to the API', () => {
  it('carries nothing to the site worker, the song host, a bucket or a relative address', async () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)
    setApiRequestHeader({
      origin: API,
      name: NAME,
      value: Promise.resolve(VALUE),
    })
    const calls: [string, ApiFetchOptions][] = [
      ['https://mercurypitch.example/api/share/abc', { siteWorker: true }],
      ['https://mercurypitch.example/api/uvr/models', { siteWorker: true }],
      [`${API}/api/uvr/models`, { siteWorker: true }],
      ['https://bucket.r2.example/stems/vocal.m4a', {}],
      ['/api/og/card.png', {}],
    ]

    for (const [url, options] of calls) {
      await fetchWithDeadline(url, undefined, options)
    }

    expect(
      calls.map((_, call) => sentHeaders(fetchMock, call).has(NAME)),
    ).toEqual([false, false, false, false, false])
  })

  it('is sent in the same tick, with a header installed for the API', () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)
    setApiRequestHeader({ origin: API, name: NAME, value: later().value })

    void fetchWithDeadline('https://bucket.r2.example/stems/vocal.m4a')

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('carries nothing anywhere once the header is taken away', async () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)
    setApiRequestHeader({
      origin: API,
      name: NAME,
      value: Promise.resolve(VALUE),
    })
    setApiRequestHeader(null)

    await fetchWithDeadline(`${API}/api/userSettings`)

    expect(sentHeaders(fetchMock).has(NAME)).toBe(false)
  })
})

describe('the web, which installs nothing', () => {
  it('calls fetch before the request first yields, as before', () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)

    void fetchWithDeadline(`${API}/api/userSettings`)

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('sends the headers it was given and no other', async () => {
    const fetchMock = answering()
    vi.stubGlobal('fetch', fetchMock)

    await fetchWithDeadline(`${API}/api/userSettings`, {
      headers: { Authorization: 'Bearer t' },
    })

    expect([...sentHeaders(fetchMock).keys()]).toEqual(['authorization'])
  })
})

describe('the answers the hook hears', () => {
  it('hears every answer from the API with its address and status, an error status included', async () => {
    const heard = vi.fn()
    setApiAnswerHook({ origin: API, heard })
    vi.stubGlobal('fetch', answering(426))
    await fetchWithDeadline(`${API}/api/userSettings`)
    vi.stubGlobal('fetch', answering(200))

    await fetchWithDeadline(`${API}/api/app/floor`)

    expect(heard.mock.calls).toEqual([
      [`${API}/api/userSettings`, 426],
      [`${API}/api/app/floor`, 200],
    ])
  })

  it('hears nothing from another origin, from the site worker, or from a request that got no answer', async () => {
    const heard = vi.fn()
    setApiAnswerHook({ origin: API, heard })
    vi.stubGlobal('fetch', answering(426))
    await fetchWithDeadline('https://elsewhere.example/api/userSettings')
    await fetchWithDeadline(`${API}/api/share/abc`, undefined, {
      siteWorker: true,
    })
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )

    await fetchWithDeadline(`${API}/api/userSettings`).catch(() => undefined)

    expect(heard).not.toHaveBeenCalled()
  })

  it('cannot turn an answer into an error by throwing', async () => {
    setApiAnswerHook({
      origin: API,
      heard: () => {
        throw new Error('the hook broke')
      },
    })
    vi.stubGlobal('fetch', answering(426))

    const response = await fetchWithDeadline(`${API}/api/userSettings`)

    expect(response.status).toBe(426)
  })
})

describe('a 426 from the API', () => {
  it('says nothing to the singer and leaves the API reachable', async () => {
    vi.stubGlobal('fetch', answering(426))
    await fetchWithDeadline(`${API}/api/userSettings`)
    const fetchMock = answering(200)
    vi.stubGlobal('fetch', fetchMock)

    await fetchWithDeadline(`${API}/api/userSettings`)

    expect(showNotification).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
