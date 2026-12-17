// ============================================================
// The studio's Sing view: its name, and speech only on the web
// ============================================================
//
// The view finds a song in the singer's library from singing or humming. It
// is named Mercury Sing on every build. On the web a Speech switch adds the
// words: Web Speech, or Whisper, whose model comes from huggingface.co and
// whose runtime comes from cdn.jsdelivr.net. The phone app draws no Speech
// switch and never starts recognition from this view, so neither host hears
// from it, and singing still finds the song.
//
// `IS_NATIVE_BUILD` is a build constant, so each case resets the module
// registry and imports the view afresh under a mocked `@/lib/native-build`,
// as SettingsNativeVoice.test.tsx does.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const spies = vi.hoisted(() => ({
  whisperConstructed: vi.fn(),
  whisperInit: vi.fn(),
  createSpeechRecognizer: vi.fn(),
  recognizerStart: vi.fn(),
  match: vi.fn(),
}))

const CONTOUR = {
  frames: [],
  onsets: [],
  durationSec: 4,
  noteSequence: [60, 62, 64, 65, 67],
  ioiSequence: [0.4, 0.4, 0.4, 0.4],
}

const CANDIDATE = {
  melodyId: 'stem:song-1',
  name: 'Goodbye to Spring',
  confidence: 92,
}

/**
 * Mount the Sing view with the native constant forced, and Cloud's: on
 * wherever the phone app is, unless a case builds it without.
 */
async function renderSingView(isNative: boolean, cloud: boolean = isNative) {
  vi.resetModules()
  vi.doMock('@/lib/native-build', async (importOriginal) => ({
    ...((await importOriginal()) as Record<string, unknown>),
    IS_NATIVE_BUILD: isNative,
    KARAOKE_IMPORT: cloud,
    CAN_TAKE_PAYMENT: !isNative,
  }))
  vi.doMock('@/lib/whisper-service', () => ({
    WhisperService: class {
      onStatusChange?: (status: string) => void
      constructor() {
        spies.whisperConstructed()
      }
      init() {
        spies.whisperInit()
        return Promise.resolve()
      }
      transcribe() {
        return Promise.resolve({ text: '', chunks: [] })
      }
      destroy() {}
    },
  }))
  vi.doMock('@/lib/speech-recognition', () => ({
    createSpeechRecognizer: (...args: unknown[]) => {
      spies.createSpeechRecognizer(...args)
      return { start: spies.recognizerStart, stop: () => '', isSupported: true }
    },
  }))
  vi.doMock('@/lib/audio-engine', () => ({
    AudioEngine: class {
      init() {}
      destroy() {}
      getMicStream() {
        return null
      }
    },
  }))
  vi.doMock('@/lib/audio-registry', () => ({
    audioRegistry: { register: vi.fn(), unregister: vi.fn() },
  }))
  vi.doMock('@/lib/shazam/live-pitch-buffer', () => ({
    LivePitchBuffer: class {
      start() {
        return Promise.resolve(true)
      }
      stop() {
        return CONTOUR
      }
      cancel() {}
    },
  }))
  vi.doMock('@/lib/shazam/melody-matcher', () => ({
    matchPitchContourWithMeta: (...args: unknown[]) => {
      spies.match(...args)
      return { candidates: [CANDIDATE], hummingNormalized: false }
    },
  }))

  const { ShazamListen } = await import('@/components/ShazamListen')
  const onMatch = vi.fn()
  render(() => (
    <ShazamListen
      onMatch={onMatch}
      onCancel={vi.fn()}
      onSwitchToUpload={vi.fn()}
    />
  ))
  return { onMatch }
}

/** The view's words, and every title and aria-label a pointer or reader finds. */
function everythingShown(): string {
  const root = screen.getByTestId('shazam-listen')
  const labels = [...root.querySelectorAll('[title], [aria-label]')].map(
    (el) =>
      `${el.getAttribute('title') ?? ''} ${el.getAttribute('aria-label') ?? ''}`,
  )
  return `${root.textContent ?? ''} ${labels.join(' ')}`
}

const IMPORT_BUDGET_MS = 30_000

let fetchSpy: ReturnType<typeof vi.fn>

beforeEach(() => {
  vi.clearAllMocks()
  fetchSpy = vi.fn(() => Promise.reject(new Error('no network in tests')))
  vi.stubGlobal('fetch', fetchSpy)
  // A browser with Web Speech, so nothing here hides the switch but the build.
  vi.stubGlobal('webkitSpeechRecognition', function SpeechRecognition() {})
  // jsdom has no 2D canvas; the view draws nothing without one.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  for (const id of [
    '@/lib/native-build',
    '@/lib/whisper-service',
    '@/lib/speech-recognition',
    '@/lib/audio-engine',
    '@/lib/audio-registry',
    '@/lib/shazam/live-pitch-buffer',
    '@/lib/shazam/melody-matcher',
  ]) {
    vi.doUnmock(id)
  }
  vi.resetModules()
  localStorage.clear()
})

