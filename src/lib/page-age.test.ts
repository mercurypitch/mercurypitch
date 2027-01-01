import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { pageIsOutdated } from '@/lib/page-age'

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
