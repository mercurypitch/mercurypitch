// KaraokeStageHost — standalone-stage ownership regression tests, plus the
// first-value telemetry its score callback sends, what a waiting Merc tour
// hears from it, whom it asks for the microphone, and which songs stop for a
// score after their first verse.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { answerLeaving, closeTonight, openTonight, } from '@/components/tonight/tonight-stage'
import type { CoachEventName } from '@/lib/coach-events'
import { onCoachEvent } from '@/lib/coach-events'
import { demoSessionId } from '@/lib/example-session'
import { resetFirstValueForTests } from '@/lib/first-value'
import { GUIDE_FUNNEL_STORAGE_KEY } from '@/lib/guide-funnel'
import type { StageOpening } from '@/lib/stage-opening'
import type { StageRun, StageRunCard } from '@/lib/stage-run'
import { karaokeZen, setKaraokeZen } from '@/stores/ui-store'
import type { FirstVerseCardProps } from './FirstVerse'
import type { KaraokeSong } from './KaraokeRailPanels'
import { KaraokeStageHost } from './KaraokeStageHost'
import { setMicAnswer } from './mic-ask'
import type { MicAskCardProps } from './MicAsk'
import { forgetVerses, verseToBeat } from './verse-best'

const { stemMixerSpy, askSpy, verseSpy, toastSpy, activitySpy, page } =
  vi.hoisted(() => ({
    stemMixerSpy: vi.fn(),
    askSpy: vi.fn(),
    verseSpy: vi.fn(),
    toastSpy: vi.fn(),
    activitySpy: vi.fn(async () => undefined),
    page: { playlist: false, waiting: 0, phone: false, app: false },
  }))
/** What the plus brings into the library, in order. */
const { order } = vi.hoisted(() => ({ order: [] as string[] }))
vi.mock('./seed-examples', () => ({
  seedExamplesLibrary: async () => {
    order.push('examples')
  },
}))

// The card is MicAsk.test.tsx's: here it only says it was put up, and with
// what.
vi.mock('./MicAsk', () => ({
  MicAskCard: (props: MicAskCardProps) => {
    askSpy(props)
    return <div data-testid="mic-ask" />
  },
}))
// So is the score after a verse, FirstVerse.test.tsx's.
vi.mock('./FirstVerse', () => ({
  FirstVerseCard: (props: FirstVerseCardProps) => {
    verseSpy(props)
    return <div data-testid="first-verse" />
  },
}))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: toastSpy,
}))
vi.mock('@/db/services/user-activity-service', () => ({
  recordActivity: activitySpy,
}))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isPhoneStage: () => page.phone,
}))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return page.app
  },
}))
vi.mock('@/components/LyricsUploader', () => ({ LyricsUploaderStyles: '' }))
vi.mock('@/components/StemMixer', () => ({
  StemMixer: (props: Record<string, unknown>) => {
    stemMixerSpy(props)
    const opening = (): JSX.Element => (
      <Show
        when={props.opening as ((s: StageOpening) => JSX.Element) | undefined}
      >
        {(card) => card()(stage)}
      </Show>
    )
    return (
      <div data-testid="stage-mixer">
        {/* Each of its two views draws the opening, so a change of view with
            one up draws another. */}
        <Show when={karaokeZen()} fallback={opening()}>
          {opening()}
        </Show>
        {(props.run as StageRunCard | undefined)?.card(run)}
      </div>
    )
  },
  StemMixerStyles: '',
}))
vi.mock('@/stores/karaoke-playlist-store', () => ({
  isPlaylistActive: () => page.playlist,
  waitingOnlyHere: () => page.waiting,
  stopPlaylist: vi.fn(),
}))
// The stage's own list of songs, which has any that is asked for.
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  initSessionStore: async () => {
    await Promise.resolve()
    order.push('songs')
  },
  initGroupStore: async () => {
    await Promise.resolve()
    order.push('groups')
  },
  getUvrSession: (sessionId: string) => ({
    sessionId,
    provider: 'local',
    originalFile: { name: 'A song' },
    outputs: { vocal: 'vocal.wav', instrumental: 'backing.wav' },
  }),
}))
vi.mock('@/features/stem-mixer/karaoke-playlist-runner', () => ({
  ensureSessionHydrated: async (session: unknown) => Promise.resolve(session),
}))

