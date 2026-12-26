// ============================================================
// StemMixer — auto-opened lyrics search must not steal focus or Space
// ============================================================
//
// When a song has no saved lyrics yet and LRCLIB returns an uncertain match,
// the lyrics picker opens on its own. If its search field takes focus on
// mount, the browser scrolls the mixer down to the field and Space types into
// it instead of starting the song. Focus belongs to the field only when the
// singer explicitly opens the search.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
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

vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => false,
  isMobile: () => false,
}))

import { StemMixer } from '@/components/StemMixer'

function fakeContext() {
  const param = () => ({
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  })
  const node = () => ({ connect: vi.fn(), disconnect: vi.fn(), gain: param() })
  const makeBuffer = (channels: number, frames: number, sampleRate: number) => {
    const data = new Float32Array(frames)
    return {
      numberOfChannels: channels,
      length: frames,
      sampleRate,
      duration: frames / sampleRate,
      getChannelData: () => data,
      copyToChannel: () => undefined,
    }
  }
  return {
    state: 'running',
    currentTime: 0,
    sampleRate: 48_000,
    destination: {},
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    close: vi.fn(async () => Promise.resolve()),
    resume: vi.fn(async () => Promise.resolve()),
    suspend: vi.fn(async () => Promise.resolve()),
    createGain: vi.fn(node),
    createWaveShaper: vi.fn(() => ({ connect: vi.fn(), disconnect: vi.fn() })),
    createBufferSource: vi.fn(() => ({
      buffer: null,
      playbackRate: param(),
      loop: false,
      onended: null,
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    })),
    createAnalyser: vi.fn(() => ({
      fftSize: 2048,
      frequencyBinCount: 1024,
      smoothingTimeConstant: 0,
      connect: vi.fn(),
      disconnect: vi.fn(),
      getFloatTimeDomainData: vi.fn(),
      getFloatFrequencyData: vi.fn(),
    })),
    createBuffer: vi.fn(makeBuffer),
    decodeAudioData: vi.fn(async () => makeBuffer(2, 48_000 * 10, 48_000)),
  }
}

const UNCERTAIN_MATCHES = [
  {
    id: 42,
    artistName: 'Other Band',
    trackName: 'Copper Kites',
    albumName: 'Harbor',
    duration: 180,
    instrumental: false,
    syncedLyrics: '[00:01.00] Copper kites over glass',
  },
]

function mountStudioWithUncertainMatch() {
  return render(() => (
    <StemMixer
      stems={{
        vocal: '/test/vocal.wav',
        instrumental: '/test/instrumental.wav',
      }}
      sessionId="uncertain-match-focus-test"
      songTitle="Marmalade Band - Copper Kites karaoke.mp3"
      showStageSettings={false}
      practiceMode="full"
      requestedStems={{ vocal: true, instrumental: true }}
    />
  ))
}

beforeEach(() => {
  localStorage.clear()
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  vi.stubGlobal('fetch', async (input: string | URL | Request) => {
    const url = typeof input === 'string' ? input : input.toString()
    if (url.includes('lrclib.net/api/search')) {
      return {
        ok: true,
        status: 200,
        json: async () => UNCERTAIN_MATCHES,
      }
    }
    return {
      ok: true,
      status: 200,
      body: null,
      headers: new Headers(),
      arrayBuffer: async () => new ArrayBuffer(64),
    }
  })
  vi.stubGlobal('AudioContext', function AudioContextStub(): unknown {
    return fakeContext()
  })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('lyrics search focus when opening a song without lyrics', () => {
  it('leaves focus alone and lets Space start playback when the search opens by itself', async () => {
    mountStudioWithUncertainMatch()

    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()
        expect(
          screen.getByLabelText('Search lyrics by artist and title'),
        ).toBeInTheDocument()
      },
      { timeout: 3000 },
    )

    const searchInput = screen.getByLabelText(
      'Search lyrics by artist and title',
    )
    expect(document.activeElement).not.toBe(searchInput)

    // Real browsers dispatch Space on document.activeElement. If the search
    // field stole focus, Space types into it instead of starting the song.
    const target = document.activeElement ?? document.body
    fireEvent.keyDown(target, { code: 'Space', key: ' ' })
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
    })
  })

  it('focuses the search field when the singer explicitly opens the search', async () => {
    mountStudioWithUncertainMatch()

    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()
        expect(
          screen.getByLabelText('Search lyrics by artist and title'),
        ).toBeInTheDocument()
      },
      { timeout: 3000 },
    )

    expect(document.activeElement).not.toBe(
      screen.getByLabelText('Search lyrics by artist and title'),
    )

    const searchBtn = screen.getAllByTitle('Search Lyrics Online')[0]
    fireEvent.click(searchBtn)

    await waitFor(
      () => {
        const searchInput = screen.getByLabelText(
          'Search lyrics by artist and title',
        )
        expect(document.activeElement).toBe(searchInput)
      },
      { timeout: 3000 },
    )
  })
})
