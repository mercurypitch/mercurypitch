// KaraokeStageHost — standalone-stage ownership regression tests, plus the
// first-value telemetry its score callback sends, what a waiting Merc tour
// hears from it, and whom it asks for the microphone.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CoachEventName } from '@/lib/coach-events'
import { onCoachEvent } from '@/lib/coach-events'
import { resetFirstValueForTests } from '@/lib/first-value'
import { GUIDE_FUNNEL_STORAGE_KEY } from '@/lib/guide-funnel'
import type { StageOpening } from '@/lib/stage-opening'
import { karaokeZen, setKaraokeZen } from '@/stores/ui-store'
import type { KaraokeSong } from './KaraokeRailPanels'
import { KaraokeStageHost } from './KaraokeStageHost'
import { setMicAnswer } from './mic-ask'
import type { MicAskCardProps } from './MicAsk'

const { stemMixerSpy, askSpy, page } = vi.hoisted(() => ({
  stemMixerSpy: vi.fn(),
  askSpy: vi.fn(),
  page: { playlist: false, phone: false },
}))

// The card is MicAsk.test.tsx's: here it only says it was put up, and with
// what.
vi.mock('./MicAsk', () => ({
  MicAskCard: (props: MicAskCardProps) => {
    askSpy(props)
    return <div data-testid="mic-ask" />
  },
}))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isPhoneStage: () => page.phone,
}))

vi.mock('@/components/LyricsUploader', () => ({ LyricsUploaderStyles: '' }))
vi.mock('@/components/StemMixer', () => ({
  StemMixer: (props: Record<string, unknown>) => {
    stemMixerSpy(props)
    return (
      <div data-testid="stage-mixer">
        <Show
          when={props.opening as ((s: StageOpening) => JSX.Element) | undefined}
        >
          {(card) => card()(stage)}
        </Show>
      </div>
    )
  },
  StemMixerStyles: '',
}))
vi.mock('@/stores/karaoke-playlist-store', () => ({
  isPlaylistActive: () => page.playlist,
  stopPlaylist: vi.fn(),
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

beforeEach(() => {
  localStorage.clear()
  resetFirstValueForTests()
  setMicAnswer(null)
  setMicOn(false)
  setFailed(false)
  setKaraokeZen(false)
  page.playlist = false
  page.phone = false
})

afterEach(() => {
  cleanup()
  stemMixerSpy.mockClear()
  askSpy.mockClear()
})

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
    const sent = (): string[] =>
      (
        JSON.parse(localStorage.getItem(GUIDE_FUNNEL_STORAGE_KEY) ?? '[]') as {
          event: string
        }[]
      ).map((e) => e.event)
    const props = stemMixerSpy.mock.calls[0]?.[0] as {
      onScoreCreated: () => void
    }

    expect(sent()).toEqual([])
    props.onScoreCreated()
    props.onScoreCreated()

    expect(sent()).toEqual(['first_value_karaoke'])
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
    render(() => (
      <KaraokeStageHost
        song={{ ...EXAMPLE, ...song }}
        onExit={onExit}
        onSong={vi.fn()}
      />
    ))
    return {
      onExit,
      mixer: stemMixerSpy.mock.calls[0]?.[0] as {
        opening?: unknown
        initialSeekSec?: number
        zenFirst?: boolean
      },
      card: askSpy.mock.calls[0]?.[0] as MicAskCardProps | undefined,
    }
  }
  const asked = (): boolean => screen.queryByTestId('mic-ask') !== null

  it('asks a visitor who tapped an example, and nobody else', () => {
    expect(put().card?.straightIn).toBe(false)
    expect(asked()).toBe(true)

    // A link, a song of their own, a pick from the song sheet.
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

  it('plays from the top for a listener, and asks them no more on this visit', () => {
    const { mixer, card } = put()

    card?.onListen()
    expect(asked()).toBe(false)
    expect(mixer.initialSeekSec).toBeUndefined()

    put({ sessionId: 'song-2' })
    expect(asked()).toBe(false)
  })

  it('opens the mixer instead on a wide screen, and has none to offer on a phone', () => {
    setKaraokeZen(true)
    put().card?.onMixer?.()
    expect(karaokeZen()).toBe(false)
    expect(asked()).toBe(false)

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
