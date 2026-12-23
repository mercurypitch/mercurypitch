// ============================================================
// The page's say in a song being sung, and what the mixer does for it
// ============================================================
//
// Karaoke Night stops an example song after its first verse for a score
// (FirstVerse.tsx). When, and with what card, is the page's; what this proves
// is the mixer's half, mounted whole:
//
// - the card is drawn over the zen stage and nowhere else;
// - the song is held where it is, no key and no spoken "play" gets past the
//   card, and it plays on from where the page says;
// - the place is marked on the progress bar for a singer, not for a listener.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi, } from 'vitest'
import { TAB_KARAOKE } from '@/features/tabs/constants'
import { activeVoiceCommands } from '@/features/voice-control/voice-command-registry'
import type { StageRun } from '@/lib/stage-run'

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

vi.mock('@/lib/pitch-pipeline', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  analyzeVocalSamples: async () => new Promise(() => undefined),
}))
vi.mock(
  '@/db/services/session-pitch-analysis-service',
  async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    loadPitchAnalysisFromDb: async () => null,
    savePitchAnalysisToDb: async () => undefined,
  }),
)

import { StemMixer } from '@/components/StemMixer'
import { resetNotifications } from '@/stores/notifications-store'
import { activeTab, setActiveTab, setKaraokeZen } from '@/stores/ui-store'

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
      start: () => undefined,
      stop: () => undefined,
    }) as unknown as AudioBufferSourceNode
}

beforeEach(() => {
  viewport.phone = true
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

/** A song that plays by itself, with the page's card over it. */
function mountWithRun() {
  let given: StageRun | undefined
  const [open, setOpen] = createSignal(false)
  render(() => (
    <StemMixer
      stems={{ vocal: 'blob:vocal', instrumental: 'blob:instrumental' }}
      sessionId="run"
      songTitle="Consent"
      autoPlay
      run={{
        open,
        mark: () => ({ at: 15, label: 'Score' }),
        card: (run) => {
          given = run
          return <div data-testid="verse">the score</div>
        },
      }}
    />
  ))
  return {
    setOpen,
    run: (): StageRun => {
      if (given === undefined) throw new Error('the card was not drawn')
      return given
    },
  }
}

const playing = (): boolean => screen.queryByLabelText(/^Pause/u) !== null
const zenStage = (): HTMLElement | null =>
  screen.queryByTestId('karaoke-mobile-stage')
const mark = (): HTMLElement | null => screen.queryByTestId('scrubber-mark')

describe('a song held for the page', () => {
  it('stops where it is and plays on from where the page says', async () => {
    const { run } = mountWithRun()
    await waitFor(() => expect(playing()).toBe(true))
    expect(run().playing()).toBe(true)

    run().hold()
    expect(playing()).toBe(false)
    expect(run().elapsed()).toBeLessThan(2)

    run().playFrom(12)
    await waitFor(() => expect(playing()).toBe(true))
    expect(run().elapsed()).toBeGreaterThanOrEqual(12)
    expect(zenStage()?.textContent).toMatch(/0:1[2-4]/u)
  })

  it('starts for no key and no spoken play until the card has gone', async () => {
    const before = activeTab()
    setActiveTab(TAB_KARAOKE)
    onTestFinished(() => void setActiveTab(before))
    const spokenPlay = (): boolean | undefined =>
      activeVoiceCommands()
        .find((command) => command.id === 'karaoke.play')
        ?.available?.()
    const { run, setOpen } = mountWithRun()
    await waitFor(() => expect(playing()).toBe(true))

    setOpen(true)
    run().hold()
    fireEvent.keyDown(document.body, { key: ' ', code: 'Space' })
    expect(playing()).toBe(false)
    expect(spokenPlay()).toBe(false)

    setOpen(false)
    expect(spokenPlay()).toBe(true)
    fireEvent.keyDown(document.body, { key: ' ', code: 'Space' })
    await waitFor(() => expect(playing()).toBe(true))
  })
})

describe('the place on the progress bar', () => {
  it('is there for as long as somebody sings', async () => {
    const { run } = mountWithRun()
    await waitFor(() => expect(playing()).toBe(true))
    expect(mark()).toBeNull()
    expect(zenStage()?.textContent).not.toContain('Score')

    expect(await run().openMic()).toBe(true)
    await waitFor(() => expect(mark()?.style.left).toBe('50%'))
    expect(screen.getByText('Score').style.left).toBe('50%')

    fireEvent.click(
      screen.getByRole('button', { name: 'You: Toggle your microphone' }),
    )
    await waitFor(() => expect(mark()).toBeNull())
  })
})

describe('where the card is drawn', () => {
  it('is the zen stage, and not the mixer beside the panel', () => {
    viewport.phone = false
    mountWithRun()
    expect(zenStage()).toBeNull()
    expect(screen.queryByTestId('verse')).toBeNull()

    setKaraokeZen(true)
    expect(screen.getByTestId('verse')).toBeTruthy()
  })
})