const [micOn, setMicOn] = createSignal(false)
const [failed, setFailed] = createSignal(false)
/** The stage the mixer hands the opening, its microphone under the test. */
const stage: StageOpening = {
  ready: () => true,
  failed,
  loadPercent: () => null,
  firstLine: () => null,
  micOn,
  micLevel: () => 0,
  openMic: async () => true,
  wake: () => undefined,
}

/** The song under way, for a card that is a stand-in here. */
const run = {} as StageRun

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  resetFirstValueForTests()
  forgetVerses()
  setMicAnswer(null)
  setMicOn(false)
  setFailed(false)
  setKaraokeZen(false)
  page.playlist = false
  page.waiting = 0
  page.phone = false
  page.app = false
})

afterEach(() => {
  cleanup()
  stemMixerSpy.mockClear()
  askSpy.mockClear()
  verseSpy.mockClear()
  toastSpy.mockClear()
  activitySpy.mockClear()
})

/** What the page has told the funnel, in order. */
const sentEvents = (): string[] =>
  (
    JSON.parse(localStorage.getItem(GUIDE_FUNNEL_STORAGE_KEY) ?? '[]') as {
      event: string
    }[]
  ).map((e) => e.event)

describe('KaraokeStageHost', () => {
  it('leaves stage controls to the standalone Karaoke Night shell', () => {
    render(() => (
      <KaraokeStageHost
        song={{
          sessionId: 'song-1',
          title: 'Stage Song',
          stems: { vocal: 'vocal.wav', instrumental: 'backing.wav' },
        }}
        onExit={vi.fn()}
        onSong={vi.fn()}
      />
    ))

    expect(stemMixerSpy).toHaveBeenCalledTimes(1)
    expect(stemMixerSpy.mock.calls[0]?.[0]).toMatchObject({
      preset: 'performance',
      showStageSettings: false,
    })
  })

  it('puts its example songs into the library when the plus asks for songs, behind what is stored there', async () => {
    render(() => (
      <KaraokeStageHost
        song={{ sessionId: 'song-1', title: 'One', stems: {} }}
        onExit={vi.fn()}
        onSong={vi.fn()}
      />
    ))
    expect(order).toEqual([])
    const props = stemMixerSpy.mock.lastCall![0] as {
      onAddingSongs: () => void
    }
    props.onAddingSongs()
    await vi.waitFor(() =>
      expect(order).toEqual(['songs', 'groups', 'examples']),
    )
  })

  it('sends first_value_karaoke with the first score', () => {
    render(() => (
      <KaraokeStageHost
        song={{
          sessionId: 'song-1',
          title: 'Stage Song',
          stems: { vocal: 'vocal.wav', instrumental: 'backing.wav' },
        }}
        onExit={vi.fn()}
        onSong={vi.fn()}
      />
    ))
    const props = stemMixerSpy.mock.calls[0]?.[0] as {
      onScoreCreated: () => void
    }

    expect(sentEvents()).toEqual([])
    props.onScoreCreated()
    props.onScoreCreated()

    expect(sentEvents()).toEqual(['first_value_karaoke'])
  })

  it('tells a waiting Merc tour the song is on stage, a note was sung and the score card closed', () => {
    const heard: CoachEventName[] = []
    const names: CoachEventName[] = [
      'song-staged',
      'pitch-detected',
      'score-closed',
    ]
    const offs = names.map((name) => onCoachEvent(name, () => heard.push(name)))

    render(() => (
      <KaraokeStageHost
        song={{
          sessionId: 'song-1',
          title: 'Stage Song',
          stems: { vocal: 'vocal.wav', instrumental: 'backing.wav' },
        }}
        onExit={vi.fn()}
        onSong={vi.fn()}
      />
    ))
    const props = stemMixerSpy.mock.calls[0]?.[0] as {
      onValidMicPitch: () => void
      onScorecardViewed: () => void
      onScorecardClosed: () => void
    }
    props.onValidMicPitch()
    // The card showing is not it: the tour waits for the card to go.
    props.onScorecardViewed()
    expect(heard).toEqual(['song-staged', 'pitch-detected'])
    props.onScorecardClosed()

    expect(heard).toEqual(['song-staged', 'pitch-detected', 'score-closed'])
    for (const off of offs) off()
  })

  it('tells a waiting Merc tour when the song stops with no score card, and when the singer leaves the stage', () => {
    const heard: string[] = []
    const names: CoachEventName[] = ['song-unscored', 'stage-left']
    const offs = names.map((name) => onCoachEvent(name, () => heard.push(name)))
    const onExit = vi.fn(() => heard.push('exit'))

    render(() => (
      <KaraokeStageHost
        song={{
          sessionId: 'song-1',
          title: 'Stage Song',
          stems: { vocal: 'vocal.wav', instrumental: 'backing.wav' },
        }}
        onExit={onExit}
        onSong={vi.fn()}
      />
    ))
    const props = stemMixerSpy.mock.calls[0]?.[0] as {
      onStoppedUnscored: () => void
      onBack: () => void
    }
    props.onStoppedUnscored()
    props.onBack()

    // The tour hears Back before the stage goes.
    expect(heard).toEqual(['song-unscored', 'stage-left', 'exit'])
    for (const off of offs) off()
  })
})

