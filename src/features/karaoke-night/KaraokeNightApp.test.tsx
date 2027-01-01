// ============================================================
// Karaoke Night shell background integration tests
// ============================================================

import { cleanup, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { matchVoiceCommand } from '@/features/voice-control/command-grammar'
import { activeVoiceCommands } from '@/features/voice-control/voice-command-registry'
import type * as GuideFunnelModule from '@/lib/guide-funnel'
import type * as ViewportModule from '@/lib/use-viewport'
import { karaokeZen, setKaraokeZen } from '@/stores/ui-store'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'
import { KARAOKE_TOUR_OFFER_KEY } from './karaoke-tour-offer'
import { KaraokeNightApp } from './KaraokeNightApp'
import type { KaraokeSong } from './KaraokeRailPanels'
import { setPickedSong } from './picked-song'
import { answerSignUpAsk, formAsked } from './sign-up-ask'
import type { KaraokeTourAsk } from './start-karaoke-tour'
import { forgetVerses, keepVerse } from './verse-best'

interface StageGiven {
  song: KaraokeSong
  onExit: () => void
  onSong: (song: KaraokeSong) => void
}

const viewport = vi.hoisted(() => ({ narrow: false }))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<typeof ViewportModule>()),
  isNarrow: () => viewport.narrow,
  isPhoneStage: () => viewport.narrow,
}))

// No demo unless a test puts one in; a demo given is a playable one. Its
// lyrics are written at once, unless a test holds them up.
const demo = vi.hoisted(() => ({
  songs: [] as unknown[],
  /** The list, once a test lets it arrive; at once without one. */
  list: null as Promise<void> | null,
  held: null as Map<string, () => void> | null,
}))
vi.mock('./demo-song', () => ({
  demoIsPlayable: (song: unknown) => song !== null && song !== undefined,
  demoSessionId: (slug: string) => `demo:${slug}`,
  isDemoSessionId: (id: string) => id.startsWith('demo:'),
  loadDemoSongs: async () => {
    if (demo.list !== null) await demo.list
    return demo.songs
  },
  seedDemoLyrics: async ({ slug }: { slug: string }) =>
    new Promise<void>((resolve) => {
      if (demo.held === null) resolve()
      else demo.held.set(slug, resolve)
    }),
}))
// A song link's own way to its song reads the visitor's library.
vi.mock('./stage-example-link', () => ({
  exampleSongFromLink: async ({ slug }: { slug: string }) =>
    Promise.resolve({ sessionId: `demo:${slug}`, title: slug, stems: {} }),
}))

// What the page counted once a visit, and what an earlier page of it had.
const counted = vi.hoisted(() => ({
  once: vi.fn<(event: string) => void>(),
  every: vi.fn<(event: string) => void>(),
  before: new Set<string>(),
}))
vi.mock('./funnel', () => ({
  trackKaraoke: counted.every,
  trackKaraokeSessionOnce: counted.once,
  sentThisSession: (event: string) => counted.before.has(event),
}))
// jsdom loads no audio, so it never knows how long a song is.
vi.mock('@/lib/audio-duration', () => ({
  audioDurationSecs: async () => Promise.resolve(180),
}))
vi.mock('./KaraokeAccount', () => ({ KaraokeAccount: () => null }))
vi.mock('./KaraokeNightRuntime', () => ({ KaraokeNightRuntime: () => null }))
// The visitor's own songs: here, a way to pick one.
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
// The stage itself is KaraokeStageHost.test.tsx's: here, what it was given.
const stage = vi.hoisted(() => ({ given: null as StageGiven | null }))
vi.mock('./KaraokeStageHost', () => ({
  KaraokeStageHost: (props: StageGiven) => {
    // Kept whole: its getters read the song as it is when a test asks.
    // eslint-disable-next-line solid/reactivity
    stage.given = props
    return null
  },
}))

// Merc's tour itself (the coach, the steps) is start-karaoke-tour.ts's.
const tour = vi.hoisted(() => ({
  start: vi.fn(async (_ask: KaraokeTourAsk) => undefined),
}))
vi.mock('./start-karaoke-tour', () => ({ startKaraokeTour: tour.start }))

