// ============================================================
// ask-lrclib — one search, its records, and nothing left behind
// ============================================================
//
// A lookup runs under a 25-second timeout tied to the caller's abort signal.
// The timeout used to be cleared only after a fetch that answered, so one
// that rejected (offline) left its timer and a listener on the signal.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { askLrclib } from './ask-lrclib'

const answer = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status })

const fetching = vi.fn<typeof fetch>()

beforeEach(() => {
  fetching.mockReset()
  vi.stubGlobal('fetch', fetching)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('an answer', () => {
  it('is its records, by the names the app uses', async () => {
    fetching.mockResolvedValue(
      answer([
        {
          id: 42,
          artistName: 'The Beatles',
          trackName: 'Yesterday',
          syncedLyrics: '[00:10.00]words',
          plainLyrics: null,
        },
        { id: 'x', artistName: 'No number', trackName: 'Left out' },
        { id: 7 },
      ]),
    )
    expect(await askLrclib('The Beatles Yesterday')).toEqual([
      {
        id: 42,
        artist: 'The Beatles',
        title: 'Yesterday',
        syncedLyrics: '[00:10.00]words',
        plainLyrics: undefined,
      },
      {
        id: 7,
        artist: 'Unknown',
        title: 'Unknown',
        syncedLyrics: undefined,
        plainLyrics: undefined,
      },
    ])
    expect(String(fetching.mock.calls[0]?.[0])).toBe(
      'https://lrclib.net/api/search?q=The+Beatles+Yesterday',
    )
  })

  it('with no records is an empty list, and no answer is null', async () => {
    fetching.mockResolvedValueOnce(answer([]))
    expect(await askLrclib('x')).toEqual([])
    fetching.mockResolvedValueOnce(answer({}, 503))
    expect(await askLrclib('x')).toBeNull()
    fetching.mockResolvedValueOnce(answer({ error: 'not a list' }))
    expect(await askLrclib('x')).toBeNull()
    fetching.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    expect(await askLrclib('x')).toBeNull()
  })
})

describe('a search that fails', () => {
  it('leaves no timer and no listener behind', async () => {
    vi.useFakeTimers()
    fetching.mockRejectedValue(new TypeError('Failed to fetch'))
    const { signal } = new AbortController()
    const added = vi.spyOn(signal, 'addEventListener')
    const removed = vi.spyOn(signal, 'removeEventListener')
    await askLrclib('x', signal)
    expect(vi.getTimerCount()).toBe(0)
    expect(added).toHaveBeenCalledTimes(1)
    expect(removed).toHaveBeenCalledTimes(1)
  })
})
