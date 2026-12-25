// ============================================================
// What the visitor picked, against what an address brings late
// ============================================================
//
// A link, a refresh and the browser's Back and Forward all put a song on stage
// after a wait: for the list of songs, an example's lyrics, or the files of a
// song of the visitor's own. Whatever they pick meanwhile stays. And a song
// that comes back does so in the view its address has, which is no choice of
// the visitor's (karaoke-view.ts).

import { cleanup, fireEvent, render, waitFor, within, } from '@solidjs/testing-library'
import { onCleanup } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as ViewportModule from '@/lib/use-viewport'
import { karaokeZen, setKaraokeZen } from '@/stores/ui-store'
import { chosenView, rememberView } from './karaoke-view'
import { KaraokeNightApp } from './KaraokeNightApp'
import type { KaraokeSong } from './KaraokeRailPanels'

interface StageGiven {
  song: KaraokeSong
  onExit: () => void
  onSong: (song: KaraokeSong) => void
}

const viewport = vi.hoisted(() => ({ phone: false, touch: false }))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<typeof ViewportModule>()),
  // A phone on its side is not narrow, and draws the phone's stage.
  isNarrow: () => false,
  isPhoneStage: () => viewport.phone,
  isCoarsePointer: () => viewport.touch,
}))

/** What a test holds back: the list, an example's lyrics, the store of own
    songs, their files. */
type Wait = 'list' | 'lyrics' | 'store' | 'files'
const waits = vi.hoisted(() => {
  const held = new Map<string, Promise<void>>()
  const reached = new Set<string>()
  return {
    held,
    /** The waits the page has come to since they were held. */
    reached,
    pass: async (what: string): Promise<void> => {
      const until = held.get(what)
      if (until === undefined) return
      reached.add(what)
      await until
    },
  }
})
const demo = vi.hoisted(() => ({ songs: [] as unknown[] }))
vi.mock('./demo-song', () => ({
  demoIsPlayable: (song: unknown) => song !== null && song !== undefined,
  demoSessionId: (slug: string) => `demo:${slug}`,
  isDemoSessionId: (id: string) => id.startsWith('demo:'),
  loadDemoSongs: async () => {
    await waits.pass('list')
    return demo.songs
  },
  seedDemoLyrics: async () => waits.pass('lyrics'),
}))
vi.mock('./stage-example-link', () => ({
  exampleSongFromLink: async ({ slug }: { slug: string }) =>
    Promise.resolve({ sessionId: `demo:${slug}`, title: slug, stems: {} }),
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  initSessionStore: async () => waits.pass('store'),
  getUvrSession: (id: string) =>
    id === 'deleted'
      ? undefined
      : {
          sessionId: id,
          originalFile: { name: id },
          outputs: { vocal: 'v', instrumental: 'i' },
        },
}))
vi.mock('@/features/stem-mixer/karaoke-playlist-runner', () => ({
  ensureSessionHydrated: async (session: unknown) => {
    await waits.pass('files')
    return session
  },
}))
vi.mock('./funnel', () => ({
  trackKaraoke: () => undefined,
  trackKaraokeSessionOnce: () => undefined,
  sentThisSession: () => false,
}))
vi.mock('./KaraokeAccount', () => ({ KaraokeAccount: () => null }))
const playlist = vi.hoisted(() => ({
  sing: null as ((song: KaraokeSong) => void) | null,
}))
vi.mock('./KaraokeNightRuntime', () => ({
  KaraokeNightRuntime: (props: { onSong: (song: KaraokeSong) => void }) => {
    // eslint-disable-next-line solid/reactivity
    playlist.sing = (song) => props.onSong(song)
    return null
  },
}))
const rail = vi.hoisted(() => ({
  pick: null as ((song: KaraokeSong) => void) | null,
}))
vi.mock('./KaraokeRailPanels', () => ({
  KaraokeRailPanels: (props: { onSing: (song: KaraokeSong) => void }) => {
    // eslint-disable-next-line solid/reactivity
    rail.pick = (song) => props.onSing(song)
    return null
  },
}))
const stage = vi.hoisted(() => ({ up: null as StageGiven | null }))
vi.mock('./KaraokeStageHost', () => ({
  KaraokeStageHost: (props: StageGiven) => {
    // eslint-disable-next-line solid/reactivity
    stage.up = props
    onCleanup(() => {
      if (stage.up === props) stage.up = null
    })
    return null
  },
}))
vi.mock('./start-karaoke-tour', () => ({
  startKaraokeTour: async () => Promise.resolve(),
}))

