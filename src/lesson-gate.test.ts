// ============================================================
// Lesson gate tests — the site worker answers each lesson as the console has it
// ============================================================
//
// The gate runs against the repository's own lesson pages, 404 page, sitemap
// and llms.txt, served by a stand-in for the asset layer that answers as
// Cloudflare's does (a 307 from a lesson's other spellings, a 304 to a
// request naming the file's ETag). `HTMLRewriter` is the jsdom double in
// html-rewriter.test-fixtures.ts, whose behaviour was checked against the
// runtime's; the Cache API, KV and the db-worker are stubs that record what
// they were asked. What comes out is read back with DOMParser, as a browser
// would read it.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DRAFT_LESSONS } from '@/features/lessons/kit/drafts'
import { LESSON_COPY } from '@/features/lessons/kit/lesson-copy'
import type { PageState } from '@/features/lessons/kit/publish'
import { LESSONS, minutesSpan } from '@/features/lessons/kit/season'
import { ALL_LESSONS } from '@/features/lessons/kit/seasons'
import { watchDocument, watchLessons, watchPath, } from '@/features/lessons/kit/watch-pages'
import type { LessonState } from '@/lib/lesson-state'
import { isDraftLessonsShown, lessonDocument, lessonPages, liveByDefault, markLessonStates, watchPages, } from '../tools/draft-lessons'
import { fillHub, HUB_DOCUMENT, hubLessons } from '../tools/learn-hub'
import { fillLessonWays, fillWatchTrail, lessonWays, } from '../tools/lesson-ways'
import { HtmlRewriterDouble } from './html-rewriter.test-fixtures'
import type { LessonGateEnv, WaitUntil } from './lesson-gate'
import { draftsShownBy, FALLBACK_TTL_S, handleLessonRequest, hubRewriter, lessonRewriter, settleSeries, STATE_TIMEOUT_MS, STATE_TTL_S, } from './lesson-gate'
import { editLlms, editSitemap, wrapItem } from './lesson-listings'

const ROOT = resolve(__dirname, '..')
const repoFile = (path: string): string =>
  readFileSync(resolve(ROOT, path), 'utf8')

const SITE = 'https://mercurypitch.test'
const API = 'https://api.mercurypitch.test'
const ETAG = '"the-file-on-disk"'

/** The hub as the production build writes it: filled in, its readings marked for drafts held back. */
function builtHub(): string {
  const live = liveByDefault(ROOT, false)
  return markLessonStates(
    fillHub(repoFile(HUB_DOCUMENT), hubLessons(ROOT), live),
    live,
  )
}

/** Lesson `n`'s page as the production build writes it: its ways written in, its readings marked for drafts held back. */
function builtLesson(n: number): string {
  return markLessonStates(
    fillLessonWays(repoFile(lessonDocument(n)), lessonWays(ROOT, n)),
    liveByDefault(ROOT, false),
  )
}

/** Lesson `n`'s watch page as the production build writes it: its trail written in, its readings marked. */
function builtWatch(n: number): string {
  return markLessonStates(
    fillWatchTrail(repoFile(watchDocument(n))),
    liveByDefault(ROOT, false),
  )
}

/** The files the stand-in asset layer serves, by address. */
function filesByAddress(): Record<string, { body: string; type: string }> {
  const files: Record<string, { body: string; type: string }> = {
    '/404': { body: repoFile('404.html'), type: 'text/html; charset=utf-8' },
    '/learn/': { body: builtHub(), type: 'text/html; charset=utf-8' },
    '/sitemap.xml': {
      body: repoFile('public/sitemap.xml'),
      type: 'application/xml',
    },
    '/llms.txt': {
      body: repoFile('public/llms.txt'),
      type: 'text/plain; charset=utf-8',
    },
  }
  for (const n of lessonPages(ROOT))
    files[`/learn/${String(n).padStart(2, '0')}`] = {
      body: builtLesson(n),
      type: 'text/html; charset=utf-8',
    }
  for (const n of watchPages(ROOT))
    files[watchPath(n)] = {
      body: builtWatch(n),
      type: 'text/html; charset=utf-8',
    }
  return files
}

/** Answers as Cloudflare's asset layer does for these files. */
function assetLayer() {
  const files = filesByAddress()
  return vi.fn(async (request: Request): Promise<Response> => {
    let { pathname } = new URL(request.url)
    const spelling = /^(\/learn\/\d{2}(?:\/watch)?)(?:\.html|\/)$/.exec(
      pathname,
    )
    if (spelling !== null) {
      // Only a request that takes its redirects by hand sees the 307. The
      // runtime follows it for any other, as it does for a Request built
      // without `redirect`, and answers with the page and a 200.
      if (request.redirect === 'manual')
        return new Response(null, {
          status: 307,
          headers: { Location: spelling[1] },
        })
      pathname = spelling[1]
    }
    if (pathname === '/learn/index.html') {
      // The hub's document, which html_handling redirects to its address in
      // one step: miniflare's asset worker, Cloudflare's own asset code,
      // answers /learn/index.html with a 307 to /learn/, not to /learn.
      if (request.redirect === 'manual')
        return new Response(null, {
          status: 307,
          headers: { Location: '/learn/' },
        })
      pathname = '/learn/'
    }
    const file = files[pathname]
    const headers = {
      'Content-Type': file?.type ?? 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      ETag: ETAG,
      'Last-Modified': 'Sun, 18 Oct 2026 12:00:00 GMT',
      'X-Content-Type-Options': 'nosniff',
    }
    if (request.headers.get('If-None-Match') === ETAG)
      return new Response(null, { status: 304, headers })
    const body =
      request.method === 'HEAD' ? null : (file?.body ?? files['/404'].body)
    return new Response(body, {
      status: file === undefined ? 404 : 200,
      headers,
    })
  })
}

/** A KV namespace that remembers what it was given. */
function memoryKv(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial))
  return {
    store,
    get: vi.fn(async (key: string) => store.get(key) ?? null),
    put: vi.fn(async (key: string, value: string) => {
      store.set(key, value)
    }),
  }
}

/** The Cache API's `caches.default`, holding what was put in it. */
function memoryCache() {
  const entries = new Map<string, { body: string; cacheControl: string }>()
  return {
    entries,
    match: vi.fn(async (key: Request) => {
      const hit = entries.get(key.url)
      return hit === undefined ? undefined : new Response(hit.body)
    }),
    put: vi.fn(async (key: Request, response: Response) => {
      entries.set(key.url, {
        body: await response.text(),
        cacheControl: response.headers.get('Cache-Control') ?? '',
      })
    }),
  }
}

/** The db-worker's GET /api/lessons/state, answering `state` (or a body of its own). */
function stateApi(answer: LessonState | string | (() => Promise<Response>)) {
  return vi.fn(async (_url: string, _init?: RequestInit): Promise<Response> => {
    if (typeof answer === 'function') return answer()
    const body = typeof answer === 'string' ? answer : JSON.stringify(answer)
    return new Response(body, {
      headers: { 'Content-Type': 'application/json' },
    })
  })
}

function stateOf(
  lessons: LessonState['lessons'],
  updatedAt: string | null = '2026-10-20T09:30:00.000Z',
): LessonState {
  return { version: 1, updatedAt, lessons }
}

interface Setup {
  state?: LessonState | string | (() => Promise<Response>)
  drafts?: string
  /** null for no KV binding, as a plain local `wrangler dev` has. */
  kv?: ReturnType<typeof memoryKv> | null
  /** null for no Cache API, as outside the Workers runtime. */
  cache?: ReturnType<typeof memoryCache> | null
  dbApiUrl?: string
}