const funnel = vi.hoisted(() => ({ trackTour: vi.fn() }))
vi.mock('@/lib/guide-funnel', async (importOriginal) => ({
  ...(await importOriginal<typeof GuideFunnelModule>()),
  trackTour: funnel.trackTour,
}))

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.history.replaceState({}, '', '/')
  setKaraokeZen(false)
  viewport.narrow = false
  demo.songs = []
  demo.list = null
  demo.held = null
  rail.pick = null
  stage.given = null
  tour.start.mockClear()
  funnel.trackTour.mockClear()
  counted.once.mockClear()
  counted.every.mockClear()
  counted.before.clear()
  forgetVerses()
})

describe('KaraokeNightApp background integration', () => {
  it('paints the free fallback through shared focal-point variables', () => {
    const { container } = render(() => <KaraokeNightApp />)
    const app = container.querySelector<HTMLElement>('.kn-app')
    expect(app).not.toBeNull()
    expect(app!.style.getPropertyValue('--mp-stage-image')).toContain(
      '/karaoke-night-stage.webp',
    )
    expect(app!.style.getPropertyValue('--mp-stage-position')).toBe('50% 50%')
    expect(
      screen.getByRole('button', { name: 'Choose karaoke stage background' }),
    ).toBeInTheDocument()
  })
})

// ============================================================
// A room you can leave by voice
// ============================================================
//
// Reported from a device retest: on this page voice offered Mercury Sing's
// commands and "what can I say", and nothing else. The tab set that carries
// "go home" belongs to the app shell, which this document is not — so a
// singer with the phone across the room could get here by voice and then
// had no phrase that got them out again.

describe('KaraokeNightApp voice navigation', () => {
  it('registers a spoken way back into the app', () => {
    render(() => <KaraokeNightApp />)

    const ids = new Set(activeVoiceCommands().map((command) => command.id))
    expect(ids).toContain('nav.leave.home')
    expect(ids).toContain('nav.leave.singing')
    expect(ids).toContain('nav.leave.karaoke')
    // The set it used to be registered beside, still there.
    expect(ids).toContain('nav.voiceHelp')
  })

  it('answers the phrases a singer would actually say', () => {
    render(() => <KaraokeNightApp />)

    for (const utterance of ['go home', 'back to the studio', 'go to singing'])
      expect(
        matchVoiceCommand(utterance, activeVoiceCommands()),
        utterance,
      ).not.toBeNull()
  })
})

// ============================================================
// Link parameters: zen=1 and an unknown song (REQ-SKL-012, REQ-SKL-013)
// ============================================================

describe('a song added with the plus, on an iPhone', () => {
  it('signs in on the page, where the song stays', async () => {
    const leave = actAsIphone()
    const song = new File(['x'], 'Night Tram.mp3', { type: 'audio/mpeg' })
    // jsdom has none, and the dialog reads the song to know it again.
    song.arrayBuffer = async () => Promise.resolve(new ArrayBuffer(1))
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    render(() => <KaraokeNightApp />)
    fireEvent.click(screen.getAllByTestId('night-add-music')[0])
    fireEvent.change(
      await screen.findByTestId('night-music-file', {}, { timeout: 5_000 }),
      {
        target: { files: [song] },
      },
    )
    // The dialog loads its choices first, which takes a busy machine a while.
    await screen.findByTestId('song-needs-server', {}, { timeout: 5_000 })
    const dialog = within(screen.getByRole('dialog'))
    fireEvent.click(dialog.getByRole('button', { name: 'Sign in' }))
    expect(formAsked()).toBe('login')
    expect(open).not.toHaveBeenCalled()
    answerSignUpAsk()
    open.mockRestore()
    leave()
  })
})

describe('KaraokeNightApp link parameters', () => {
  it('opens the zen stage on a desktop for zen=1', () => {
    window.history.replaceState({}, '', '/karaoke-night?zen=1')
    render(() => <KaraokeNightApp />)
    expect(karaokeZen()).toBe(true)
  })

  it('changes nothing on a phone, which is always zen', () => {
    viewport.narrow = true
    window.history.replaceState({}, '', '/karaoke-night?zen=1')
    render(() => <KaraokeNightApp />)
    expect(karaokeZen()).toBe(false)
  })

  it('leaves zen off without the parameter', () => {
    window.history.replaceState({}, '', '/karaoke-night')
    render(() => <KaraokeNightApp />)
    expect(karaokeZen()).toBe(false)
  })

  it('takes zen=1 out of the address when the visitor leaves zen', () => {
    window.history.replaceState({}, '', '/karaoke-night?song=josephine&zen=1')
    render(() => <KaraokeNightApp />)
    expect(window.location.search).toContain('zen=1')

    setKaraokeZen(false)

    expect(window.location.search).not.toContain('zen')
  })

  it('drops a song nobody published and opens the page as usual', async () => {
    window.history.replaceState({}, '', '/karaoke-night?song=not-a-song&zen=1')
    render(() => <KaraokeNightApp />)

    await waitFor(() => expect(window.location.search).toBe('?zen=1'))
    expect(
      screen.getByRole('heading', { name: 'Your stage is set' }),
    ).toBeInTheDocument()
  })
})

