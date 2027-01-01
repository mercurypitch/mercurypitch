import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { missingPartMessage, PAGE_INCOMPLETE_MESSAGE, PAGE_OUTDATED_MESSAGE, pageIsOutdated, } from '@/lib/page-age'

// As in the built pages: what has not changed keeps its name in every build.
const scripts = (...names: string[]): string =>
  ['vendor-same0000', ...names]
    .map((name) => `<script type="module" src="/assets/${name}.js"></script>`)
    .join('')
const ask = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', ask)
  document.head.innerHTML = scripts('main-before00')
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  ask.mockReset()
  document.head.innerHTML = ''
})

it('is outdated once its address starts another build', async () => {
  ask.mockResolvedValue(new Response(scripts('main-after000')))
  await expect(pageIsOutdated()).resolves.toBe(true)
  expect(ask).toHaveBeenCalledWith(
    window.location.pathname,
    expect.objectContaining({ cache: 'no-store' }),
  )
})

it('has the new build fetched then, for the reload that is asked for', async () => {
  const update = vi.fn(async () => Promise.resolve())
  vi.stubGlobal('navigator', {
    serviceWorker: { getRegistration: async () => Promise.resolve({ update }) },
  })
  ask.mockResolvedValueOnce(new Response(scripts('main-before00')))
  await pageIsOutdated()
  await new Promise((later) => setTimeout(later, 10))
  expect(update).not.toHaveBeenCalled()
  ask.mockResolvedValueOnce(new Response(scripts('main-after000')))
  await pageIsOutdated()
  await vi.waitFor(() => expect(update).toHaveBeenCalledTimes(1))
})

it('is not while the same build is there', async () => {
  ask.mockResolvedValue(new Response(scripts('main-before00')))
  await expect(pageIsOutdated()).resolves.toBe(false)
})

it('says nothing when nobody answers', async () => {
  ask.mockRejectedValueOnce(new TypeError('Failed to fetch'))
  await expect(pageIsOutdated()).resolves.toBeNull()
  ask.mockResolvedValueOnce(new Response('busy', { status: 503 }))
  await expect(pageIsOutdated()).resolves.toBeNull()
})

it('waits five seconds for an answer, and no longer', async () => {
  vi.useFakeTimers()
  ask.mockImplementation(
    (_address, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(new DOMException('late', 'AbortError')),
        )
      }),
  )
  const answer = pageIsOutdated()
  await vi.advanceTimersByTimeAsync(5_000)
  await expect(answer).resolves.toBeNull()
})

// Each browser has its own words for a file that is gone.
it.each([
  ['Importing a module script failed.', 'main-after000', PAGE_OUTDATED_MESSAGE],
  [
    'Failed to fetch dynamically imported module: https://x.test/assets/a.js',
    'main-before00',
    PAGE_INCOMPLETE_MESSAGE,
  ],
  ['This file is not a song.', 'main-after000', 'Try again.'],
])('puts "%s" into words', async (error, now, words) => {
  ask.mockResolvedValue(new Response(scripts(now)))
  const said = missingPartMessage(new Error(error), 'Try again.')
  await expect(said).resolves.toBe(words)
})