function gate(setup: Setup = {}) {
  const assets = assetLayer()
  const kv = setup.kv === undefined ? memoryKv() : setup.kv
  const cache = setup.cache === undefined ? memoryCache() : setup.cache
  const api = stateApi(setup.state ?? stateOf({}, null))
  vi.stubGlobal('fetch', api)
  vi.stubGlobal('caches', cache === null ? undefined : { default: cache })
  const pending: Promise<unknown>[] = []
  const ctx: WaitUntil = { waitUntil: (work) => void pending.push(work) }
  const env = {
    ASSETS: { fetch: assets },
    SHARE_STORE: kv ?? undefined,
    DB_API_URL: setup.dbApiUrl ?? API,
    ...(setup.drafts === undefined ? {} : { LESSON_DRAFTS: setup.drafts }),
  } as unknown as LessonGateEnv
  const ask = async (path: string, init: RequestInit = {}) => {
    const response = await handleLessonRequest(
      new Request(`${SITE}${path}`, init),
      env,
      ctx,
    )
    await Promise.all(pending.splice(0))
    return response
  }
  return { ask, assets, kv, cache, api }
}

const read = (html: string): Document =>
  new DOMParser().parseFromString(html, 'text/html')

async function page(response: Response | null): Promise<Document> {
  expect(response).not.toBeNull()
  return read(await (response as Response).text())
}

const words = (el: Element | null): string =>
  (el?.textContent ?? '').replace(/\s+/g, ' ').trim()

const meta = (doc: Document, key: string): string | null =>
  doc
    .querySelector(`meta[property="${key}"], meta[name="${key}"]`)
    ?.getAttribute('content') ?? null