// ============================================================
// Merc's tour: an ad's ?tour=first, and a first visit's chip (R23)
// ============================================================
//
// `?tour=first` starts the tour, and goes from the address with the launch's
// other one-shot params. A first visit to an empty stage is offered the tour
// once, by a chip under the top bar, which goes once a song is on stage.
// Neither runs on the vocal remover's landing, which shares this entry. The
// tour and the coach load with import() (start-karaoke-tour.ts, mocked here).

const DEMO = {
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

/** Long enough for a lazy chunk the page asked for to have arrived. */
const settle = async (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 100))

describe("KaraokeNightApp and Merc's tour", () => {
  it('starts the tour from ?tour=first and drops the parameter', async () => {
    window.history.replaceState({}, '', '/karaoke?tour=first&zen=1')
    render(() => <KaraokeNightApp />)

    await waitFor(() => expect(tour.start).toHaveBeenCalledTimes(1))
    // An ad's landing waits for the consent bar (start-karaoke-tour.ts).
    expect(tour.start).toHaveBeenCalledWith(
      expect.objectContaining({ afterConsent: true }),
    )
    expect(window.location.search).toBe('?zen=1')
    await settle()
    expect(screen.queryByTestId('tour-chip')).toBeNull()
  })

  it('offers the tour once on a first visit', async () => {
    window.history.replaceState({}, '', '/karaoke-night')
    render(() => <KaraokeNightApp />)

    expect(await screen.findByTestId('tour-chip')).toBeInTheDocument()
    expect(localStorage.getItem(KARAOKE_TOUR_OFFER_KEY)).toBe('true')
    expect(funnel.trackTour).toHaveBeenCalledWith('tour_offer', 'karaoke-night')
    expect(tour.start).not.toHaveBeenCalled()

    cleanup()
    render(() => <KaraokeNightApp />)
    await settle()
    expect(screen.queryByTestId('tour-chip')).toBeNull()
    expect(funnel.trackTour).toHaveBeenCalledTimes(1)
  })

  it('puts the chip away while a picked song waits for our servers', async () => {
    window.history.replaceState({}, '', '/karaoke-night')
    render(() => <KaraokeNightApp />)
    expect(await screen.findByTestId('tour-chip')).toBeInTheDocument()

    setPickedSong(new File(['x'], 'Night Tram.mp3'))
    expect(screen.queryByTestId('tour-chip')).toBeNull()
    setPickedSong(null)
  })

  it('starts the tour from the chip at once, and puts the chip away', async () => {
    window.history.replaceState({}, '', '/karaoke-night')
    render(() => <KaraokeNightApp />)

    fireEvent.click(
      await screen.findByRole('button', { name: 'Sing the demo with Merc' }),
    )

    await waitFor(() => expect(tour.start).toHaveBeenCalledTimes(1))
    // The visitor asked: no wait for the consent bar.
    expect(tour.start).toHaveBeenCalledWith(
      expect.objectContaining({ afterConsent: false }),
    )
    expect(screen.queryByTestId('tour-chip')).toBeNull()
  })

  it("asks the chip's tour whether a song went on stage while it loaded", async () => {
    demo.songs = [DEMO]
    window.history.replaceState({}, '', '/karaoke-night')
    const { container } = render(() => <KaraokeNightApp />)
    fireEvent.click(
      await screen.findByRole('button', { name: 'Sing the demo with Merc' }),
    )
    await waitFor(() => expect(tour.start).toHaveBeenCalledTimes(1))
    const { stillWanted } = tour.start.mock.lastCall![0]
    expect(stillWanted?.()).toBe(true)

    const hero = container.querySelector<HTMLElement>('.kn-hero')!
    fireEvent.click(
      within(hero).getByRole('button', { name: 'Sing this song' }),
    )
    await waitFor(() => expect(stage.given).not.toBeNull())

    expect(stillWanted?.()).toBe(false)
  })

  it('offers the chip again when the tour does not load, with nothing unhandled', async () => {
    tour.start.mockRejectedValueOnce(new Error('chunk'))
    window.history.replaceState({}, '', '/karaoke-night')
    render(() => <KaraokeNightApp />)

    fireEvent.click(
      await screen.findByRole('button', { name: 'Sing the demo with Merc' }),
    )

    await waitFor(() => expect(tour.start).toHaveBeenCalledTimes(1))
    expect(await screen.findByTestId('tour-chip')).toBeInTheDocument()
  })

  it('hands the offer back when the tour does not load, so the next visit offers it again', async () => {
    tour.start.mockRejectedValueOnce(new Error('chunk'))
    window.history.replaceState({}, '', '/karaoke-night')
    render(() => <KaraokeNightApp />)
    fireEvent.click(
      await screen.findByRole('button', { name: 'Sing the demo with Merc' }),
    )
    await waitFor(() => expect(tour.start).toHaveBeenCalledTimes(1))
    await screen.findByTestId('tour-chip')

    // The chip back on this visit is the same offer: not spent or reported
    // again as it shows.
    expect(localStorage.getItem(KARAOKE_TOUR_OFFER_KEY)).toBeNull()
    expect(funnel.trackTour).toHaveBeenCalledExactlyOnceWith(
      'tour_offer',
      'karaoke-night',
    )

    cleanup()
    render(() => <KaraokeNightApp />)
    expect(await screen.findByTestId('tour-chip')).toBeInTheDocument()
    expect(localStorage.getItem(KARAOKE_TOUR_OFFER_KEY)).toBe('true')
  })

  it('spends a handed-back offer on Not now', async () => {
    tour.start.mockRejectedValueOnce(new Error('chunk'))
    window.history.replaceState({}, '', '/karaoke-night')
    render(() => <KaraokeNightApp />)
    fireEvent.click(
      await screen.findByRole('button', { name: 'Sing the demo with Merc' }),
    )
    await waitFor(() => expect(tour.start).toHaveBeenCalledTimes(1))
    await screen.findByTestId('tour-chip')

    fireEvent.click(screen.getByRole('button', { name: 'Not now' }))

    expect(screen.queryByTestId('tour-chip')).toBeNull()
    expect(localStorage.getItem(KARAOKE_TOUR_OFFER_KEY)).toBe('true')
  })

  it("leaves an ad's landing as it was when the tour does not load", async () => {
    tour.start.mockRejectedValueOnce(new Error('chunk'))
    window.history.replaceState({}, '', '/karaoke?tour=first')
    render(() => <KaraokeNightApp />)

    await waitFor(() => expect(tour.start).toHaveBeenCalledTimes(1))
    await settle()
    expect(window.location.search).toBe('')
  })

  it('puts the chip away for Not now, and starts nothing', async () => {
    window.history.replaceState({}, '', '/karaoke-night')
    render(() => <KaraokeNightApp />)

    fireEvent.click(await screen.findByRole('button', { name: 'Not now' }))

    expect(screen.queryByTestId('tour-chip')).toBeNull()
    await settle()
    expect(tour.start).not.toHaveBeenCalled()
  })

  it('takes the chip away once a song is on stage', async () => {
    demo.songs = [DEMO]
    window.history.replaceState({}, '', '/karaoke-night')
    const { container } = render(() => <KaraokeNightApp />)
    await screen.findByTestId('tour-chip')

    const hero = container.querySelector<HTMLElement>('.kn-hero')
    fireEvent.click(
      within(hero as HTMLElement).getByRole('button', {
        name: 'Sing this song',
      }),
    )

    await waitFor(() => expect(screen.queryByTestId('tour-chip')).toBeNull())
    expect(tour.start).not.toHaveBeenCalled()
  })

  it('offers nothing to a link that names a song', async () => {
    // A link is somebody sending a song: the stage is about to be taken.
    window.history.replaceState({}, '', '/karaoke-night?song=not-a-song')
    render(() => <KaraokeNightApp />)

    await settle()
    expect(screen.queryByTestId('tour-chip')).toBeNull()
    // Nothing was offered, so nothing is spent.
    expect(localStorage.getItem(KARAOKE_TOUR_OFFER_KEY)).toBeNull()
  })

  it('sings its first song for a link from the plan, once, and offers no tour over it', async () => {
    demo.songs = [DEMO, { ...DEMO, slug: 'encore', title: 'Encore' }]
    window.history.replaceState({}, '', '/karaoke-night?sing=1')
    render(() => <KaraokeNightApp />)

    await waitFor(() => expect(stage.given).not.toBeNull())
    const { song } = stage.given as unknown as StageGiven
    expect(song.sessionId).toBe('demo:opener')
    expect(song.askMic).toBe(true)
    // A refresh finds the song on the stage, not the link that put it there.
    expect(window.location.search).toContain('session=demo')
    expect(window.location.search).not.toContain('sing')
    await settle()
    expect(screen.queryByTestId('tour-chip')).toBeNull()
    expect(localStorage.getItem(KARAOKE_TOUR_OFFER_KEY)).toBeNull()
  })

  it('leaves a song picked before the list came where it is', async () => {
    demo.songs = [DEMO]
    let arrive!: () => void
    demo.list = new Promise((resolve) => {
      arrive = resolve
    })
    window.history.replaceState({}, '', '/karaoke-night?sing=1')
    render(() => <KaraokeNightApp />)
    await waitFor(() => expect(rail.pick).not.toBeNull())
    rail.pick?.({ sessionId: 'own-song', title: 'Mine', stems: { vocal: 'v' } })
    await waitFor(() => expect(stage.given).not.toBeNull())

    arrive()
    await settle()

    expect(stage.given?.song.sessionId).toBe('own-song')
    expect(counted.every).not.toHaveBeenCalled()
  })

  describe('while the lyrics of that song are being written', () => {
    const starts = (): string[] =>
      counted.every.mock.calls
        .map(([event]) => event)
        .filter((event) => event === 'karaoke_demo_start')
    const staged = (): string | undefined => stage.given?.song.sessionId

    /** The page from the plan's link, its first song on its way. */
    async function open(): Promise<HTMLElement> {
      demo.songs = [DEMO, { ...DEMO, slug: 'encore', title: 'Encore' }]
      demo.held = new Map()
      window.history.replaceState({}, '', '/karaoke-night?sing=1')
      const { container } = render(() => <KaraokeNightApp />)
      await waitFor(() => expect(demo.held?.has('opener')).toBe(true))
      return container
    }

    it('gives way to another song the visitor picks', async () => {
      await open()
      const link = demo.held!.get('opener')!
      fireEvent.click(screen.getByRole('button', { name: /Encore/ }))
      demo.held!.get('encore')!()
      await waitFor(() => expect(staged()).toBe('demo:encore'))

      link()
      await settle()

      expect(staged()).toBe('demo:encore')
      expect(window.location.search).toContain('demo%3Aencore')
      expect(starts()).toHaveLength(1)
    })

    it('stages the song once when the visitor taps the same one', async () => {
      const container = await open()
      const link = demo.held!.get('opener')!
      const hero = container.querySelector<HTMLElement>('.kn-hero')!
      fireEvent.click(
        within(hero).getByRole('button', { name: 'Sing this song' }),
      )
      link()
      await settle()
      expect(stage.given).toBeNull()

      demo.held!.get('opener')!()
      await waitFor(() => expect(staged()).toBe('demo:opener'))
      expect(starts()).toHaveLength(1)
    })
  })

  it('stays the page it is for that link while no song is offered', async () => {
    window.history.replaceState({}, '', '/karaoke-night?sing=1')
    render(() => <KaraokeNightApp />)

    await waitFor(() => expect(window.location.search).toBe(''))
    await settle()
    expect(stage.given).toBeNull()
    expect(screen.getByRole('heading', { level: 1 })).toBeVisible()
  })

  it("runs no tour on the vocal remover's page, and drops its parameter", async () => {
    window.history.replaceState({}, '', '/vocal-remover?tour=first')
    render(() => <KaraokeNightApp />)

    await waitFor(() => expect(window.location.search).toBe(''))
    await settle()
    expect(tour.start).not.toHaveBeenCalled()
    expect(screen.queryByTestId('tour-chip')).toBeNull()
  })

  it("names the hero's Sing this song for the tour's first stop", async () => {
    demo.songs = [DEMO]
    const { container } = render(() => <KaraokeNightApp />)

    const hero = container.querySelector<HTMLElement>('.kn-hero')
    const sing = await within(hero as HTMLElement).findByRole('button', {
      name: 'Sing this song',
    })
    expect(sing).toHaveAttribute('data-tour', 'karaoke.demo')
    // The rail's opener has a button by the same name; only the hero's is
    // the stop's, so the ring has one place to go.
    expect(
      container.querySelectorAll('[data-tour="karaoke.demo"]'),
    ).toHaveLength(1)
  })

  it("names the folded rail's Add a song for the tour's last stop", () => {
    localStorage.setItem('pitchperfect_kn_rail_collapsed', 'true')
    const { container } = render(() => <KaraokeNightApp />)

    expect(screen.getByTitle('Add a song')).toHaveAttribute(
      'data-tour',
      'karaoke.own-song',
    )
    // Stacked over the stage (a phone, a tablet held upright), the folded
    // rail is this one button, and the way to Add a song.
    expect(container.querySelector('.kn-rail-burger')).toHaveAttribute(
      'data-tour',
      'karaoke.own-song',
    )
  })

  it("starts no ad's tour over a song that went on stage before the bar was answered", async () => {
    demo.songs = [DEMO]
    window.history.replaceState({}, '', '/karaoke?tour=first')
    const { container } = render(() => <KaraokeNightApp />)
    await waitFor(() => expect(tour.start).toHaveBeenCalledTimes(1))
    const [{ stillWanted }] = tour.start.mock.calls[0] as unknown as [
      { stillWanted: () => boolean },
    ]
    expect(stillWanted()).toBe(true)

    fireEvent.click(
      within(container.querySelector('.kn-hero') as HTMLElement).getByRole(
        'button',
        { name: 'Sing this song' },
      ),
    )
    await waitFor(() => expect(stage.given).not.toBeNull())

    expect(stillWanted()).toBe(false)
  })
})

