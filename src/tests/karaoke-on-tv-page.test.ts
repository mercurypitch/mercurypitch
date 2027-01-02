// ============================================================
// /karaoke-on-tv: the karaoke party's page for search
// ============================================================
//
// A plain document (karaoke-on-tv.html) whose films show how a party goes, so
// its words stay few. Its films and pictures are replaced by one command
// (workers/party-worker/scripts/page-films.mjs) without touching the page, and
// these tests hold the names both sides agree on.

import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { playFilms } from '@/karaoke-on-tv/films'
import { STANDALONE_DOCUMENT_PATHS } from '@/lib/sw-runtime'
import { OG_IMAGE_VERSIONS } from '@/seo/og-image-versions'

const repoFile = (path: string): string =>
  readFileSync(resolve(process.cwd(), path), 'utf8')
const page = (): Document =>
  new DOMParser().parseFromString(repoFile('karaoke-on-tv.html'), 'text/html')
const textOf = (node: Element | null | undefined): string =>
  node?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
const meta = (document: Document, name: string): string =>
  document
    .querySelector(`meta[name="${name}"], meta[property="${name}"]`)
    ?.getAttribute('content') ?? ''

describe('the page for karaoke on a TV', () => {
  it('is a document of its own, built, served and never the studio', () => {
    const vite = repoFile('vite.config.ts')

    expect(vite).toContain(
      "karaokeOnTv: resolve(__dirname, 'karaoke-on-tv.html')",
    )
    expect(vite).toContain("const KARAOKE_ON_TV_PATH = '/karaoke-on-tv'")
    expect([...STANDALONE_DOCUMENT_PATHS]).toEqual(
      expect.arrayContaining(['/karaoke-on-tv', '/karaoke-on-tv.html']),
    )
    expect(page().querySelector('#root')).toBeNull()
  })

  it('has a head a search engine shows whole', () => {
    const document = page()

    expect(document.title).toBe(
      'Sing Karaoke With Your Phone Mic, on TV | MercuryPitch',
    )
    expect(textOf(document.querySelector('h1'))).toBe(
      'Sing karaoke with your phone mic, on TV',
    )
    expect(document.title.length).toBeLessThanOrEqual(60)
    const description = meta(document, 'description')
    expect(description.length).toBeGreaterThan(120)
    expect(description.length).toBeLessThanOrEqual(160)
    expect(
      document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    ).toBe('https://mercurypitch.com/karaoke-on-tv')
  })

  it('shows the card that is on disk', () => {
    const document = page()
    const card = `https://mercurypitch.com/karaoke-on-tv-og.png?v=${OG_IMAGE_VERSIONS['karaoke-on-tv-og.png']}`

    expect(meta(document, 'og:image')).toBe(card)
    expect(meta(document, 'twitter:image')).toBe(card)
  })

  it('gives the answer engines the same questions and answers it shows', () => {
    const document = page()
    const { mainEntity } = JSON.parse(
      document.querySelector('script[type="application/ld+json"]')
        ?.textContent ?? '',
    ) as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[]
    }

    expect(
      [...document.querySelectorAll('.ask__list > div')].map((item) => ({
        q: textOf(item.querySelector('h3')),
        a: textOf(item.querySelector('p')),
      })),
    ).toEqual(
      mainEntity.map(({ name, acceptedAnswer }) => ({
        q: name,
        a: acceptedAnswer.text,
      })),
    )
  })

  it('leaves the telling to the films: a step is at most five words', () => {
    const steps = [...page().querySelectorAll('.steps > li')]

    expect(steps).toHaveLength(3)
    for (const step of steps) {
      const number = textOf(step.querySelector('h2 span'))
      const words = textOf(step).replace(number, '').trim().split(' ')
      expect(words.length, words.join(' ')).toBeLessThanOrEqual(5)
      expect(step.querySelector('.film video')).not.toBeNull()
    }
  })

  it('says which songs get a score', () => {
    // A song of one's own has notes to be scored against once it was sung with
    // the microphone on, in the lyrics view (StemMixer.tsx, sungWithoutNotes).
    // The party scores nothing else (stage/song-file.ts, prepared), and a song
    // without vocals never (stage/stage.ts, no-vocals).
    const songs = textOf(page().querySelector('.songs')!)
    expect(songs).toContain(
      'Your own songs with vocals get a score once you’ve sung them there with the mic on, in Zen or on a phone.',
    )
    expect(songs).toContain('YouTube videos don’t.')
  })

  it('finds every film and picture it names, each film over its own picture', () => {
    const document = page()
    const named = [...document.querySelectorAll('[src^="/src/assets/"]')].map(
      (node) => node.getAttribute('src') ?? '',
    )

    expect(named.length).toBeGreaterThan(0)
    for (const path of named) {
      expect(existsSync(resolve(process.cwd(), `.${path}`)), path).toBe(true)
    }
    for (const film of document.querySelectorAll('.film')) {
      const still = film.querySelector('img')
      expect(film.querySelector('video')?.getAttribute('src')).toBe(
        still?.getAttribute('src')?.replace('.webp', '.mp4'),
      )
      expect(still?.getAttribute('alt')).toBeTruthy()
    }
  })
})