// ============================================================
// The microphone question (MicAsk.tsx)
// ============================================================

describe('whom the stage asks for the microphone', () => {
  const EXAMPLE: KaraokeSong = {
    sessionId: 'song-1',
    title: 'Stage Song',
    stems: { vocal: 'vocal.wav', instrumental: 'backing.wav' },
    autoPlay: true,
    askMic: true,
  }

  /** The song on stage, as the page puts one there: a host per song. */
  function put(song: Partial<KaraokeSong> = {}) {
    cleanup()
    stemMixerSpy.mockClear()
    askSpy.mockClear()
    const onExit = vi.fn()
    const onSong = vi.fn()
    render(() => (
      <KaraokeStageHost
        song={{ ...EXAMPLE, ...song }}
        onExit={onExit}
        onSong={onSong}
      />
    ))
    return {
      onExit,
      onSong,
      mixer: stemMixerSpy.mock.calls[0]?.[0] as {
        opening?: unknown
        initialSeekSec?: number
        zenFirst?: boolean
        onPickSession: (sessionId: string, byItself?: boolean) => void
      },
      card: askSpy.mock.calls[0]?.[0] as MicAskCardProps | undefined,
    }
  }
  const asked = (): boolean => screen.queryByTestId('mic-ask') !== null

  it('asks a visitor who tapped an example, and nobody else', () => {
    expect(put().card?.straightIn).toBe(false)
    expect(asked()).toBe(true)

    // A link, or a song of their own.
    put({ askMic: undefined })
    expect(asked()).toBe(false)

    // A playlist has its own countdown, and the microphone with it.
    page.playlist = true
    put()
    expect(asked()).toBe(false)
  })

  it('plays from where the count ended, once the singer has been counted in', () => {
    const { mixer, card } = put()
    expect(mixer.initialSeekSec).toBeUndefined()

    setMicOn(true)
    card?.onSing(11)

    expect(asked()).toBe(false)
    expect(mixer.opening).toBeUndefined()
    expect(mixer.initialSeekSec).toBe(11)
  })

  it('counts a singer straight into their next example', () => {
    const { card } = put()
    setMicOn(true)
    card?.onSing(11)

    expect(put({ sessionId: 'song-2' }).card?.straightIn).toBe(true)
  })

  it('asks a singer again after they turned the microphone off', () => {
    const { card } = put()
    setMicOn(true)
    card?.onSing(11)
    setMicOn(false)

    expect(put({ sessionId: 'song-2' }).card?.straightIn).toBe(false)
  })

  it('asks nothing of a singer whose microphone went off and came back', () => {
    const { card } = put()
    setMicOn(true)
    card?.onSing(11)
    setMicOn(false)
    setMicOn(true)

    expect(put({ sessionId: 'song-2' }).card?.straightIn).toBe(true)
  })

  it('asks for an example picked on the stage as for one tapped on the page', async () => {
    const picked = async (sessionId: string): Promise<KaraokeSong> => {
      const { mixer, onSong } = put()
      mixer.onPickSession(sessionId)
      await vi.waitFor(() => expect(onSong).toHaveBeenCalled())
      return onSong.mock.calls[0][0] as KaraokeSong
    }

    expect(await picked(demoSessionId('josephine'))).toMatchObject({
      askMic: true,
      autoPlay: true,
    })
    expect((await picked('my-song')).askMic).not.toBe(true)

    // The app has a question of its own.
    page.app = true
    expect((await picked(demoSessionId('josephine'))).askMic).not.toBe(true)
  })

  it('asks nobody about a song that comes by itself, and a singer sings on', async () => {
    const next = async (): Promise<KaraokeSong> => {
      const { mixer, onSong } = put()
      mixer.onPickSession(demoSessionId('josephine'), true)
      await vi.waitFor(() => expect(onSong).toHaveBeenCalled())
      return onSong.mock.calls[0][0] as KaraokeSong
    }

    // A question nobody tapped for would hold the queue on it.
    expect(await next()).toMatchObject({ askMic: false, autoPlay: true })

    setMicAnswer('sing')
    expect(await next()).toMatchObject({ askMic: true, autoPlay: true })
  })

  it('plays from the top for a listener, and asks them no more on this visit', () => {
    const { mixer, card } = put()

    card?.onListen()
    expect(asked()).toBe(false)
    expect(mixer.initialSeekSec).toBeUndefined()

    put({ sessionId: 'song-2' })
    expect(asked()).toBe(false)
  })

  it('opens the mixer instead on a wide screen, and has none to offer on a phone', () => {
    // A singer already: a second card would open their microphone by itself.
    setMicAnswer('sing')
    setKaraokeZen(true)
    put().card?.onMixer?.()
    expect(karaokeZen()).toBe(false)
    expect(asked()).toBe(false)
    expect(askSpy).toHaveBeenCalledTimes(1)

    setMicAnswer(null)
    page.phone = true
    expect(put().card?.onMixer).toBeUndefined()
  })

  it('goes back to the songs as Back does', () => {
    const heard: string[] = []
    const off = onCoachEvent('stage-left', () => heard.push('stage-left'))
    const { card, onExit } = put()

    card?.onLeave()

    expect(heard).toEqual(['stage-left'])
    expect(onExit).toHaveBeenCalledTimes(1)
    // Leaving is no answer: the next example asks.
    put({ sessionId: 'song-2' })
    expect(asked()).toBe(true)
    off()
  })

  it('stands aside for a song that did not load, whose stage offers a retry', () => {
    put()
    setFailed(true)
    expect(asked()).toBe(false)

    setFailed(false)
    expect(asked()).toBe(true)
  })

  it('hands the mixer the view the page opened the song in', () => {
    expect(put({ zenFirst: true }).mixer.zenFirst).toBe(true)
    expect(put({ zenFirst: false }).mixer.zenFirst).toBe(false)
  })
})