beforeEach(() => {
  vi.stubGlobal('HTMLRewriter', HtmlRewriterDouble)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// Lesson 5 waits on the vocal coach (drafts.ts); Lessons 1 to 4 are released.
describe('a lesson page', () => {
  it('answers a lesson held back with the 404 page, at every spelling of its address', async () => {
    for (const path of ['/learn/02', '/learn/02.html', '/learn/02/']) {
      // Arrange
      const { ask } = gate({ state: stateOf({ 2: { published: false } }) })

      // Act
      const response = await ask(path)

      // Assert
      expect(response?.status, path).toBe(404)
      expect(response?.headers.get('X-Robots-Tag'), path).toBe('noindex')
      expect(response?.headers.get('Cache-Control'), path).toBe('no-store')
      expect(response?.headers.get('ETag'), path).toBeNull()
      const doc = await page(response)
      expect(doc.querySelector('main.error-scene'), path).not.toBeNull()
      expect(doc.getElementById('hook'), path).toBeNull()
    }
  })

  it('answers a HEAD for a lesson held back with a 404 and no body', async () => {
    // Arrange
    const { ask } = gate({ state: stateOf({ 2: { published: false } }) })

    // Act
    const response = await ask('/learn/02', { method: 'HEAD' })

    // Assert
    expect(response?.status).toBe(404)
    expect(await response?.text()).toBe('')
  })

  it("takes a lesson held back out of the 404 page's own nav", async () => {
    // Arrange
    const { ask } = gate({ state: stateOf({ 1: { published: false } }) })

    // Act
    const doc = await page(await ask('/learn/01'))

    // Assert: Lesson 2 is still linked there, Lesson 1 no longer is
    const hrefs = Array.from(doc.querySelectorAll('nav a')).map((a) =>
      a.getAttribute('href'),
    )
    expect(hrefs).toContain('/learn/02')
    expect(hrefs).not.toContain('/learn/01')
  })

  it('serves a released lesson nothing holds back, rewritten, with no validators', async () => {
    // Arrange
    const { ask } = gate()

    // Act
    const response = await ask('/learn/02')

    // Assert
    expect(response?.status).toBe(200)
    expect(response?.headers.get('ETag')).toBeNull()
    expect(response?.headers.get('Last-Modified')).toBeNull()
    expect(response?.headers.get('Cache-Control')).toBe(
      'public, max-age=0, must-revalidate',
    )
    expect(response?.headers.get('X-Content-Type-Options')).toBe('nosniff')
    const doc = await page(response)
    expect(words(doc.getElementById('hook'))).toBe(LESSONS[2].hook)
  })

  it("never passes a browser's conditions on, so no 304 vouches for a copy it kept", async () => {
    // Arrange
    const { ask, assets } = gate()

    // Act
    const response = await ask('/learn/02', {
      headers: {
        'If-None-Match': ETAG,
        'If-Modified-Since': 'x',
        Range: 'bytes=0-9',
      },
    })

    // Assert
    expect(response?.status).toBe(200)
    const asked = assets.mock.calls[0][0]
    expect(asked.headers.get('If-None-Match')).toBeNull()
    expect(asked.headers.get('If-Modified-Since')).toBeNull()
    expect(asked.headers.get('Range')).toBeNull()
  })

  // The asset layer's 307 goes out a 308 to the same address: the other
  // spellings never move, and a temporary redirect is a weak canonical signal.
  it("passes the asset layer's redirect from the other spellings on as a permanent one", async () => {
    for (const path of ['/learn/02.html', '/learn/02/']) {
      // Arrange
      const { ask } = gate()

      // Act
      const response = await ask(path)

      // Assert
      expect(response?.status, path).toBe(308)
      expect(response?.headers.get('Location'), path).toBe('/learn/02')
      // Kept a day at most: a 308 with no lifetime may be kept for good.
      expect(response?.headers.get('Cache-Control'), path).toBe(
        'public, max-age=86400',
      )
    }
  })

  it('passes any answer that is not a whole page through: a 304, a missing page', async () => {
    // Arrange: the asset layer answers a 304 to everything
    const { ask, assets } = gate()
    assets.mockImplementation(
      async () =>
        new Response(null, {
          status: 304,
          headers: { ETag: ETAG, 'Content-Type': 'text/html' },
        }),
    )

    // Act
    const notModified = await ask('/learn/02')

    // Assert
    expect(notModified?.status).toBe(304)
    expect(notModified?.headers.get('ETag')).toBe(ETAG)

    // A lesson number no page is built for is the asset layer's own 404:
    // 99, past the series, so a new lesson page never moves it (as Lessons
    // 15 and 16 each moved it in turn)
    const { ask: askUnbuilt } = gate()
    const missing = await askUnbuilt('/learn/99')
    expect(missing?.status).toBe(404)
    expect(missing?.headers.get('X-Robots-Tag')).toBeNull()
  })

  it('answers a HEAD for a published lesson with its headers and no body', async () => {
    // Arrange
    const { ask } = gate()

    // Act
    const response = await ask('/learn/02', { method: 'HEAD' })

    // Assert
    expect(response?.status).toBe(200)
    expect(response?.headers.get('ETag')).toBeNull()
    expect(await response?.text()).toBe('')
  })

  it('leaves every other request to the worker', async () => {
    // Arrange
    const { ask } = gate()

    // Act + Assert
    for (const path of [
      '/learn',
      '/learn/index',
      // the voice-care film's page, which no lesson's state holds back
      '/learn/voice-care',
      '/learn/3',
      '/learn/03/extra',
      '/learn/lesson-01-og.jpg',
      '/sitemap.xml.gz',
    ])
      expect(await ask(path), path).toBeNull()
    expect(await ask('/learn/03', { method: 'POST' })).toBeNull()
  })
})

/** The drafts with a film (kit/watch-pages.ts): Lessons 8 and 9 on 23 December 2026. */
const DRAFT_FILMS = watchLessons().filter((n) => DRAFT_LESSONS[n] !== undefined)

// Lessons 1 to 4 have films with watch pages (kit/watch-pages.ts); Lesson 5
// is a draft with none.
describe("a film's watch page", () => {
  it("serves a released lesson's watch page at its address, settled, with no validators", async () => {
    // Arrange
    const { ask } = gate()

    // Act
    const response = await ask('/learn/01/watch')

    // Assert
    expect(response?.status).toBe(200)
    expect(response?.headers.get('ETag')).toBeNull()
    expect(response?.headers.get('X-Robots-Tag')).toBeNull()
    expect(response?.headers.get('Cache-Control')).toBe(
      'public, max-age=0, must-revalidate',
    )
    const doc = await page(response)
    expect(doc.querySelector('video#ep')).not.toBeNull()
    expect(
      doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    ).toBe('https://mercurypitch.com/learn/01/watch')
    // its own lesson is live, so every way back to it stays a link
    expect(doc.querySelectorAll('a[href="/learn/01"]').length).toBeGreaterThan(
      1,
    )
    // it carries no state tag: no script on it reads one
    expect(doc.getElementById('lesson-state')).toBeNull()
  })

  it("passes the asset layer's redirect from its other spellings on as a permanent one", async () => {
    for (const path of ['/learn/01/watch.html', '/learn/01/watch/']) {
      // Arrange
      const { ask } = gate()

      // Act
      const response = await ask(path)

      // Assert
      expect(response?.status, path).toBe(308)
      expect(response?.headers.get('Location'), path).toBe('/learn/01/watch')
    }
  })

  it('answers the 404 page, at every spelling, while the console holds its lesson back', async () => {
    for (const path of [
      '/learn/02/watch',
      '/learn/02/watch.html',
      '/learn/02/watch/',
    ]) {
      // Arrange
      const { ask } = gate({ state: stateOf({ 2: { published: false } }) })

      // Act
      const response = await ask(path)

      // Assert
      expect(response?.status, path).toBe(404)
      expect(response?.headers.get('X-Robots-Tag'), path).toBe('noindex')
      expect(response?.headers.get('Cache-Control'), path).toBe('no-store')
      const doc = await page(response)
      expect(doc.querySelector('main.error-scene'), path).not.toBeNull()
      expect(doc.querySelector('video'), path).toBeNull()
    }
  })

  it("answers a draft's address as the draft's own: the 404 page where drafts are held back", async () => {
    // Arrange: mercurypitch.com, where a draft the console has not set waits
    const held = gate({ drafts: '0' })
    const shown = gate({ drafts: '1' })

    // Act
    const there = await held.ask('/learn/05/watch')
    const none = await shown.ask('/learn/05/watch')

    // Assert: held back, it is the lesson's 404; shown, the draft has no
    // film, so the asset layer has no page for it either
    expect(there?.status).toBe(404)
    expect(there?.headers.get('X-Robots-Tag')).toBe('noindex')
    expect(
      held.assets.mock.calls.map(([r]) => new URL(r.url).pathname),
    ).toEqual(['/404'])
    expect(none?.status).toBe(404)
  })

  it.each(DRAFT_FILMS)(
    "holds draft Lesson %i's film back with the lesson, and serves it wherever the lesson is published",
    async (n) => {
      // Act: mercurypitch.com before and after the console publishes the
      // lesson, then the dev site, which shows drafts. One gate at a time,
      // since each one's console answers through the global fetch.
      const waiting = await gate({ drafts: '0' }).ask(watchPath(n))
      const live = await gate({
        drafts: '0',
        state: stateOf({ [n]: { published: true } }),
      }).ask(watchPath(n))
      const shown = await gate({ drafts: '1' }).ask(watchPath(n))

      // Assert
      expect(waiting?.status).toBe(404)
      expect(waiting?.headers.get('X-Robots-Tag')).toBe('noindex')
      expect((await page(waiting)).querySelector('video')).toBeNull()
      for (const response of [live, shown]) {
        expect(response?.status).toBe(200)
        expect((await page(response)).querySelector('video#ep')).not.toBeNull()
      }
    },
  )

  it("takes the hub's link to a held-back lesson's film with its lesson's", async () => {
    // Arrange
    const { ask } = gate({ state: stateOf({ 1: { published: false } }) })

    // Act
    const doc = await page(await ask('/learn/'))

    // Assert
    expect(doc.querySelector('a[href="/learn/01/watch"]')).toBeNull()
    expect(doc.querySelector('a[href="/learn/01"]')).toBeNull()
    expect(doc.querySelector('a[href="/learn/02/watch"]')).not.toBeNull()
  })

  it('unlinks a watch page wherever its lesson is not live, as it unlinks the lesson', async () => {
    // Arrange: a nav and a paragraph that link Lesson 2's film
    const html = repoFile('learn/05.html').replace(
      '<p class="promise">',
      '<nav id="films"><a href="/learn/02/watch">Film two</a><a href="/learn/01/watch">Film one</a></nav><p id="film"><a href="/learn/02/watch.html">the Lesson 2 film</a></p><p class="promise">',
    )
    const asset = new Response(html, {
      headers: { 'Content-Type': 'text/html' },
    })
    const state: PageState = {
      ...stateOf({ 2: { published: false } }),
      drafts: false,
    }

    // Act
    const doc = read(await lessonRewriter(5, state).transform(asset).text())

    // Assert
    expect(Array.from(doc.querySelectorAll('#films a')).map(words)).toEqual([
      'Film one',
    ])
    expect(doc.querySelector('#film a')).toBeNull()
    expect(words(doc.getElementById('film'))).toBe('the Lesson 2 film')
  })
})

describe("an environment's default for drafts", () => {
  it('holds a draft with no override back where LESSON_DRAFTS is "0" or unset', async () => {
    for (const drafts of ['0', undefined]) {
      // Arrange
      const { ask } = gate({ drafts })

      // Act
      const response = await ask('/learn/05')

      // Assert
      expect(response?.status, String(drafts)).toBe(404)
    }
  })

  it('publishes a draft with no override where LESSON_DRAFTS is "1"', async () => {
    // Arrange
    const { ask } = gate({ drafts: '1' })

    // Act
    const response = await ask('/learn/05')

    // Assert
    expect(response?.status).toBe(200)
    expect(words((await page(response)).getElementById('hook'))).toBe(
      LESSONS[5].hook,
    )
  })

  it('reads the var as the build reads its own switch', () => {
    for (const value of [
      undefined,
      '',
      '0',
      '1',
      'true',
      ' TRUE ',
      'false',
      'yes',
    ])
      expect(draftsShownBy(value), String(value)).toBe(
        isDraftLessonsShown(value),
      )
  })
})

describe("the console's overrides", () => {
  it('publish a draft where drafts are held back', async () => {
    // Arrange
    const { ask } = gate({
      drafts: '0',
      state: stateOf({ 5: { published: true } }),
    })

    // Act
    const response = await ask('/learn/05')

    // Assert
    expect(response?.status).toBe(200)
  })

  it('hold back a draft where drafts are shown, and a released lesson anywhere', async () => {
    // Arrange
    const state = stateOf({ 5: { published: false }, 2: { published: false } })
    const { ask } = gate({ drafts: '1', state })

    // Act + Assert
    expect((await ask('/learn/05'))?.status).toBe(404)
    expect((await ask('/learn/02'))?.status).toBe(404)
    expect((await ask('/learn/01'))?.status).toBe(200)
  })

  it("write the page's state into its head, for the page's script", async () => {
    // Arrange
    const state = stateOf({ 5: { published: true, hook: 'steady' } })
    const { ask } = gate({ drafts: '0', state })

    // Act
    const doc = await page(await ask('/learn/05'))

    // Assert
    const tags = doc.head.querySelectorAll('script#lesson-state')
    expect(tags).toHaveLength(1)
    expect(tags[0].getAttribute('type')).toBe('application/json')
    expect(JSON.parse(tags[0].textContent ?? '')).toEqual({
      ...state,
      drafts: false,
    })
  })

  it('keep a state whose text could close its tag inside it', async () => {
    // Arrange: updatedAt is any string the db-worker answers
    const state = stateOf({}, '</script><script>alert(1)</script>')
    const { ask } = gate({ state })

    // Act
    const response = await ask('/learn/02')
    const html = await (response as Response).text()

    // Assert: the whole of it is the tag's text, and no script of its own
    expect(html).not.toContain('</script><script>alert(1)')
    const doc = read(html)
    const holding = Array.from(doc.querySelectorAll('script')).filter((s) =>
      (s.textContent ?? '').includes('alert(1)'),
    )
    expect(holding.map((s) => s.id)).toEqual(['lesson-state'])
    const tag = doc.getElementById('lesson-state')
    expect(JSON.parse(tag?.textContent ?? '').updatedAt).toBe(state.updatedAt)
  })
})

describe('the picked hook', () => {
  const FIGURES = LESSON_COPY[3]?.hookAlts?.[0]

  it("replaces Lesson 3's h1 and every copy of it in the head", async () => {
    // Arrange
    const state = stateOf({ 3: { hook: 'figures' } })
    const { ask } = gate({ drafts: '1', state })

    // Act
    const doc = await page(await ask('/learn/03'))

    // Assert
    expect(FIGURES?.id).toBe('figures')
    expect(words(doc.getElementById('hook'))).toBe(FIGURES?.text)
    expect(meta(doc, 'og:description')).toBe(FIGURES?.text)
    expect(meta(doc, 'twitter:description')).toBe(FIGURES?.text)
    for (const key of ['description', 'og:title', 'twitter:title'])
      expect(meta(doc, key), key).not.toContain(LESSONS[3].hook)
  })

  it('keeps the default for an id the lesson does not have, or none', async () => {
    for (const hook of ['gone', 'default', undefined]) {
      // Arrange
      const state = stateOf(hook === undefined ? {} : { 3: { hook } })
      const { ask } = gate({ drafts: '1', state })

      // Act
      const doc = await page(await ask('/learn/03'))

      // Assert
      expect(words(doc.getElementById('hook')), String(hook)).toBe(
        LESSONS[3].hook,
      )
      expect(meta(doc, 'og:description'), String(hook)).toBe(LESSONS[3].hook)
    }
  })

  // A variant whose words hold every character markup cares about, an
  // entity's spelling among them, on a lesson whose head quotes its hook
  // three times and adds to one of them.
  const ODD = 'Is 3 < 4 & "five" > 2, or ‘six’, and is &amp; a word?'
  const COPY = { 1: { hookAlts: [{ id: 'odd', text: ODD }] } }

  async function lessonOne(): Promise<{ doc: Document; html: string }> {
    const asset = new Response(repoFile('learn/01.html'), {
      headers: { 'Content-Type': 'text/html' },
    })
    const state: PageState = {
      ...stateOf({ 1: { hook: 'odd' } }),
      drafts: false,
    }
    const html = await lessonRewriter(1, state, COPY).transform(asset).text()
    return { doc: read(html), html }
  }

  it('escapes its words in the h1 and the head, as a browser reads them back', async () => {
    // Act
    const { doc } = await lessonOne()

    // Assert
    expect(words(doc.getElementById('hook'))).toBe(ODD)
    expect(doc.getElementById('hook')?.querySelector('script, b, i')).toBeNull()
    expect(meta(doc, 'twitter:description')).toBe(ODD)
    expect(meta(doc, 'og:description')).toBe(`${ODD} Hear it, then see why.`)
  })

  it('retells the structured data, which stays JSON that cannot close its script', async () => {
    // Act
    const { doc } = await lessonOne()

    // Assert
    const scripts = Array.from(
      doc.querySelectorAll('script[type="application/ld+json"]'),
    )
    expect(scripts.map((s) => s.textContent ?? '').join('')).not.toContain('<')
    const [article, breadcrumbs] = scripts.map(
      (s) => JSON.parse(s.textContent ?? '') as Record<string, unknown>,
    )
    expect(article.alternativeHeadline).toBe(ODD)
    expect(article.headline).toBe('What is a note?')
    expect(breadcrumbs['@type']).toBe('BreadcrumbList')
  })

  it('finds a hook its page writes with entities, as Lesson 5 writes its quotation marks', async () => {
    // Arrange: Lesson 5's head writes “support” as &#8220;support&#8221;
    const copy = {
      5: {
        hookAlts: [{ id: 'plain', text: 'What keeps a long note steady?' }],
      },
    }
    const asset = new Response(repoFile('learn/05.html'), {
      headers: { 'Content-Type': 'text/html' },
    })
    const state: PageState = {
      ...stateOf({ 5: { published: true, hook: 'plain' } }),
      drafts: false,
    }

    // Act
    const doc = read(
      await lessonRewriter(5, state, copy).transform(asset).text(),
    )

    // Assert
    expect(words(doc.getElementById('hook'))).toBe(
      'What keeps a long note steady?',
    )
    expect(meta(doc, 'og:description')).toBe('What keeps a long note steady?')
    expect(meta(doc, 'twitter:description')).toBe(
      'What keeps a long note steady?',
    )
  })

  it('is quoted whole by every page that has one to pick, so the rewrite finds it', () => {
    // A lesson with alternative hooks and a page: its h1 and every head copy
    // that carries its hook must quote the default exactly, or a pick would
    // change the h1 and leave the head telling the old one.
    const pages = new Set(lessonPages(ROOT))
    const pickable = LESSONS.filter(
      (L) => (L.hookAlts?.length ?? 0) > 0 && pages.has(L.n),
    )
    expect(pickable.map((L) => L.n)).toContain(3)
    for (const L of pickable) {
      const doc = read(repoFile(lessonDocument(L.n)))
      expect(words(doc.getElementById('hook')), `${L.n}`).toBe(L.hook)
      expect(meta(doc, 'twitter:description'), `${L.n}`).toBe(L.hook)
      expect(meta(doc, 'og:description'), `${L.n}`).toContain(L.hook)
    }
  })
})

describe("a page's links and readings", () => {
  /** Lesson 5's page, whose chips link Lessons 2 and 3, with two readings added. */
  async function lessonFive(
    lessons: LessonState['lessons'],
  ): Promise<Document> {
    const html = repoFile('learn/05.html').replace(
      '<p class="promise">',
      '<p id="readings">Lesson 2 is <span data-if-live="2">ready</span\n><span data-if-planned="2" hidden>coming later</span>; Lesson 3 is <span data-if-live="3" hidden>ready</span\n><span data-if-planned="3">coming later</span>; <span data-if-live="x">odd</span>.</p><nav id="extra"><a href="/learn/03">Three</a><a href="/learn/02">Two</a></nav><p id="other"><a href="/learn/03#step-2">step two of Lesson 3</a></p><p class="promise">',
    )
    const asset = new Response(html, {
      headers: { 'Content-Type': 'text/html' },
    })
    const state: PageState = { ...stateOf(lessons), drafts: false }
    return read(await lessonRewriter(5, state).transform(asset).text())
  }

  it('keep a link to a lesson that is live', async () => {
    // Act: Lesson 3 published
    const doc = await lessonFive({ 3: { published: true } })

    // Assert
    const chip = doc.querySelector('a.chip-link[href="/learn/03"]')
    expect(words(chip)).toBe('After Lesson 3: Match a note')
    expect(doc.querySelectorAll('#extra a')).toHaveLength(2)
    expect(doc.querySelector('#other a')?.getAttribute('href')).toBe(
      '/learn/03#step-2',
    )
  })

  it('lose their link to a lesson that is not: a chip stays a plain chip, a nav link goes, other words stay', async () => {
    // Act: Lesson 3 held back by the console
    const doc = await lessonFive({ 3: { published: false } })

    // Assert
    expect(doc.querySelector('a[href^="/learn/03"]')).toBeNull()
    const chips = Array.from(doc.querySelectorAll('.meta .chip')).map(words)
    expect(chips).toContain('After Lesson 3: Match a note')
    const plain = Array.from(doc.querySelectorAll('.meta span.chip')).find(
      (el) => words(el) === 'After Lesson 3: Match a note',
    )
    expect(plain?.classList.contains('chip-link')).toBe(false)
    expect(plain?.hasAttribute('href')).toBe(false)
    expect(doc.querySelector('a.chip-link[href="/learn/02"]')).not.toBeNull()
    expect(Array.from(doc.querySelectorAll('#extra a')).map(words)).toEqual([
      'Two',
    ])
    expect(words(doc.getElementById('other'))).toBe('step two of Lesson 3')
  })

  it("say what is true of each lesson they name, the build's hidden mark going with the other", async () => {
    // Act: Lesson 2 held back, Lesson 3 published
    const doc = await lessonFive({
      2: { published: false },
      3: { published: true },
    })

    // Assert
    const readings = doc.getElementById('readings')
    expect(words(readings)).toBe(
      'Lesson 2 is coming later; Lesson 3 is ready; odd.',
    )
    expect(
      readings?.querySelectorAll('[data-if-live="2"], [data-if-planned="3"]'),
    ).toHaveLength(0)
    expect(readings?.querySelector('[hidden]')).toBeNull()
    // A reading with no lesson number is left as it was written
    expect(readings?.querySelector('[data-if-live="x"]')).not.toBeNull()
  })
})

describe("a lesson page's ways to the lessons either side", () => {
  /** The links in a lesson page's foot, each its rel and address. */
  function footWays(
    doc: Document,
  ): { rel: string | null; href: string | null }[] {
    return Array.from(doc.querySelectorAll('footer .foot-ways a'), (a) => ({
      rel: a.getAttribute('rel'),
      href: a.getAttribute('href'),
    }))
  }

  it("keep Lesson 3's links to Lessons 2 and 4, and take Lesson 5 out of Lesson 4's foot, where drafts are held back, as on mercurypitch.com", async () => {
    // Arrange: no override, and LESSON_DRAFTS unset
    const { ask } = gate()

    // Act
    const three = await page(await ask('/learn/03'))
    const four = await page(await ask('/learn/04'))

    // Assert
    expect(footWays(three)).toEqual([
      { rel: 'prev', href: '/learn/02' },
      { rel: 'next', href: '/learn/04' },
    ])
    expect(footWays(four)).toEqual([{ rel: 'prev', href: '/learn/03' }])
    expect(four.querySelector('a[href^="/learn/05"]')).toBeNull()
  })

  it('keep both where drafts are shown, as on the dev site, previews and local', async () => {
    // Arrange
    const { ask } = gate({ drafts: '1' })

    // Act
    const three = await page(await ask('/learn/03'))
    const four = await page(await ask('/learn/04'))

    // Assert
    expect(footWays(three)).toEqual([
      { rel: 'prev', href: '/learn/02' },
      { rel: 'next', href: '/learn/04' },
    ])
    expect(footWays(four)).toEqual([
      { rel: 'prev', href: '/learn/03' },
      { rel: 'next', href: '/learn/05' },
    ])
  })

  it('take out a released lesson the console holds back, from the foot of the lesson after it', async () => {
    // Arrange: Lesson 1 held back
    const { ask } = gate({ state: stateOf({ 1: { published: false } }) })

    // Act
    const two = await page(await ask('/learn/02'))

    // Assert: Lesson 3, after it, stays
    expect(footWays(two)).toEqual([{ rel: 'next', href: '/learn/03' }])
    expect(two.querySelector('a[href^="/learn/01"]')).toBeNull()
  })
})

/** The hub's links for the lessons `live`: each one's page, and its film's watch page where it has one, sorted. */
const linksTo = (live: readonly number[]): string[] =>
  [
    ...live.map((n) => `/learn/${String(n).padStart(2, '0')}`),
    ...watchLessons()
      .filter((n) => live.includes(n))
      .map(watchPath),
  ].sort()

describe('the hub', () => {
  /** The structured-data blocks of a page, parsed. */
  const blocks = (doc: Document): Record<string, unknown>[] =>
    Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).map(
      (s) => JSON.parse(s.textContent ?? '') as Record<string, unknown>,
    )

  /** Lesson `n`'s item on the season map. */
  const item = (doc: Document, n: number): Element | null =>
    doc.getElementById(`lesson-${String(n).padStart(2, '0')}`)?.closest('li') ??
    null

  /** The line on how long a lesson takes; '' when the page has none. */
  const time = (doc: Document): string => words(doc.querySelector('.hub-time'))

  /** How the line reads when the lessons `live` are the live ones. */
  const timeFor = (live: readonly number[]): string =>
    `Each lesson takes about ${minutesSpan(ALL_LESSONS.filter((L) => live.includes(L.n)))} minutes.`

  /** Lesson `n`'s hook as the map asks it. */
  const hookOf = (doc: Document, n: number): string =>
    words(item(doc, n)?.querySelector('.hub-hook') ?? null)

  /** The lessons the series' structured data names, by number. */
  const parts = (doc: Document): number[] =>
    (
      (blocks(doc).find((node) => node['@type'] === 'CreativeWorkSeries')
        ?.hasPart ?? []) as { '@id': string }[]
    ).map((part) => Number(/\/learn\/(\d{2})#lesson$/.exec(part['@id'])?.[1]))

  it('is never the 404 page, whatever the state holds back', async () => {
    // Arrange: every lesson held back, drafts held back too
    const held = Object.fromEntries(
      LESSONS.filter((L) => L.n >= 1).map((L) => [L.n, { published: false }]),
    )
    const { ask } = gate({ state: stateOf(held), drafts: '0' })

    // Act
    const response = await ask('/learn/')
    const head = await ask('/learn/', { method: 'HEAD' })
    const asDocument = await ask('/learn/index.html')

    // Assert: the page, with no lesson linked and the series naming none
    expect(response?.status).toBe(200)
    expect(response?.headers.get('X-Robots-Tag')).toBeNull()
    const doc = await page(response)
    expect(words(doc.querySelector('h1'))).toBe('Find Your Pitch')
    expect(doc.querySelectorAll('a[href^="/learn/0"]')).toHaveLength(0)
    for (const L of LESSONS.filter((x) => x.n >= 1))
      expect(words(item(doc, L.n)?.querySelector('.hub-go') ?? null)).toBe(
        'Coming',
      )
    expect(parts(doc)).toEqual([])
    // no lesson a learner can open, so no time to give
    expect(doc.querySelector('.hub-time')).toBeNull()
    expect(head?.status).toBe(200)
    expect(await head?.text()).toBe('')
    // the document's own address is the asset layer's redirect to the hub,
    // made permanent
    expect(asDocument?.status).toBe(308)
    expect(asDocument?.headers.get('Location')).toBe('/learn/')
  })

  it('answers as a lesson page does: no validators, revalidated each visit, no condition passed on', async () => {
    // Arrange
    const { ask, assets } = gate()

    // Act
    const response = await ask('/learn/', {
      headers: { 'If-None-Match': ETAG },
    })

    // Assert
    expect(response?.status).toBe(200)
    expect(response?.headers.get('ETag')).toBeNull()
    expect(response?.headers.get('Last-Modified')).toBeNull()
    expect(response?.headers.get('Cache-Control')).toBe(
      'public, max-age=0, must-revalidate',
    )
    const asked = assets.mock.calls.map(([request]) => request)
    expect(asked.map((r) => r.headers.get('If-None-Match'))).toEqual([null])
  })

  it('unlinks a lesson that is not live, and keeps the true reading of each', async () => {
    // Arrange: as on mercurypitch.com, with Lesson 2 held back
    const { ask } = gate({
      state: stateOf({ 2: { published: false } }),
      drafts: '0',
    })

    // Act
    const doc = await page(await ask('/learn/'))

    // Assert
    expect(doc.querySelector('a[href^="/learn/02"]')).toBeNull()
    expect(words(item(doc, 2)?.querySelector('.hub-go') ?? null)).toBe('Coming')
    // Lesson 5 a draft, held back as built
    expect(words(item(doc, 5)?.querySelector('.hub-go') ?? null)).toBe('Coming')
    const one = item(doc, 1)
    expect(one?.querySelector('a')?.getAttribute('href')).toBe('/learn/01')
    const name = words(one?.querySelector('h4') ?? null)
    expect(words(one?.querySelector('.hub-go') ?? null)).toBe(
      `${LESSONS[1]?.minutes} minutes Start lesson: Lesson 1, ${name} Watch the film: Lesson 1, ${name}`,
    )
    // the time is the live lessons' alone
    expect(time(doc)).toBe(timeFor([1, 3, 4]))
    // every reading settled: none left to mark, none hidden by the build
    expect(
      doc.querySelectorAll('[data-if-live], [data-if-planned]'),
    ).toHaveLength(0)
    expect(doc.querySelectorAll('#season [hidden]')).toHaveLength(0)
    expect(parts(doc)).toEqual([1, 3, 4])
  })

  it('links a published draft and names it in the series; a lesson held back leaves both', async () => {
    // Arrange: drafts held back, Lesson 5 published and Lesson 2 held back
    const { ask } = gate({
      state: stateOf({ 5: { published: true }, 2: { published: false } }),
      drafts: '0',
    })

    // Act
    const doc = await page(await ask('/learn/'))

    // Assert
    expect(item(doc, 5)?.querySelector('a')?.getAttribute('href')).toBe(
      '/learn/05',
    )
    expect(words(item(doc, 5)?.querySelector('.hub-go') ?? null)).not.toContain(
      'Coming',
    )
    expect(doc.querySelector('a[href^="/learn/02"]')).toBeNull()
    expect(parts(doc)).toEqual([1, 3, 4, 5])
    expect(time(doc)).toBe(timeFor([1, 3, 4, 5]))
    // the trail is left as it was
    const trail = blocks(doc).find((node) => node['@type'] === 'BreadcrumbList')
    expect(
      (trail?.itemListElement as { item: string }[]).map((step) => step.item),
    ).toEqual(['https://mercurypitch.com/', 'https://mercurypitch.com/learn/'])
  })

  it('names every lesson with a page where drafts are shown, as the dev site has it', async () => {
    // Arrange
    const { ask } = gate({ drafts: '1' })

    // Act
    const doc = await page(await ask('/learn/'))

    // Assert
    const withPage = ALL_LESSONS.filter((L) => L.page !== undefined).map(
      (L) => L.n,
    )
    expect(parts(doc)).toEqual(withPage)
    expect(time(doc)).toBe(timeFor(withPage))
    // each season's map draws lane by lane, so its links are compared as a set
    expect(
      Array.from(doc.querySelectorAll('#season a, #season-2 a'))
        .map((a) => a.getAttribute('href'))
        .sort(),
    ).toEqual(linksTo(withPage))
  })

  it('says as much where the build showed drafts and mercurypitch.com holds them back', async () => {
    // Arrange: the e2e build's hub, every lesson with a page live by its
    // default, served where drafts are held back
    const shown = liveByDefault(ROOT, true)
    const asset = new Response(
      markLessonStates(
        fillHub(repoFile(HUB_DOCUMENT), hubLessons(ROOT), shown),
        shown,
      ),
      { headers: { 'Content-Type': 'text/html' } },
    )
    const state: PageState = { ...stateOf({}, null), drafts: false }
    const released = liveByDefault(ROOT, false)

    // Act
    const doc = read(await hubRewriter(state).transform(asset).text())

    // Assert: the time, the links and the parts are the released lessons'
    expect(time(doc)).toBe(timeFor(released))
    expect(parts(doc)).toEqual(released)
    expect(
      Array.from(doc.querySelectorAll('#season a'))
        .map((a) => a.getAttribute('href'))
        .sort(),
    ).toEqual(linksTo(released))
  })

  it('asks the hook the console picked, for a lesson live or held back', async () => {
    // Arrange: Lesson 3's alternative picked, Lesson 7's picked while it is
    // held back, as on mercurypitch.com
    const alt = (n: number, id: string): string =>
      LESSON_COPY[n]?.hookAlts?.find((v) => v.id === id)?.text ?? ''
    const { ask } = gate({
      state: stateOf({
        3: { published: true, hook: 'figures' },
        7: { hook: 'two-questions' },
      }),
      drafts: '0',
    })

    // Act
    const doc = await page(await ask('/learn/'))

    // Assert
    expect(alt(3, 'figures')).not.toBe('')
    expect(hookOf(doc, 3)).toBe(alt(3, 'figures'))
    expect(hookOf(doc, 7)).toBe(alt(7, 'two-questions'))
    for (const L of LESSONS.filter((x) => x.n >= 1 && x.n !== 3 && x.n !== 7))
      expect(hookOf(doc, L.n), `Lesson ${L.n}`).toBe(L.hook)
  })

  it('writes a picked hook as text, never as markup', async () => {
    // Arrange: a variant whose words hold every character markup cares about
    const odd = 'Is 3 < 4 & "five" > 2, or <b>bold</b>?'
    const copy = { 1: { hookAlts: [{ id: 'odd', text: odd }] } }
    const asset = new Response(builtHub(), {
      headers: { 'Content-Type': 'text/html' },
    })
    const state: PageState = {
      ...stateOf({ 1: { hook: 'odd' } }),
      drafts: false,
    }

    // Act
    const doc = read(await hubRewriter(state, copy).transform(asset).text())

    // Assert
    expect(hookOf(doc, 1)).toBe(odd)
    expect(item(doc, 1)?.querySelector('.hub-hook b')).toBeNull()
  })

  it('leaves a block that is not the series, or is not JSON, as it came', () => {
    const trail = JSON.stringify({ '@type': 'BreadcrumbList' })
    expect(settleSeries(trail, LESSONS)).toBe(trail)
    expect(settleSeries('{ not json', LESSONS)).toBe('{ not json')
  })
})

describe('the sitemap and llms.txt', () => {
  const sitemap = repoFile('public/sitemap.xml')
  const llms = repoFile('public/llms.txt')
  const asPage = (
    lessons: LessonState['lessons'],
    drafts = false,
    updatedAt: string | null = '2026-10-20T09:30:00.000Z',
  ): PageState => ({
    ...stateOf(lessons, updatedAt),
    drafts,
  })

  it('are left as they are where the state changes nothing', () => {
    expect(editSitemap(sitemap, asPage({}))).toBe(sitemap)
    expect(editLlms(llms, asPage({}))).toBe(llms)
  })

  it("list a published draft in lesson order, in each file's own form", () => {
    // Act: two drafts published, the later one named first
    const state = asPage({
      6: { published: true },
      5: { published: true, hook: 'steady' },
    })
    const xml = editSitemap(sitemap, state)
    const text = editLlms(llms, state)

    // Assert: the sitemap entries after Lesson 4 and in order, with the day of the change
    expect(xml).toContain(
      '  <url>\n    <loc>https://mercurypitch.com/learn/05</loc>\n    <lastmod>2026-10-20</lastmod>\n  </url>\n',
    )
    const locs = [...xml.matchAll(/<loc>[^<]*\/learn\/(\d{2})<\/loc>/g)].map(
      (m) => m[1],
    )
    expect(locs).toEqual(['01', '02', '03', '04', '05', '06'])
    expect(
      xml.replace(
        / {2}<url>\n {4}<loc>https:\/\/mercurypitch\.com\/learn\/0[56]<\/loc>\n[^]*?<\/url>\n/g,
        '',
      ),
    ).toBe(sitemap)

    // llms.txt: its title, then the hook the console picked, wrapped as the rest are
    const items = [...text.matchAll(/^- \[Lesson (\d+): [^\]]+\]/gm)].map(
      (m) => m[1],
    )
    expect(items).toEqual(['1', '2', '3', '4', '5', '6'])
    const item =
      /^- \[Lesson 5: Breath and a steady note\]\(https:\/\/mercurypitch\.com\/learn\/05\):\s[^]*?(?=\n- )/m.exec(
        text,
      )?.[0] ?? ''
    expect(LESSON_COPY[5]?.hookAlts?.[0]?.id).toBe('steady')
    expect(item.replace(/\n {2}/g, ' ')).toBe(
      `- [Lesson 5: Breath and a steady note](https://mercurypitch.com/learn/05): ${LESSON_COPY[5]?.hookAlts?.[0]?.text}`,
    )
    for (const line of item.split('\n'))
      expect(line.length, line).toBeLessThanOrEqual(80)
  })

  it('take out a released lesson held back', () => {
    // Act
    const state = asPage({ 2: { published: false } })
    const xml = editSitemap(sitemap, state)
    const text = editLlms(llms, state)

    // Assert
    expect(xml).not.toContain('/learn/02')
    expect(xml).toContain('/learn/01')
    // its page and its film's watch page, four lines each
    expect(xml.split('\n').length).toBe(sitemap.split('\n').length - 8)
    expect(text).not.toContain('/learn/02')
    expect(text).not.toContain('Where the other\n  five notes')
    expect(text).toContain('/learn/01')
  })

  it("list each live lesson's watch page after the lesson pages, and drop it with its lesson", () => {
    // Act
    const all = editSitemap(sitemap, asPage({}))
    const held = asPage({ 1: { published: false } })
    const xml = editSitemap(sitemap, held)
    const text = editLlms(llms, held)

    // Assert
    const locs = (listing: string) =>
      [
        ...listing.matchAll(
          /<loc>https:\/\/mercurypitch\.com(\/learn\/[^<]*)<\/loc>/g,
        ),
      ].map((m) => m[1])
    expect(locs(all)).toEqual([
      '/learn/',
      '/learn/01',
      '/learn/02',
      '/learn/03',
      '/learn/04',
      '/learn/01/watch',
      '/learn/02/watch',
      '/learn/03/watch',
      '/learn/04/watch',
      // the voice-care film's page, no lesson's
      '/learn/voice-care',
    ])
    expect(locs(xml)).toEqual([
      '/learn/',
      '/learn/02',
      '/learn/03',
      '/learn/04',
      '/learn/02/watch',
      '/learn/03/watch',
      '/learn/04/watch',
      // the voice-care film's page, no lesson's
      '/learn/voice-care',
    ])
    expect(text).not.toContain('/learn/01')
    expect(text).toContain('](https://mercurypitch.com/learn/02/watch):')
  })

  it.each(DRAFT_FILMS)(
    "list draft Lesson %i's film only once the lesson is published",
    (n) => {
      // Act
      const held = asPage({})
      const live = asPage({ [n]: { published: true } })

      // Assert
      const link = `https://mercurypitch.com${watchPath(n)}`
      expect(editSitemap(sitemap, held)).not.toContain(link)
      expect(editLlms(llms, held)).not.toContain(link)
      expect(editSitemap(sitemap, live)).toContain(`<loc>${link}</loc>`)
      expect(editLlms(llms, live)).toContain(`](${link}):`)
    },
  )

  it("put a live lesson's missing watch page back, in each file's own form", () => {
    // Arrange: the files without Lesson 1's watch page
    const bareXml = sitemap.replace(
      / {2}<url>\n {4}<loc>https:\/\/mercurypitch\.com\/learn\/01\/watch<\/loc>\n[^]*?<\/url>\n/,
      '',
    )
    const bareLlms = llms.replace(/^- \[Lesson 1 film: [^]*?(?=\n- )\n/m, '')
    expect(bareXml).not.toContain('/learn/01/watch')
    expect(bareLlms).not.toContain('/learn/01/watch')

    // Act
    const xml = editSitemap(bareXml, asPage({}))
    const text = editLlms(bareLlms, asPage({}))

    // Assert: back where it stood, with the day of the last change; llms.txt's
    // item is the one written by hand, word for word
    expect(xml).toContain(
      '  <url>\n    <loc>https://mercurypitch.com/learn/01/watch</loc>\n    <lastmod>2026-10-20</lastmod>\n  </url>\n  <url>\n    <loc>https://mercurypitch.com/learn/02/watch</loc>',
    )
    expect(text).toBe(llms)
  })

  it('write no lastmod for a draft the environment shows when no override has ever changed', () => {
    // Act
    const xml = editSitemap(sitemap, asPage({}, true, null))

    // Assert
    expect(xml).toContain(
      '  <url>\n    <loc>https://mercurypitch.com/learn/05</loc>\n  </url>\n',
    )
    expect(xml).toContain('<loc>https://mercurypitch.com/learn/06</loc>')
  })

  it('answer through the worker with no validators, and a HEAD with no body', async () => {
    // Arrange
    const { ask } = gate({ state: stateOf({ 2: { published: false } }) })

    // Act
    const xml = await ask('/sitemap.xml', {
      headers: { 'If-None-Match': ETAG },
    })
    const text = await ask('/llms.txt')
    const head = await ask('/llms.txt', { method: 'HEAD' })

    // Assert
    expect(xml?.status).toBe(200)
    expect(xml?.headers.get('ETag')).toBeNull()
    expect(xml?.headers.get('Content-Type')).toBe('application/xml')
    expect(await xml?.text()).not.toContain('/learn/02')
    expect(await text?.text()).not.toContain('/learn/02')
    expect(head?.status).toBe(200)
    expect(await head?.text()).toBe('')
  })

  it('keep the hub whatever the state, ahead of the lessons', () => {
    // Arrange: nothing changed; every lesson held back; every draft shown
    const held = Object.fromEntries(
      LESSONS.filter((L) => L.n >= 1).map((L) => [L.n, { published: false }]),
    )
    const states = [asPage({}), asPage(held), asPage({}, true)]

    for (const state of states) {
      // Act
      const xml = editSitemap(sitemap, state)
      const text = editLlms(llms, state)

      // Assert: once each, and before the first lesson where one is listed
      for (const [listing, hub, lesson] of [
        [
          xml,
          '<loc>https://mercurypitch.com/learn/</loc>',
          '<loc>https://mercurypitch.com/learn/0',
        ],
        [
          text,
          '](https://mercurypitch.com/learn/):',
          '](https://mercurypitch.com/learn/0',
        ],
      ] as const) {
        expect(listing.split(hub)).toHaveLength(2)
        const first = listing.indexOf(lesson)
        if (first !== -1) expect(listing.indexOf(hub)).toBeLessThan(first)
      }
    }
    expect(editSitemap(sitemap, asPage(held))).not.toContain('/learn/0')
    expect(editLlms(llms, asPage(held))).not.toContain('/learn/0')
  })

  it('wrap an item at its width, later lines indented two spaces and no word broken', () => {
    expect(wrapItem(['- [L](u):', 'one', 'two', 'three', 'four'], 16)).toBe(
      '- [L](u): one\n  two three four\n',
    )
    expect(wrapItem(['- x', 'y'.repeat(30)], 10)).toBe(
      `- x\n  ${'y'.repeat(30)}\n`,
    )
    expect(wrapItem(['- [L](u):', 'short'])).toBe('- [L](u): short\n')
  })
})

describe('reading the state', () => {
  it("asks the db-worker once, then answers from the data centre's copy for thirty seconds", async () => {
    // Arrange
    const state = stateOf({ 5: { published: true } })
    const { ask, api, cache } = gate({ drafts: '0', state })

    // Act
    const first = await ask('/learn/05')
    const second = await ask('/learn/05')

    // Assert
    expect([first?.status, second?.status]).toEqual([200, 200])
    expect(api).toHaveBeenCalledOnce()
    expect(api.mock.calls[0][0]).toBe(`${API}/api/lessons/state`)
    expect(cache?.match).toHaveBeenCalledTimes(2)
    const [entry] = [...(cache?.entries.values() ?? [])]
    expect(entry.cacheControl).toBe(`max-age=${STATE_TTL_S}`)
    expect(JSON.parse(entry.body)).toEqual(state)
  })

  it('serves a cached state without asking the db-worker', async () => {
    // Arrange: the cache holds Lesson 2 held back; the db-worker would say otherwise
    const cache = memoryCache()
    const { ask, api } = gate({ cache, state: stateOf({}) })
    const key = new URL('/__lesson-state/v1', SITE)
    key.searchParams.set('api', API)
    cache.entries.set(key.toString(), {
      body: JSON.stringify(stateOf({ 2: { published: false } })),
      cacheControl: 'max-age=30',
    })

    // Act
    const response = await ask('/learn/02')

    // Assert
    expect(response?.status).toBe(404)
    expect(api).not.toHaveBeenCalled()
  })

  it('keeps the last good state in KV, written only when it changes', async () => {
    // Arrange
    const state = stateOf({ 5: { published: true } })
    const kv = memoryKv()
    const first = gate({ kv, state })
    await first.ask('/learn/05')

    // Act: a second data centre reads the same state
    const second = gate({ kv, state })
    await second.ask('/learn/05')

    // Assert
    expect(kv.put).toHaveBeenCalledOnce()
    expect(kv.put.mock.calls[0][0]).toBe(`lesson-state:last-good:${API}`)
    expect(JSON.parse(kv.put.mock.calls[0][1])).toEqual(state)
  })

  it('falls back to the KV copy when the db-worker fails, and keeps that for ten seconds', async () => {
    for (const failure of [
      async () => new Response('busy', { status: 503 }),
      async () => {
        throw new TypeError('network down')
      },
    ]) {
      // Arrange: the last good copy holds Lesson 5 published
      const kv = memoryKv({
        [`lesson-state:last-good:${API}`]: JSON.stringify(
          stateOf({ 5: { published: true } }),
        ),
      })
      const { ask, cache } = gate({ kv, drafts: '0', state: failure })

      // Act
      const response = await ask('/learn/05')

      // Assert
      expect(response?.status).toBe(200)
      const [entry] = [...(cache?.entries.values() ?? [])]
      expect(entry.cacheControl).toBe(`max-age=${FALLBACK_TTL_S}`)
      expect(kv.put).not.toHaveBeenCalled()
    }
  })

  it('reads a body it cannot use as a failure: not JSON, or a version it does not know', async () => {
    for (const body of [
      '<html>oops</html>',
      '{"version":2,"lessons":{"5":{"published":true}}}',
    ]) {
      // Arrange: no KV copy either, so the state is empty
      const { ask } = gate({ drafts: '0', state: body })

      // Act + Assert: Lesson 5 is a draft, held back by default
      expect((await ask('/learn/05'))?.status, body).toBe(404)
      expect((await ask('/learn/02'))?.status, body).toBe(200)
    }
  })

  it('gives up on the db-worker after its timeout and serves the site as built', async () => {
    // Arrange: a db-worker that answers nothing until the timeout's signal fires
    const timeout = new AbortController()
    const after = vi
      .spyOn(AbortSignal, 'timeout')
      .mockReturnValue(timeout.signal)
    const hanging = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(init.signal?.reason),
          )
        }),
    )
    const { ask } = gate({ drafts: '0' })
    vi.stubGlobal('fetch', hanging)

    // Act: the time runs out while the page waits
    const answered = ask('/learn/05')
    await vi.waitFor(() => expect(hanging).toHaveBeenCalledOnce())
    timeout.abort(new DOMException('timed out', 'TimeoutError'))
    const response = await answered

    // Assert: no state, so the draft is held back as built
    expect(after).toHaveBeenCalledWith(STATE_TIMEOUT_MS)
    expect(response?.status).toBe(404)
  })

  it('works with no Cache API, no KV and no db-worker, as a bare local run has', async () => {
    // Arrange
    const { ask, api } = gate({
      cache: null,
      kv: null,
      dbApiUrl: '',
      drafts: '1',
    })

    // Act + Assert
    expect((await ask('/learn/05'))?.status).toBe(200)
    expect(api).not.toHaveBeenCalled()
  })
})