describe('the Sing view is named Mercury Sing', () => {
  for (const isNative of [false, true]) {
    it(
      `on the ${isNative ? 'phone' : 'web'}, and never says Shazam`,
      async () => {
        await renderSingView(isNative)

        expect(
          screen.getByRole('heading', { name: 'Mercury Sing' }),
        ).toBeInTheDocument()
        expect(everythingShown()).not.toMatch(/shazam/i)
      },
      IMPORT_BUDGET_MS,
    )
  }
})

// The link under the mic goes to the songs view, where a song is added. A
// native build without Cloud adds none, so it draws no link and says
// nothing of uploading (a plain conditional on the constants, which that
// build folds away: assert-bundle.mjs CLOUD OFF). A native build with Cloud
// adds a song with the room's Import a song, so its link is named for that
// and says nothing of uploading either.
describe('the way to add a song from the Sing view', () => {
  it(
    'is the Upload audio instead link on the web',
    async () => {
      await renderSingView(false)

      const link = screen.getByTestId('shazam-upload-link')
      expect(link).toHaveTextContent('Upload audio instead')
      expect(link).toHaveAccessibleName('Upload audio instead')
      expect(link).toHaveAttribute('title', 'Upload audio instead')
    },
    IMPORT_BUDGET_MS,
  )

  it(
    'is the Import a song instead link on a phone with Cloud',
    async () => {
      await renderSingView(true)

      const link = screen.getByTestId('shazam-upload-link')
      expect(link).toHaveTextContent('Import a song instead')
      expect(link).toHaveAccessibleName('Import a song instead')
      expect(link).toHaveAttribute('title', 'Import a song instead')
      expect(everythingShown()).not.toMatch(/upload/i)
    },
    IMPORT_BUDGET_MS,
  )

  it(
    'is not drawn on a phone without Cloud, which says nothing of uploading',
    async () => {
      await renderSingView(true, false)

      expect(screen.queryByTestId('shazam-upload-link')).toBeNull()
      expect(everythingShown()).not.toMatch(/upload/i)
      // The mic is still there to sing into.
      expect(screen.getByTestId('shazam-mic-btn')).toBeInTheDocument()
    },
    IMPORT_BUDGET_MS,
  )
})

describe('speech in the Sing view', () => {
  it(
    'is a switch on the web, and turning it on starts the speech model',
    async () => {
      await renderSingView(false)

      const toggle = screen.getByTestId('shazam-speech-toggle')
      expect(toggle).toHaveTextContent('Speech')
      fireEvent.click(toggle)

      // The engine choice appears with the switch on, Whisper among them.
      expect(screen.getByText('Web Speech API')).toBeInTheDocument()
      expect(screen.getByText('Whisper (Offline)')).toBeInTheDocument()
      expect(spies.whisperConstructed).toHaveBeenCalledTimes(1)
      expect(spies.whisperInit).toHaveBeenCalledTimes(1)
    },
    IMPORT_BUDGET_MS,
  )

  it(
    'is not drawn on the phone, never starts, and singing still finds the song',
    async () => {
      // Whatever an earlier build left behind for speech is ignored.
      localStorage.setItem('pitchperfect_whisper_gain', '3')
      localStorage.setItem('pitchperfect_whisper_interval', '4')
      localStorage.setItem('pitchperfect_shazam_debug', 'true')
      const { onMatch } = await renderSingView(true)

      expect(screen.queryByTestId('shazam-speech-toggle')).toBeNull()
      expect(screen.queryByText('Speech')).toBeNull()
      expect(screen.queryByText('Web Speech API')).toBeNull()
      expect(screen.queryByText('Whisper (Offline)')).toBeNull()

      fireEvent.click(screen.getByTestId('shazam-mic-btn'))
      await waitFor(() =>
        expect(screen.getByTestId('shazam-stop-btn')).not.toBeDisabled(),
      )
      fireEvent.click(screen.getByTestId('shazam-stop-btn'))
      await waitFor(() => expect(onMatch).toHaveBeenCalledTimes(1))
      expect(onMatch.mock.calls[0]?.[0]).toMatchObject({
        candidates: [CANDIDATE],
      })

      expect(spies.whisperConstructed).not.toHaveBeenCalled()
      expect(spies.whisperInit).not.toHaveBeenCalled()
      expect(spies.createSpeechRecognizer).not.toHaveBeenCalled()
      expect(spies.recognizerStart).not.toHaveBeenCalled()
      const urls = fetchSpy.mock.calls.map((call) => String(call[0]))
      expect(
        urls.filter((url) => /huggingface\.co|jsdelivr\.net/.test(url)),
      ).toEqual([])
      expect(urls).toEqual([])
    },
    IMPORT_BUDGET_MS,
  )
})