const OPENER = {
  slug: 'opener',
  title: 'Opener',
  artist: 'The Band',
  attribution: {
    text: 'Music: "Opener" by The Band',
    url: 'https://example.invalid/opener',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
  stems: {
    vocal: 'https://example.invalid/opener/vocal.m4a',
    instrumental: 'https://example.invalid/opener/instrumental.m4a',
  },
}
const ENCORE = { ...OPENER, slug: 'encore', title: 'Encore' }
const MINE: KaraokeSong = {
  sessionId: 'mine',
  title: 'Mine',
  stems: { vocal: 'v', instrumental: 'i' },
}

/** Long enough for everything that is not held back to have come. */
const settle = async (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 60))

/** Holds one of the page's waits, and returns the way to end it. */
function hold(what: Wait): () => Promise<void> {
  let release!: () => void
  waits.reached.delete(what)
  waits.held.set(
    what,
    new Promise((resolve) => {
      release = resolve
    }),
  )
  return async () => {
    waits.held.delete(what)
    release()
    await settle()
  }
}
const reached = async (what: Wait): Promise<void> =>
  waitFor(() => expect(waits.reached.has(what)).toBe(true))

function open(address: string): HTMLElement {
  demo.songs = [OPENER, ENCORE]
  window.history.pushState({}, '', address)
  return render(() => <KaraokeNightApp />).container
}
const onStage = (): string | undefined => stage.up?.song.sessionId
const staged = async (sessionId: string | undefined): Promise<void> =>
  waitFor(() => expect(onStage()).toBe(sessionId))
const pickMine = async (): Promise<void> => {
  await waitFor(() => expect(rail.pick).not.toBeNull())
  rail.pick?.(MINE)
  await staged('mine')
}
const tapEncore = async (page: HTMLElement): Promise<void> => {
  const songs = page.querySelector<HTMLElement>('.kn-rail') as HTMLElement
  fireEvent.click(await within(songs).findByRole('button', { name: /Encore/u }))
  await staged('demo:encore')
}
/** The device's own screen, whatever the page gets of it. */
const screenOf = (width: number, height: number): void => {
  vi.spyOn(window.screen, 'width', 'get').mockReturnValue(width)
  vi.spyOn(window.screen, 'height', 'get').mockReturnValue(height)
}
/** The browser's Back, once the page has heard of it. */
const browserBack = async (): Promise<void> => {
  const heard = new Promise((resolve) =>
    window.addEventListener('popstate', resolve, { once: true }),
  )
  window.history.back()
  await heard
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
  window.history.replaceState({}, '', '/')
  setKaraokeZen(false)
  viewport.phone = false
  viewport.touch = false
  waits.held.clear()
  waits.reached.clear()
  rail.pick = null
  playlist.sing = null
  stage.up = null
})