describe('the wrangler config', () => {
  interface Wrangler {
    vars?: Record<string, string>
    assets: { run_worker_first: string[]; html_handling?: string }
    env: Record<string, { vars?: Record<string, string> }>
  }
  // JSONC: strings kept whole, comments and trailing commas dropped.
  const config = JSON.parse(
    repoFile('wrangler.jsonc')
      .replace(
        /("(?:[^"\\]|\\.)*")|\/\/[^\n]*/g,
        (_all, text?: string) => text ?? '',
      )
      .replace(/,(\s*[}\]])/g, '$1'),
  ) as Wrangler

  it('runs the worker first for every lesson page, the sitemap and llms.txt', () => {
    expect(config.assets.run_worker_first).toEqual(
      expect.arrayContaining(['/learn/*', '/sitemap.xml', '/llms.txt']),
    )
  })

  it('serves the hub as the gate expects: the worker first under /learn/, and the asset layer redirecting /learn there', () => {
    // A run_worker_first rule's `*` is any run of characters, so '/learn/*'
    // takes in the hub at /learn/ and as /learn/index.html. The asset
    // layer's default html_handling, auto-trailing-slash, answers /learn and
    // the document's own address with a 307 to /learn/, as the stand-in does.
    expect(config.assets.run_worker_first).toContain('/learn/*')
    expect([undefined, 'auto-trailing-slash']).toContain(
      config.assets.html_handling,
    )
  })

  it("sets each environment's default for drafts: held back on mercurypitch.com, shown on dev, previews and a local run", () => {
    // Act
    const defaults = {
      local: config.vars?.LESSON_DRAFTS,
      prod: config.env.prod?.vars?.LESSON_DRAFTS,
      dev: config.env.dev?.vars?.LESSON_DRAFTS,
      preview: config.env.preview?.vars?.LESSON_DRAFTS,
    }

    // Assert
    expect(defaults).toEqual({ local: '1', prod: '0', dev: '1', preview: '1' })
    expect(Object.keys(config.env).sort()).toEqual(['dev', 'preview', 'prod'])
  })
})