/** Lets everything that waits for an answer go on. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 0))

const refusal = (name: string) => new DOMException('', name)

describe('the films', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  function start({ still = false } = {}) {
    let look: (seen: boolean) => void = () => undefined
    const see = async (seen: boolean) => {
      look(seen)
      await settled()
    }
    const ask = vi.fn(async () => new Response('a film'))
    vi.stubGlobal('fetch', ask)
    URL.createObjectURL = vi.fn(() => 'blob:a-film')
    vi.stubGlobal('matchMedia', () => ({ matches: still }))
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(tell: (entries: unknown[]) => void) {
          look = (isIntersecting) =>
            tell([{ target: document.querySelector('video'), isIntersecting }])
        }
        observe(): void {}
      },
    )
    document.body.innerHTML =
      '<button class="films" hidden></button><div class="film"><video src="/party.mp4"></video></div>'
    const film = document.querySelector('video')!
    const play = vi.spyOn(film, 'play').mockResolvedValue(undefined)
    const pause = vi.spyOn(film, 'pause').mockReturnValue(undefined)
    playFilms(document)
    const button = document.querySelector('button')!
    const press = async () => {
      button.click()
      await settled()
    }
    return { ask, button, film, pause, play, press, see }
  }

  it('play while they are on screen, and no longer', async () => {
    const { ask, play, pause, see } = start()
    expect(ask).not.toHaveBeenCalled()

    await see(true)
    expect(play).toHaveBeenCalledTimes(1)
    pause.mockClear()

    await see(false)
    expect(pause).toHaveBeenCalledTimes(1)
  })

  it('play from their address where that works', async () => {
    const { ask, film, see } = start()
    await see(true)
    expect(ask).not.toHaveBeenCalled()
    expect(film.src).toContain('/party.mp4')
  })

  it('play from memory where the browser refuses the address', async () => {
    const { ask, film, play, see } = start()
    play.mockRejectedValueOnce(refusal('NotSupportedError'))
    await see(true)
    expect(ask.mock.calls).toEqual([['http://localhost:3000/party.mp4']])
    expect(film.src).toBe('blob:a-film')
    expect(play).toHaveBeenCalledTimes(2)
  })

  it('leave it at one try from memory', async () => {
    const { ask, play, see } = start()
    play.mockRejectedValue(refusal('NotSupportedError'))
    await see(true)
    await see(false)
    await see(true)
    expect(ask).toHaveBeenCalledTimes(1)
  })

  it('are not fetched twice because a phone saves power', async () => {
    const { ask, play, see } = start()
    play.mockRejectedValue(refusal('NotAllowedError'))
    await see(true)
    expect(ask).not.toHaveBeenCalled()
  })

  it('wait for a press on a phone that saves power', async () => {
    const { button, play, press, see } = start()
    play.mockRejectedValueOnce(refusal('NotAllowedError'))
    await see(true)
    expect(button.getAttribute('aria-label')).toBe('Play the films')

    await press()
    expect(play).toHaveBeenCalledTimes(2)
    expect(button.getAttribute('aria-label')).toBe('Pause the films')
  })

  it('go over memory as well when one breaks off', async () => {
    const { ask, film, see } = start()
    await see(true)
    film.dispatchEvent(new Event('error'))
    await settled()
    expect(ask).toHaveBeenCalledTimes(1)
    expect(film.src).toBe('blob:a-film')
  })

  it('try again when there was no connection', async () => {
    const { ask, film, play, see } = start()
    play.mockRejectedValue(refusal('NotSupportedError'))
    ask.mockResolvedValueOnce(new Response('', { status: 503 }))
    await see(true)
    expect(film.src).toContain('/party.mp4')

    await see(false)
    await see(true)
    expect(ask).toHaveBeenCalledTimes(2)
    expect(film.src).toBe('blob:a-film')
  })

  it('do not start from memory once they have left the screen', async () => {
    const { play, see } = start()
    play.mockRejectedValueOnce(refusal('NotSupportedError'))
    void see(true)
    await see(false)
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('cover their picture only while they really play', async () => {
    const { film, see } = start()
    await see(true)
    film.dispatchEvent(new Event('playing'))
    film.dispatchEvent(new Event('timeupdate'))
    expect(film.classList).not.toContain('is-playing')

    film.currentTime = 0.2
    film.dispatchEvent(new Event('timeupdate'))
    expect(film.classList).toContain('is-playing')

    film.dispatchEvent(new Event('error'))
    expect(film.classList).not.toContain('is-playing')
  })

  it('stop with one button, and go on with it', async () => {
    const { button, play, pause, press, see } = start()
    await see(true)
    expect(button.hidden).toBe(false)
    expect(button.getAttribute('aria-label')).toBe('Pause the films')
    play.mockClear()
    pause.mockClear()

    await press()
    expect(pause).toHaveBeenCalledTimes(1)
    expect(button.getAttribute('aria-label')).toBe('Play the films')

    await press()
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('stand still for somebody who switches motion off, until they ask', async () => {
    const { ask, play, press, see } = start({ still: true })
    await see(true)
    expect(ask).not.toHaveBeenCalled()

    await press()
    expect(play).toHaveBeenCalledTimes(1)
  })
})
