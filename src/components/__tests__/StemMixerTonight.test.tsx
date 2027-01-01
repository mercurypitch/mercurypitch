// ============================================================
// StemMixer: a song added to tonight's list while this one is on
// ============================================================
//
// The list is made around the song on stage (karaoke-playlist-store's
// madeOnStage). A playlist's song is started by its phase turning 'playing',
// and this list has that phase from its first moment: started like that, a
// song that plays would jump back to where it was last paused, and a paused
// one would go off by itself.

import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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

vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getUvrSession: (sessionId: string) => ({
    sessionId,
    originalFile: { name: `${sessionId}.mp3` },
  }),
}))

import { StemMixer } from '@/components/StemMixer'
import { answerLeaving, leaving } from '@/components/tonight/tonight-stage'
import { advance, enqueueSong, phase, queue, stopPlaylist, } from '@/stores/karaoke-playlist-store'

const started = vi.fn()

/** A context that plays: sources start and stop, params take ramps. */
function fakeContext() {
  const param = () => ({
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  })
  const node = () => ({ connect: vi.fn(), disconnect: vi.fn() })
  return {
    state: 'running',
    currentTime: 0,
    sampleRate: 48_000,
    destination: {},
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    resume: vi.fn(async () => Promise.resolve()),
    suspend: vi.fn(async () => Promise.resolve()),
    close: vi.fn(async () => Promise.resolve()),
    createGain: () => ({ ...node(), gain: param() }),
    createWaveShaper: () => ({ ...node(), curve: null, oversample: 'none' }),
    createAnalyser: () => ({
      ...node(),
      fftSize: 2048,
      smoothingTimeConstant: 0,
      getFloatTimeDomainData: vi.fn(),
    }),
    createBufferSource: () => ({
      ...node(),
      buffer: null as AudioBuffer | null,
      playbackRate: { value: 1 },
      start: started,
      stop: vi.fn(),
      onended: null as (() => void) | null,
    }),
    decodeAudioData: async () =>
      ({
        duration: 12,
        length: 512,
        numberOfChannels: 2,
        sampleRate: 44100,
        getChannelData: () => new Float32Array(512),
      }) as unknown as AudioBuffer,
  }
}

beforeEach(() => {
  localStorage.clear()
  stopPlaylist()
  started.mockReset()
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.stubGlobal('AudioContext', function AudioContextStub(): unknown {
    return fakeContext()
  })
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    status: 200,
    body: null,
    headers: new Headers(),
    arrayBuffer: async () => new ArrayBuffer(64),
  }))
})

afterEach(() => {
  stopPlaylist()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const ON_STAGE = { sessionId: 'ferry', songTitle: 'Late Ferry Home' }

async function mounted(): Promise<void> {
  render(() => (
    <StemMixer
      stems={{ vocal: 'blob:vocal', instrumental: 'blob:instrumental' }}
      sessionId="ferry"
      songTitle="Late Ferry Home"
      onPickSession={() => {}}
    />
  ))
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Play' })).toBeEnabled(),
  )
}

/** Time for an effect, and for what it might schedule. */
const settle = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 300))

describe('a song added to tonight’s list', () => {
  it('leaves the song that plays alone', async () => {
    await mounted()
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    const sources = started.mock.calls.length
    expect(sources).toBeGreaterThan(0)

    enqueueSong('tram', 'Mia', ON_STAGE)
    await settle()

    expect(phase()).toBe('playing')
    expect(started).toHaveBeenCalledTimes(sources)
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
  })

  it('starts no song that is paused', async () => {
    await mounted()
    enqueueSong('tram', 'Mia', ON_STAGE)
    await settle()

    expect(started).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()
  })

  it('is asked about before "Stop playlist" ends the list', async () => {
    await mounted()
    enqueueSong('tram', 'Mia', ON_STAGE)
    fireEvent.click(screen.getByRole('button', { name: /stop playlist/i }))
    expect([leaving() !== null, queue().length]).toEqual([true, 2])

    answerLeaving(true)
    await waitFor(() => expect(phase()).toBe('idle'))
  })

  it('is still on when the list goes on to the next one', async () => {
    await mounted()
    enqueueSong('tram', 'Mia', ON_STAGE)
    advance()
    await settle()

    expect(queue()).toHaveLength(2)
    expect(started).not.toHaveBeenCalled()
  })
})