// A landing's questions (its prelude keeps them, EntryFaq) stand between the
// stage and the footer, so the footer still closes the page: kept after
// #root, they drew under it.
// ============================================================
// An example tapped on the page: the question, and the view it opens in
// ============================================================
//
// A phone always draws the zen stage. A computer opened the whole mixer, a
// lot to meet on a first visit, so an example opens in zen there too until
// the visitor has gone to the mixer (karaoke-view.ts). A link still opens in
// the view it names.

describe('KaraokeNightApp and an example tapped on the page', () => {
  /** Taps the hero's button and returns the song the stage was given. */
  async function sing(container: HTMLElement): Promise<StageGiven> {
    stage.given = null
    const hero = await waitFor(() => {
      const found = container.querySelector<HTMLElement>('.kn-hero')
      expect(found).not.toBeNull()
      return found as HTMLElement
    })
    fireEvent.click(
      await within(hero).findByRole('button', { name: 'Sing this song' }),
    )
    await waitFor(() => expect(stage.given).not.toBeNull())
    return stage.given as unknown as StageGiven
  }

  function open(): HTMLElement {
    demo.songs = [DEMO]
    window.history.replaceState({}, '', '/karaoke-night')
    return render(() => <KaraokeNightApp />).container
  }

  it('asks for the microphone, in zen on a computer', async () => {
    const { song } = await sing(open())

    expect(song.askMic).toBe(true)
    expect(song.zenFirst).toBe(true)
    expect(karaokeZen()).toBe(true)
    // A refresh, or a copy of the address, keeps the view.
    expect(window.location.search).toBe('?session=demo%3Aopener&zen=1')
  })

  it('asks on a phone too, which is in zen whatever the page says', async () => {
    viewport.narrow = true
    const { song } = await sing(open())

    expect(song.askMic).toBe(true)
    expect(song.zenFirst).toBe(false)
    expect(karaokeZen()).toBe(false)
    expect(window.location.search).toBe('?session=demo%3Aopener')
  })

  it("opens a visitor's next example in the mixer once they have gone to it", async () => {
    const container = open()
    const { onExit } = await sing(container)
    setKaraokeZen(false)
    expect(window.location.search).toBe('?session=demo%3Aopener')
    onExit()

    const { song } = await sing(container)
    expect(song.zenFirst).toBe(false)
    expect(song.askMic).toBe(true)
    expect(karaokeZen()).toBe(false)
  })

  it('and in zen again once they have pressed Zen', async () => {
    const container = open()
    const first = await sing(container)
    setKaraokeZen(false)
    setKaraokeZen(true)
    first.onExit()

    // Theirs now, not the page's to take away.
    expect(karaokeZen()).toBe(true)
    expect((await sing(container)).song.zenFirst).toBe(true)
  })

  it('takes the zen it switched on away with the stage, and calls that no choice', async () => {
    const container = open()
    const { onExit } = await sing(container)
    onExit()

    // A song of the visitor's own opens in the mixer, as it always has.
    expect(karaokeZen()).toBe(false)
    expect(window.location.search).toBe('')
    expect((await sing(container)).song.zenFirst).toBe(true)
  })

  it('leaves a zen that a link asked for on when the stage goes', async () => {
    demo.songs = [DEMO]
    window.history.replaceState({}, '', '/karaoke-night?zen=1')
    const { container } = render(() => <KaraokeNightApp />)
    const { song, onExit } = await sing(container)
    expect(song.zenFirst).toBe(true)
    onExit()

    expect(karaokeZen()).toBe(true)
  })

  it('asks nothing for a song picked on the stage, whose Back leads where its did', async () => {
    const given = await sing(open())
    given.onSong({
      sessionId: 'own-song',
      title: 'Mine',
      stems: { vocal: 'v', instrumental: 'i' },
    })

    // The stage is a lazy part, and may take a moment to mount again.
    await waitFor(() => expect(stage.given?.song.sessionId).toBe('own-song'))
    expect(stage.given?.song.askMic).toBeUndefined()
    expect(stage.given?.song.zenFirst).toBe(true)
  })

  it("brings the song back in its view by the browser's Back, after the stage's own", async () => {
    const container = open()
    const { onExit } = await sing(container)
    onExit()
    expect(karaokeZen()).toBe(false)
    expect(window.location.search).toBe('')

    stage.given = null
    window.history.back()
    await waitFor(() => expect(stage.given).not.toBeNull())

    expect(window.location.search).toBe('?session=demo%3Aopener&zen=1')
    expect(karaokeZen()).toBe(true)
    expect((stage.given as unknown as StageGiven).song.zenFirst).toBe(true)
  })

  // A refresh asks for the first, a shared song the second.
  it.each(['?session=demo%3Aopener&zen=1', '?song=opener&zen=1'])(
    'leads Back to the songs from %s too, and calls that no choice of the mixer',
    async (search) => {
      demo.songs = [DEMO]
      window.history.replaceState({}, '', `/karaoke-night${search}`)
      const { container } = render(() => <KaraokeNightApp />)
      await waitFor(() => expect(stage.given).not.toBeNull())
      const { song, onExit } = stage.given as unknown as StageGiven
      expect(karaokeZen()).toBe(true)
      expect(song.zenFirst).toBe(true)

      onExit()

      // A song of the visitor's own opens in the mixer, as it always has.
      expect(karaokeZen()).toBe(false)
      expect((await sing(container)).song.zenFirst).toBe(true)
    },
  )
})