// ============================================================
// The score after the first verse (FirstVerse.tsx)
// ============================================================

describe('which songs stop after their first verse', () => {
  const DEMO: KaraokeSong = {
    sessionId: demoSessionId('karaoke-night'),
    title: 'Goodbye to Spring',
    stems: { vocal: 'vocal.wav', instrumental: 'backing.wav' },
  }

  function put(song: Partial<KaraokeSong> = {}) {
    cleanup()
    stemMixerSpy.mockClear()
    verseSpy.mockClear()
    const onExit = vi.fn()
    render(() => (
      <KaraokeStageHost
        song={{ ...DEMO, ...song }}
        onExit={onExit}
        onSong={vi.fn()}
      />
    ))
    return {
      onExit,
      mixer: stemMixerSpy.mock.calls[0]?.[0] as {
        run?: StageRunCard
        onScoreCreated: () => void
      },
      card: verseSpy.mock.calls[0]?.[0] as FirstVerseCardProps | undefined,
    }
  }

  it('marks the place on an example, and stops no other song', () => {
    const { mixer, card } = put()
    expect(mixer.run?.mark()).toEqual({ at: 45.6, label: 'Score' })
    expect(card?.run).toBe(run)
    expect(card?.verse.end).toBe(45.6)

    expect(put({ sessionId: 'song-1' }).mixer.run).toBeUndefined()

    // A playlist sings its songs through, with a card between them.
    page.playlist = true
    expect(put().mixer.run).toBeUndefined()
  })

  it('plays on once a list is made around it, and while somebody adds a song', () => {
    const { mixer, card } = put()
    expect(card?.playsOn?.()).toBe(false)
    openTonight(new MouseEvent('click'))
    expect(card?.playsOn?.()).toBe(true)
    closeTonight()
    expect(card?.playsOn?.()).toBe(false)
    page.playlist = true
    expect(card?.playsOn?.()).toBe(true)
    expect(mixer.run?.mark()).toBeNull()
  })

  it('is left at once, and with songs waiting only when the singer agrees', () => {
    const { card, onExit } = put()
    page.playlist = true
    page.waiting = 2
    card?.onLeave()
    expect(onExit).not.toHaveBeenCalled()
    answerLeaving(false)
    expect(onExit).not.toHaveBeenCalled()
    card?.onLeave()
    answerLeaving(true)
    expect(onExit).toHaveBeenCalledOnce()
  })

  it('holds the stage for as long as its card is up', () => {
    const { mixer, card } = put()
    expect(mixer.run?.open()).toBe(false)
    card?.onOpen(true)
    expect(mixer.run?.open()).toBe(true)
    card?.onOpen(false)
    expect(mixer.run?.open()).toBe(false)
  })

  it('counts as the first score, and the song played out after it is no second one', () => {
    const { mixer, card } = put()
    card?.onScored?.(62)
    expect(sentEvents()).toEqual(['first_value_karaoke'])
    expect(activitySpy).toHaveBeenCalledWith('karaoke_scored', {
      refId: DEMO.sessionId,
      meta: { accuracy: 62, part: 'first-verse' },
    })
    mixer.onScoreCreated()
    expect(sentEvents()).toEqual(['first_value_karaoke'])
  })

  it('keeps the best of the song for the next verse, and the next visit', () => {
    const { card } = put()
    expect(card?.best?.()).toBeNull()
    card?.onScored?.(62)
    card?.onScored?.(48)
    expect(card?.best?.()).toBe(62)

    expect(put().card?.best?.()).toBe(62)
    expect(verseToBeat()).toEqual({ sessionId: DEMO.sessionId, percent: 62 })
  })

  it('says so when the microphone heard the song', () => {
    put().card?.onSongHeard?.()
    expect(toastSpy).toHaveBeenCalledWith(
      'I hear the song more than you. Headphones fix that.',
      'info',
    )
    expect(sentEvents()).toEqual([])
  })

  it('says why, when the rest of the song goes on without its microphone', () => {
    put().card?.onWithoutMic?.('held-elsewhere')
    expect(toastSpy).toHaveBeenCalledWith(
      'Another MercuryPitch tab has your mic',
      'error',
    )
  })

  it('goes back to the songs as Back does', () => {
    const { card, onExit } = put()
    card?.onLeave()
    expect(onExit).toHaveBeenCalledTimes(1)
  })
})
