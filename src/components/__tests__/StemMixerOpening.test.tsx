// ============================================================
// The page's opening over the stage, and what the mixer does under it
// ============================================================
//
// Karaoke Night asks for the microphone before an example song plays. The
// question is the page's (MicAsk.tsx); what this proves is the mixer's half,
// mounted whole:
//
// - the song loads and waits: no autoplay while the opening is up, no key and
//   no spoken "play" either, and once it has gone the song starts from where
//   the opening said;
// - the notes are looked for while a singer is counted in, or as they come to
//   zen from the mixer, and for nobody who only listens;
// - the noise-cancelling hint keeps off the count;
// - Back leaves a zen the page opened itself, until the mixer has been shown.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi, } from 'vitest'
import { TAB_KARAOKE } from '@/features/tabs/constants'
import { activeVoiceCommands } from '@/features/voice-control/voice-command-registry'
import { classifyError } from '@/lib/mic-errors'
import { micManager } from '@/lib/mic-manager'
import type { StageOpening } from '@/lib/stage-opening'
import { notifications, setNotifications } from '@/stores/notifications-store'

window.matchMedia = ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia

const viewport = vi.hoisted(() => ({ phone: true }))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => viewport.phone,
  isPhoneStage: () => viewport.phone,
  isMobile: () => viewport.phone,
}))

vi.mock('@/lib/audio-unlock', () => ({
  installAudioUnlock: () => () => undefined,
  unlockAudio: () => undefined,
  unlockForPlayback: (ensure: () => AudioContext | null) => ensure(),
}))

const pipeline = vi.hoisted(() => ({ analyze: vi.fn() }))
vi.mock('@/lib/pitch-pipeline', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  analyzeVocalSamples: pipeline.analyze,
}))
vi.mock(
  '@/db/services/session-pitch-analysis-service',
  async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    loadPitchAnalysisFromDb: async () => null,
    savePitchAnalysisToDb: async () => undefined,
  }),
)

const toasts = vi.hoisted(() => ({ shown: [] as string[] }))
vi.mock('@/stores/notifications-store', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>()
  return {
    ...actual,
    showNotification: (message: string, kind?: string) => {
      toasts.shown.push(message)
      return (actual.showNotification as (m: string, k?: string) => unknown)(
        message,
        kind,
      )
    },
  }
})

import { StemMixer } from '@/components/StemMixer'
import { resetNotifications } from '@/stores/notifications-store'
import { activeTab, karaokeZen, setActiveTab, setKaraokeZen, } from '@/stores/ui-store'

/** How many times a track of the song was started, on any clock. */
let starts = 0

/** The shared stand-in, with thirty seconds of song that can be played. */
class PlayingContext extends AudioContext {
  override decodeAudioData = async (): Promise<AudioBuffer> =>
    Promise.resolve({
      duration: 30,
      length: 512,
      numberOfChannels: 2,
      sampleRate: 44100,
      getChannelData: () => new Float32Array(512),
    } as unknown as AudioBuffer)
  override createBufferSource = (): AudioBufferSourceNode =>
    ({
      buffer: null,
      playbackRate: { value: 1 },
      onended: null,
      connect: () => undefined,
      disconnect: () => undefined,
      start: () => {
        starts += 1
      },
      stop: () => undefined,
    }) as unknown as AudioBufferSourceNode
}

beforeEach(() => {
  viewport.phone = true
  starts = 0
  toasts.shown = []
  pipeline.analyze.mockReset()
  pipeline.analyze.mockReturnValue(new Promise(() => undefined))
  resetNotifications()
  localStorage.clear()
  setKaraokeZen(false)
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  vi.stubGlobal('AudioContext', PlayingContext)
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    status: 200,
    body: null,
    headers: new Headers(),
    arrayBuffer: async () => new ArrayBuffer(64),
    json: async () => [],
  }))
})

