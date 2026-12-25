// Every way out of the app to a page of its own is a link, or says that it is
// leaving. One that does neither can end where it began in WebKit: What's New
// closed, set Home's tour chip loading, and its Piano Night button led to Home
// (page-leave.ts says why).

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RELEASE_0_9 } from '@/features/whats-new/whats-new-content'
import { forgetLeaving, hearLinks, isLeaving, leaveFor } from './page-leave'

/** Goes to a page from code, spread over lines or not. */
const GOES =
  /\blocation\s*\.(assign|replace)\(|\b(location\.href|window\.location)\s*=(?!=)/gu
/** Loads the app anew, at its own start. */
const ANEW = /\blocation\.href = '\/'/gu

afterEach(() => {
  vi.unstubAllGlobals()
  forgetLeaving()
})

describe('the ways out of the app', () => {
  it('all go through leaveFor when they are not links', () => {
    const src = join(process.cwd(), 'src')
    const own = readdirSync(src, { recursive: true, encoding: 'utf8' })
      .map((file) => file.replaceAll('\\', '/'))
      .filter((file) => /\.tsx?$/u.test(file) && !/\.test\.|^e2e\//u.test(file))
    const bare = own.flatMap((file) => {
      const code = readFileSync(join(src, file), 'utf8')
        .split('\n')
        .filter((line) => !/^\s*(\/\/|\/?\*)/u.test(line))
        .join('\n')
        .replace(ANEW, '')
      return [...code.matchAll(GOES)].map(() => file)
    })

    expect(own.length).toBeGreaterThan(1000)
    expect(bare.sort()).toEqual([
      // A shared melody and a shared result: places in the app.
      'components/CommunityShare.tsx',
      'components/CommunityShare.tsx',
      // It reloads nothing by itself, and its first load is at its limit.
      'features/drum-night/DrumNightApp.tsx',
      // An old mirror.* address, sent on before anything is drawn.
      'lib/mirror-subdomain.ts',
      'lib/page-leave.ts',
    ])
  })

  it.each(['drum-night', 'piano-night', 'guitar-night'])(
    "says so from What's New: %s",
    (id) => {
      const assign = vi.fn()
      vi.stubGlobal('location', { assign })

      RELEASE_0_9.highlights.find((item) => item.id === id)?.go?.run()

      expect(assign.mock.calls).toEqual([[`/${id}`]])
      expect(isLeaving()).toBe(true)
    },
  )

  it('let go again when the address is refused', () => {
    vi.stubGlobal('location', {
      assign: () => {
        throw new SyntaxError('not an address')
      },
    })

    expect(() => leaveFor('https://')).toThrow('not an address')
    expect(isLeaving()).toBe(false)
  })

  it('are heard on a page of its own, and Back is too', () => {
    hearLinks()
    document.body.innerHTML = '<a href="/mirror">Voice Mirror</a>'
    const link = document.querySelector('a')!
    // jsdom follows no link; this only keeps it from saying so.
    window.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    })

    link.click()
    expect(isLeaving()).toBe(true)

    const shown = new Event('pageshow')
    Object.defineProperty(shown, 'persisted', { value: true })
    window.dispatchEvent(shown)
    expect(isLeaving()).toBe(false)
  })
})