// ============================================================
// A singer who comes back: the verse they sang, to beat (verse-best.ts)
// ============================================================

describe('KaraokeNightApp and a singer who comes back', () => {
  const OTHER = { ...DEMO, slug: 'encore', title: 'Encore' }

  function open(path = '/karaoke-app'): HTMLElement {
    demo.songs = [DEMO, OTHER]
    window.history.replaceState({}, '', path)
    return render(() => <KaraokeNightApp />).container
  }
  const heading = () => screen.getByRole('heading', { level: 1 })
  const onceCounted = () => counted.once.mock.calls.map(([event]) => event)

  it('meets them with the song they sang last, and puts that one on stage', async () => {
    keepVerse('demo:encore', 62)
    open()
    // The score is there before the songs are.
    expect(heading()).toHaveTextContent('You sang 62%. Beat it?')

    expect(await screen.findByText('The Band · first verse')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Sing it again' }))

    await waitFor(() => expect(stage.given).not.toBeNull())
    const { song } = stage.given as unknown as StageGiven
    expect(song.sessionId).toBe('demo:encore')
    expect(song.askMic).toBe(true)
    expect(onceCounted()).toEqual(['karaoke_back_view', 'karaoke_back_sing'])
  })

  it('offers them no tour of a song they have sung', async () => {
    const first = open()
    expect(await within(first).findByTestId('tour-chip')).toBeVisible()
    cleanup()
    localStorage.removeItem(KARAOKE_TOUR_OFFER_KEY)

    keepVerse('demo:opener', 62)
    open()
    await settle()
    expect(screen.queryByTestId('tour-chip')).toBeNull()
    // Nothing was offered, so nothing is spent.
    expect(localStorage.getItem(KARAOKE_TOUR_OFFER_KEY)).toBeNull()
  })

  it('has the verse just sung to beat on the way back to the page, and counts no return', async () => {
    counted.before.add('karaoke_verse_scored')
    const container = open()
    expect(heading()).toHaveTextContent('A free karaoke app')
    const hero = container.querySelector<HTMLElement>('.kn-hero')!
    fireEvent.click(
      await within(hero).findByRole('button', { name: 'Sing this song' }),
    )
    await waitFor(() => expect(stage.given).not.toBeNull())

    keepVerse('demo:opener', 71)
    ;(stage.given as unknown as StageGiven).onExit()

    expect(heading()).toHaveTextContent('You sang 71%. Beat it?')
    expect(onceCounted()).toEqual([])
  })

  it.each(['?session=demo%3Aopener', '?song=opener', '?sing=1'])(
    'counts no such meeting while %s puts a song on stage',
    async (search) => {
      keepVerse('demo:opener', 62)
      demo.held = new Map()
      open(`/karaoke-app${search}`)
      await settle()
      demo.held.get('opener')?.()
      await waitFor(() => expect(stage.given).not.toBeNull())
      expect(onceCounted()).toEqual([])

      // Back on the page, there it is.
      ;(stage.given as unknown as StageGiven).onExit()
      expect(heading()).toHaveTextContent('You sang 62%')
      expect(onceCounted()).toEqual(['karaoke_back_view'])
    },
  )

  it('counts none either for a verse of a minute ago, sung from a link', async () => {
    keepVerse('demo:opener', 62)
    open('/karaoke-app?session=demo%3Aopener')
    await waitFor(() => expect(stage.given).not.toBeNull())

    keepVerse('demo:opener', 71)
    counted.before.add('karaoke_verse_scored')
    ;(stage.given as unknown as StageGiven).onExit()
    expect(heading()).toHaveTextContent('You sang 71%')
    fireEvent.click(
      await screen.findByRole('button', { name: 'Sing it again' }),
    )

    await settle()
    expect(onceCounted()).toEqual([])
  })

  it('opens as usual when no song has come to sing it with', async () => {
    keepVerse('demo:opener', 62)
    window.history.replaceState({}, '', '/karaoke-app')
    render(() => <KaraokeNightApp />)
    expect(heading()).toHaveTextContent('You sang 62%')

    await waitFor(() =>
      expect(heading()).toHaveTextContent('A free karaoke app'),
    )
    expect(screen.queryByRole('button', { name: 'Sing it again' })).toBeNull()
  })

  it('opens as usual once the song is no longer offered', async () => {
    keepVerse('demo:retired', 62)
    open()

    await waitFor(() =>
      expect(heading()).toHaveTextContent('A free karaoke app'),
    )
    expect(onceCounted()).toEqual([])
  })

  it("leaves the vocal remover's page alone, and counts nothing there", async () => {
    keepVerse('demo:opener', 62)
    open('/vocal-remover')

    await screen.findAllByRole('button', { name: 'Sing this song' })
    expect(heading()).toHaveTextContent('Vocal remover')
    expect(onceCounted()).toEqual([])
  })
})

describe("KaraokeNightApp and its landing's questions", () => {
  it('sets them above the footer, out of the prelude', () => {
    const prelude = document.createElement('div')
    prelude.className = 'entry-prelude'
    prelude.dataset.keeps = 'faq'
    prelude.innerHTML =
      '<section class="entry-prelude__faq"><h2>How do I remove the vocals from a song?</h2></section>'
    document.body.append(prelude)
    window.history.replaceState({}, '', '/vocal-remover')

    const { container } = render(() => <KaraokeNightApp />)
    const footer = container.querySelector('.kn-footer')
    const before = footer?.previousElementSibling
    const kept = prelude.querySelector('.entry-prelude__faq')
    prelude.remove()

    expect(before?.className).toBe('entry-faq')
    expect(before?.querySelector('h2')?.textContent).toBe(
      'How do I remove the vocals from a song?',
    )
    expect(before?.previousElementSibling?.classList.contains('kn-body')).toBe(
      true,
    )
    expect(kept).toBeNull()
  })
})