afterEach(() => {
  cleanup()
  setKaraokeZen(false)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A page's opening, as the host hands one over. */
function mountWithOpening(
  opts: { zenFirst?: boolean; opening?: boolean } = {},
) {
  let stage: StageOpening | undefined
  const card = (given: StageOpening): JSX.Element => {
    stage = given
    return <div data-testid="opening">the question</div>
  }
  const [open, setOpen] = createSignal(opts.opening ?? true)
  const [startAt, setStartAt] = createSignal<number | undefined>(undefined)
  const onBack = vi.fn()
  render(() => (
    <StemMixer
      stems={{ vocal: 'blob:vocal', instrumental: 'blob:instrumental' }}
      sessionId="opening"
      songTitle="Consent"
      autoPlay
      initialSeekSec={startAt()}
      opening={open() ? card : undefined}
      zenFirst={opts.zenFirst}
      onBack={onBack}
    />
  ))
  return {
    onBack,
    setOpen,
    setStartAt,
    stage: (): StageOpening => {
      if (stage === undefined) throw new Error('the opening was not drawn')
      return stage
    },
  }
}

const loaded = async (stage: () => StageOpening): Promise<void> => {
  await waitFor(() => expect(stage().ready()).toBe(true))
}
/** Longer than the mixer waits before it plays by itself. */
const pastAutoplay = async (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 260))
const playing = (): boolean => screen.queryByLabelText(/^Pause/u) !== null
const zenStage = (): HTMLElement | null =>
  screen.queryByTestId('karaoke-mobile-stage')
/** The stage's own, or the mixer's. */
const ownMicButton = (): HTMLElement =>
  screen.getAllByRole('button', { name: /microphone/iu })[0]

describe('the song under the opening', () => {
  it('loads and waits, then starts from where the opening said', async () => {
    const { stage, setOpen, setStartAt } = mountWithOpening()
    expect(screen.getByTestId('opening')).toBeTruthy()
    await loaded(stage)
    await pastAutoplay()
    expect(playing()).toBe(false)

    setStartAt(11)
    setOpen(false)

    expect(screen.queryByTestId('opening')).toBeNull()
    await waitFor(() => expect(playing()).toBe(true))
    expect(zenStage()?.textContent).toMatch(/0:1[1-3]/u)
  })

  it('starts for no key and no spoken play until the opening has gone', async () => {
    const before = activeTab()
    setActiveTab(TAB_KARAOKE)
    onTestFinished(() => void setActiveTab(before))
    const spokenPlay = (): boolean | undefined =>
      activeVoiceCommands()
        .find((command) => command.id === 'karaoke.play')
        ?.available?.()
    const { stage, setOpen } = mountWithOpening()
    await loaded(stage)

    // With the focus on the page: the opening's card is the host's, and what
    // it does with a key of its own is no part of this.
    fireEvent.keyDown(document.body, { key: ' ', code: 'Space' })
    await pastAutoplay()

    expect(starts).toBe(0)
    expect(spokenPlay()).toBe(false)

    setOpen(false)
    await waitFor(() => expect(playing()).toBe(true))
    expect(spokenPlay()).toBe(true)
    fireEvent.keyDown(document.body, { key: ' ', code: 'Space' })
    await waitFor(() => expect(playing()).toBe(false))
  })

  it('starts at the top for a listener, by the same way out', async () => {
    const { stage, setOpen } = mountWithOpening()
    await loaded(stage)

    setOpen(false)

    await waitFor(() => expect(playing()).toBe(true))
    expect(zenStage()?.textContent).toMatch(/0:0[0-2]/u)
  })

  it('plays by itself as it always has with no opening', async () => {
    mountWithOpening({ opening: false })
    await waitFor(() => expect(playing()).toBe(true))
    expect(starts).toBeGreaterThan(0)
  })

  it('does not start once its stage has been left, however late that was', async () => {
    const { stage, setOpen } = mountWithOpening()
    await loaded(stage)

    // The count ends and the singer taps Back at the same moment: the start
    // is a timer away by then.
    setOpen(false)
    cleanup()
    await pastAutoplay()

    expect(starts).toBe(0)
  })
})

describe('the microphone, turned on from the opening', () => {
  it('says when it is on, and looks for the notes before the song starts', async () => {
    const { stage } = mountWithOpening()
    await loaded(stage)
    expect(stage().micOn()).toBe(false)
    expect(pipeline.analyze).not.toHaveBeenCalled()

    expect(await stage().openMic()).toBe(true)

    expect(stage().micOn()).toBe(true)
    await waitFor(() => expect(pipeline.analyze).toHaveBeenCalledTimes(1))
    expect(playing()).toBe(false)
  })

  // Whoever once went to the mixer is asked over it, and the song opens there.
  it('looks for the notes in zen too, when the yes was said over the mixer', async () => {
    viewport.phone = false
    const { stage, setOpen } = mountWithOpening()
    await loaded(stage)
    expect(await stage().openMic()).toBe(true)
    setOpen(false)
    await waitFor(() => expect(playing()).toBe(true))
    // The mixer draws no ribbon, so nothing has been looked for yet.
    expect(pipeline.analyze).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTestId('mixer-zen'))

    expect(zenStage()).not.toBeNull()
    await waitFor(() => expect(pipeline.analyze).toHaveBeenCalledTimes(1))
  })

  // Play and pause hand the vocal its nodes and take them back. That is no new
  // vocal: taken for one, the song would be read again at every pause.
  it('reads a song it cannot read once, not again at every pause', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    pipeline.analyze.mockRejectedValue(new Error('Buffer too short'))
    const { stage, setOpen } = mountWithOpening()
    await loaded(stage)
    await stage().openMic()
    await waitFor(() => expect(pipeline.analyze).toHaveBeenCalledTimes(1))
    setOpen(false)
    await waitFor(() => expect(playing()).toBe(true))

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    await waitFor(() => expect(playing()).toBe(false))
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    await waitFor(() => expect(playing()).toBe(true))

    expect(pipeline.analyze).toHaveBeenCalledTimes(1)
    expect(toasts.shown).not.toContain('Buffer too short')
  })

  // The browser asks in its own time: the visitor can say "Just play the song"
  // with its question still up, and allow the microphone after that.
  it('stays off when it comes to a visitor who has gone on without it', async () => {
    const acquire = micManager.acquire.bind(micManager)
    let allow!: () => void
    const answer = new Promise<void>((resolve) => {
      allow = resolve
    })
    vi.spyOn(micManager, 'acquire').mockImplementationOnce(async (owner) => {
      await answer
      return acquire(owner)
    })
    const release = vi.spyOn(micManager, 'release')
    const { stage } = mountWithOpening()
    await loaded(stage)

    const opened = stage().openMic()
    stage().wake()
    allow()

    expect(await opened).toBe(false)
    expect(stage().micOn()).toBe(false)
    expect(release).toHaveBeenCalledWith('stem-mixer')

    // A yes of theirs after that is one.
    expect(await stage().openMic()).toBe(true)
  })

  it.each([
    ['in zen', true],
    ['in the mixer', false],
  ])(
    'comes on for one who then pressed the microphone %s, its question still up',
    async (_where, phone) => {
      viewport.phone = phone
      let allow!: () => void
      const acquire = micManager.acquire.bind(micManager)
      const answer = new Promise<void>((resolve) => {
        allow = resolve
      })
      vi.spyOn(micManager, 'acquire').mockImplementationOnce(async (owner) => {
        await answer
        return acquire(owner)
      })
      const { stage, setOpen } = mountWithOpening()
      await loaded(stage)
      const opened = stage().openMic()
      stage().wake()
      setOpen(false)

      fireEvent.click(ownMicButton())
      allow()

      expect(await opened).toBe(true)
      expect(stage().micOn()).toBe(true)
    },
  )

  it('says why it stays off, to one who pressed it with its question still up', async () => {
    setNotifications([])
    let refuse!: (why: unknown) => void
    vi.spyOn(micManager, 'acquire').mockImplementationOnce(
      async () =>
        new Promise((_, reject) => {
          refuse = reject
        }),
    )
    const { stage, setOpen } = mountWithOpening()
    await loaded(stage)
    const opened = stage().openMic()
    stage().wake()
    setOpen(false)

    fireEvent.click(ownMicButton())
    const why = classifyError(new DOMException('', 'NotAllowedError'))
    refuse(why)

    expect(await opened).toBe(false)
    await waitFor(() =>
      expect(notifications().map((note) => note.message)).toEqual([
        why.message,
      ]),
    )
  })

  // The browser's question outlives the song it was asked for: whoever goes on
  // to another and says yes there too has one microphone, asked for twice.
  it('stays on for the next song, whose yes the browser heard with the first', async () => {
    // The device an earlier test had open lingers, and is lent with no asking.
    await micManager.forceReleaseAll()
    let allow!: () => void
    const heard = navigator.mediaDevices.getUserMedia.bind(
      navigator.mediaDevices,
    )
    const answer = new Promise<void>((resolve) => {
      allow = resolve
    })
    vi.spyOn(navigator.mediaDevices, 'getUserMedia').mockImplementation(
      async (what) => {
        await answer
        return heard(what)
      },
    )
    const first = mountWithOpening()
    await loaded(first.stage)
    const left = first.stage().openMic()
    cleanup()
    const next = mountWithOpening()
    await loaded(next.stage)
    const opened = next.stage().openMic()

    allow()

    expect(await opened).toBe(true)
    await left
    await pastAutoplay()
    expect(micManager.getConsumers()).toEqual(['stem-mixer'])
    expect(next.stage().micOn()).toBe(true)
  })

  // Nobody is there to turn it off any more: the mixer that goes gives it back,
  // a yes that comes after it too, and asks for nothing once it is gone.
  it('goes with a mixer left while the browser still asks', async () => {
    await micManager.forceReleaseAll()
    let allow!: () => void
    const heard = navigator.mediaDevices.getUserMedia.bind(
      navigator.mediaDevices,
    )
    const answer = new Promise<void>((resolve) => {
      allow = resolve
    })
    const asked = vi
      .spyOn(navigator.mediaDevices, 'getUserMedia')
      .mockImplementation(async (what) => {
        await answer
        return heard(what)
      })
    const { stage } = mountWithOpening()
    await loaded(stage)
    const opened = stage().openMic()
    cleanup()

    allow()

    expect(await opened).toBe(false)
    await waitFor(() => expect(micManager.getConsumers()).toEqual([]))
    expect(await stage().openMic()).toBe(false)
    expect(micManager.getConsumers()).toEqual([])
    expect(asked).toHaveBeenCalledTimes(1)
  })

  it('looks for no notes for a visitor who only listens', async () => {
    const { stage, setOpen } = mountWithOpening()
    await loaded(stage)
    setOpen(false)
    await waitFor(() => expect(playing()).toBe(true))
    expect(pipeline.analyze).not.toHaveBeenCalled()
  })

  it('looks for no notes when the microphone was refused', async () => {
    const asked = vi
      .spyOn(micManager, 'acquire')
      .mockRejectedValue(
        classifyError(new DOMException('Permission denied', 'NotAllowedError')),
      )
    mountWithOpening({ opening: false })
    await waitFor(() => expect(playing()).toBe(true))

    fireEvent.click(
      screen.getByRole('button', { name: /toggle your microphone/iu }),
    )
    await pastAutoplay()

    expect(asked).toHaveBeenCalledTimes(1)
    expect(pipeline.analyze).not.toHaveBeenCalled()
  })

  it('keeps the noise-cancelling hint off the count, and says it once the song plays', async () => {
    const hint = (): number =>
      toasts.shown.filter((line) => /noise cancelling/u.test(line)).length
    const { stage, setOpen } = mountWithOpening()
    await loaded(stage)
    await stage().openMic()
    await pastAutoplay()
    expect(hint()).toBe(0)

    setOpen(false)
    await waitFor(() => expect(hint()).toBe(1))
  })
})