describe('a song picked while an address brings another', () => {
  it('stays when the list a link waits for comes after it', async () => {
    const listCame = hold('list')
    open('/karaoke-night?session=demo%3Aopener')
    await reached('list')
    await pickMine()

    await listCame()

    expect(onStage()).toBe('mine')
    expect(window.location.search).toBe('?session=mine')
  })

  it("stays when a link's song has its lyrics after it", async () => {
    const lyricsCame = hold('lyrics')
    open('/karaoke-night?session=demo%3Aopener')
    await reached('lyrics')
    await pickMine()

    await lyricsCame()

    expect(onStage()).toBe('mine')
  })

  it("stays when a song of the visitor's own has its files after it", async () => {
    const filesCame = hold('files')
    const page = open('/karaoke-night?session=another-of-mine')
    await reached('files')
    await tapEncore(page)

    await filesCame()

    expect(onStage()).toBe('demo:encore')
    expect(window.location.search).toContain('session=demo%3Aencore')
  })

  it('stays in the address too, which names no other song beside it', async () => {
    const listCame = hold('list')
    open('/karaoke-night?song=opener')
    await reached('list')
    await pickMine()

    await listCame()

    expect(window.location.search).toBe('?session=mine')
  })

  it('stays in the address when the one a link names turns out to be deleted', async () => {
    const storeCame = hold('store')
    const page = open('/karaoke-night?session=deleted')
    await reached('store')
    await tapEncore(page)

    await storeCame()

    expect(onStage()).toBe('demo:encore')
    expect(window.location.search).toContain('session=demo%3Aencore')
  })

  it('stays when the browser went Back to another first', async () => {
    const page = open('/karaoke-night?session=another-of-mine')
    await staged('another-of-mine')
    await tapEncore(page)
    const filesCame = hold('files')
    await browserBack()
    await reached('files')
    await pickMine()

    await filesCame()

    expect(onStage()).toBe('mine')
  })
})

describe('the view a song comes back in', () => {
  it("is the mixer for a visitor's own song left there for an example in zen", async () => {
    const page = open('/karaoke-night')
    await pickMine()
    expect(karaokeZen()).toBe(false)
    await tapEncore(page)
    expect(karaokeZen()).toBe(true)

    await browserBack()

    await staged('mine')
    expect(karaokeZen()).toBe(false)
    // The page's doing: their next example opens in zen again.
    expect(chosenView()).toBe('zen')
    await tapEncore(page)
    expect(karaokeZen()).toBe(true)
  })

  it('changes with the song, not before it', async () => {
    const page = open('/karaoke-night')
    await pickMine()
    await tapEncore(page)
    const filesCame = hold('files')

    await browserBack()
    await reached('files')
    expect(onStage()).toBe('demo:encore')
    expect(karaokeZen()).toBe(true)

    await filesCame()
    await staged('mine')
    expect(karaokeZen()).toBe(false)
  })

  it('leaves on a zen the visitor turned on themselves', async () => {
    const page = open('/karaoke-night')
    await pickMine()
    setKaraokeZen(true)
    await tapEncore(page)

    await browserBack()

    await staged('mine')
    expect(karaokeZen()).toBe(true)
  })

  it('is zen for any spelling of it, and still no choice of theirs', async () => {
    const page = open('/karaoke-night?session=demo%3Aopener&zen')
    await staged('demo:opener')
    stage.up?.onExit()
    await staged(undefined)
    rememberView('mixer')
    await tapEncore(page)
    expect(karaokeZen()).toBe(false)

    // Past the page with its songs, to the example a link opened in zen.
    await browserBack()
    await staged(undefined)
    await browserBack()

    await staged('demo:opener')
    expect(karaokeZen()).toBe(true)
    expect(chosenView()).toBe('mixer')
  })

  it("leads Back to the songs for an own song picked in an example's zen, after a refresh too", async () => {
    const page = open('/karaoke-night')
    await tapEncore(page)
    stage.up?.onSong(MINE)
    await staged('mine')
    expect(stage.up?.song.zenFirst).toBe(true)

    cleanup()
    setKaraokeZen(false)
    render(() => <KaraokeNightApp />)

    await staged('mine')
    expect(karaokeZen()).toBe(true)
    expect(stage.up?.song.zenFirst).toBe(true)
  })

  it("leads Back to the mixer for one picked after they had been there, as the example's own does", async () => {
    const page = open('/karaoke-night')
    await tapEncore(page)
    setKaraokeZen(false)
    setKaraokeZen(true)

    stage.up?.onSong(MINE)
    await staged('mine')

    expect(stage.up?.song.zenFirst).toBe(false)
  })

  it("leads Back to the mixer on a computer for a playlist's song that follows an example", async () => {
    const page = open('/karaoke-night')
    await tapEncore(page)

    playlist.sing!(MINE)
    await staged('mine')

    expect(karaokeZen()).toBe(true)
    expect(stage.up?.song.zenFirst).toBe(false)
  })

  it('goes with an own song that a refresh brought back in it', async () => {
    open('/karaoke-night?session=another-of-mine&zen=1')
    await staged('another-of-mine')
    expect(karaokeZen()).toBe(true)

    stage.up?.onExit()
    await staged(undefined)
    expect(karaokeZen()).toBe(false)
    expect(window.location.search).toBe('')

    await pickMine()
    expect(karaokeZen()).toBe(false)
    expect(chosenView()).toBe('zen')
  })

  it("is the mixer for an own song picked while an example's zen waits for it", async () => {
    const listCame = hold('list')
    open('/karaoke-night?session=demo%3Aopener&zen=1')
    await reached('list')
    await pickMine()
    expect(karaokeZen()).toBe(false)
    expect(window.location.search).toBe('?session=mine')

    // The example is where it was, in its zen.
    await listCame()
    await browserBack()
    await staged('demo:opener')
    expect(karaokeZen()).toBe(true)
  })

  it("is the mixer for a playlist's song too, and still no choice of theirs", async () => {
    hold('list')
    open('/karaoke-night?session=demo%3Aopener&zen=1')
    await reached('list')
    await waitFor(() => expect(playlist.sing).not.toBeNull())

    playlist.sing!(MINE)
    await staged('mine')

    expect(karaokeZen()).toBe(false)
    expect(chosenView()).toBe('zen')
    expect(window.location.search).toBe('?session=mine')
  })

  it('is left alone on a phone, which has the one', async () => {
    viewport.phone = true
    viewport.touch = true
    screenOf(390, 844)
    const page = open('/karaoke-night')
    await tapEncore(page)
    expect(karaokeZen()).toBe(false)
    expect(stage.up?.song.zenFirst).toBe(false)
    expect(window.location.search).not.toContain('zen')
    stage.up?.onExit()
    await staged(undefined)

    // An address from a computer's history, or a link sent from one.
    window.history.pushState({}, '', '?session=demo%3Aopener&zen=1')
    window.history.pushState({}, '', '?')
    await browserBack()

    await staged('demo:opener')
    expect(karaokeZen()).toBe(false)
    expect(stage.up?.song.zenFirst).toBe(false)
  })

  it('is left alone by an address with zen=1 on a phone held on its side', async () => {
    viewport.phone = true
    viewport.touch = true
    screenOf(844, 390)

    open('/karaoke-night?song=opener&zen=1')
    await staged('demo:opener')

    expect(karaokeZen()).toBe(false)
    expect(stage.up?.song.zenFirst).toBe(false)
  })
})