describe('Back and the mixer, on a wide screen', () => {
  const back = (): HTMLElement => screen.getByRole('button', { name: 'Back' })

  it('leaves the stage from a zen the page opened itself', async () => {
    viewport.phone = false
    setKaraokeZen(true)
    const { onBack } = mountWithOpening({ zenFirst: true, opening: false })

    fireEvent.click(back())

    expect(onBack).toHaveBeenCalledTimes(1)
    expect(karaokeZen()).toBe(true)
  })

  it('opens the mixer by its button, and from then on Back goes there', async () => {
    viewport.phone = false
    setKaraokeZen(true)
    const { onBack } = mountWithOpening({ zenFirst: true, opening: false })

    fireEvent.click(screen.getByTestId('zen-mixer'))
    expect(karaokeZen()).toBe(false)
    expect(zenStage()).toBeNull()

    setKaraokeZen(true)
    fireEvent.click(back())
    expect(karaokeZen()).toBe(false)
    expect(onBack).not.toHaveBeenCalled()
  })

  it('still returns to the mixer from a zen the page did not open', () => {
    viewport.phone = false
    setKaraokeZen(true)
    const { onBack } = mountWithOpening({ opening: false })

    fireEvent.click(back())

    expect(karaokeZen()).toBe(false)
    expect(onBack).not.toHaveBeenCalled()
  })

  it('draws no Mixer button on a phone, which has no mixer', () => {
    mountWithOpening({ opening: false })
    expect(zenStage()).not.toBeNull()
    expect(screen.queryByTestId('zen-mixer')).toBeNull()
  })
})