// A tablet: a touch screen too big for the phone's stage. Every song opens in
// the lyrics there, a visitor's own too, until they have gone to the mixer.
describe('a tablet, and what a song opens in', () => {
  beforeEach(() => {
    viewport.touch = true
  })

  it('is the lyrics for a song of their own, whose Back leads to the songs', async () => {
    open('/karaoke-night')
    await pickMine()

    expect(karaokeZen()).toBe(true)
    expect(stage.up?.song.zenFirst).toBe(true)
    // A refresh, or a copy of the address, keeps the view.
    expect(window.location.search).toBe('?session=mine&zen=1')
    expect(chosenView()).toBe('zen')

    stage.up?.onExit()
    await staged(undefined)
    expect(karaokeZen()).toBe(false)
    expect(window.location.search).toBe('')
  })

  it('is the mixer once they have gone to it, for whatever they sing next', async () => {
    const page = open('/karaoke-night')
    await pickMine()
    setKaraokeZen(false)
    expect(window.location.search).toBe('?session=mine')
    stage.up?.onExit()
    await staged(undefined)

    await pickMine()
    expect(karaokeZen()).toBe(false)
    expect(stage.up?.song.zenFirst).toBe(false)
    stage.up?.onExit()
    await staged(undefined)
    await tapEncore(page)
    expect(karaokeZen()).toBe(false)
  })

  it.each(['?session=mine', '?session=demo%3Aopener', '?song=opener'])(
    'is the lyrics for a link that names no view: %s',
    async (search) => {
      open(`/karaoke-night${search}`)
      await waitFor(() => expect(stage.up).not.toBeNull())

      expect(karaokeZen()).toBe(true)
      expect(stage.up?.song.zenFirst).toBe(true)
      expect(chosenView()).toBe('zen')
    },
  )

  it('is the mixer for a refresh of a song they took there', async () => {
    rememberView('mixer')
    open('/karaoke-night?session=mine')
    await staged('mine')

    expect(karaokeZen()).toBe(false)
    expect(stage.up?.song.zenFirst).toBe(false)
  })

  it("stays the lyrics for a playlist's next song, whose Back leads to the songs too", async () => {
    open('/karaoke-night')
    await waitFor(() => expect(playlist.sing).not.toBeNull())
    playlist.sing!(MINE)
    await staged('mine')
    expect(karaokeZen()).toBe(true)

    playlist.sing!({ ...MINE, sessionId: 'mine-too' })
    await staged('mine-too')

    expect(karaokeZen()).toBe(true)
    expect(stage.up?.song.zenFirst).toBe(true)
  })

  it("leads a playlist's next song Back to the mixer once they have been there", async () => {
    open('/karaoke-night')
    await waitFor(() => expect(playlist.sing).not.toBeNull())
    playlist.sing!(MINE)
    await staged('mine')
    setKaraokeZen(false)
    setKaraokeZen(true)

    playlist.sing!({ ...MINE, sessionId: 'mine-too' })
    await staged('mine-too')

    expect(karaokeZen()).toBe(true)
    expect(stage.up?.song.zenFirst).toBe(false)
  })

  it('is no business of an empty stage: a link with no song leaves the view alone', () => {
    open('/karaoke-night')

    expect(karaokeZen()).toBe(false)
    expect(window.location.search).toBe('')
  })
})

// Held upright it is as narrow as a phone and has the phone's stage, but a turn
// on its side takes that away. So its songs open as on any other tablet, and
// the lyrics are there before the turn: put up in answer to it they would come
// a moment late, with the mixer on screen in between.
describe('a small tablet held upright, and what a song opens in', () => {
  beforeEach(() => {
    viewport.phone = true
    viewport.touch = true
    screenOf(744, 1133)
  })

  it('is the lyrics for a song of their own, whose Back leads to the songs', async () => {
    open('/karaoke-night')
    await pickMine()

    expect(karaokeZen()).toBe(true)
    expect(stage.up?.song.zenFirst).toBe(true)
    expect(window.location.search).toBe('?session=mine&zen=1')
    // The page's doing, and no choice of theirs.
    expect(chosenView()).toBe('zen')

    stage.up?.onExit()
    await staged(undefined)
    expect(karaokeZen()).toBe(false)
    expect(window.location.search).toBe('')
  })

  it('is the lyrics for an example, and for one that follows it', async () => {
    const page = open('/karaoke-night')
    await tapEncore(page)
    expect(karaokeZen()).toBe(true)
    expect(stage.up?.song.zenFirst).toBe(true)

    await pickMine()
    expect(karaokeZen()).toBe(true)
    expect(stage.up?.song.zenFirst).toBe(true)
  })

  it.each(['?session=mine', '?session=demo%3Aopener&zen=1', '?song=opener'])(
    'is the lyrics for a link: %s',
    async (search) => {
      open(`/karaoke-night${search}`)
      await waitFor(() => expect(stage.up).not.toBeNull())

      expect(karaokeZen()).toBe(true)
      expect(stage.up?.song.zenFirst).toBe(true)
    },
  )

  it("is the lyrics when the browser's Back brings the song again", async () => {
    open('/karaoke-night')
    await pickMine()
    stage.up?.onExit()
    await staged(undefined)
    expect(karaokeZen()).toBe(false)

    await browserBack()
    await staged('mine')

    expect(karaokeZen()).toBe(true)
    expect(stage.up?.song.zenFirst).toBe(true)
  })

  it('is the mixer once they have gone to it on its side', async () => {
    rememberView('mixer')
    open('/karaoke-night')
    await pickMine()

    expect(karaokeZen()).toBe(false)
    expect(stage.up?.song.zenFirst).toBe(false)
  })
})
