// ============================================================
// The name Mercury Sing gives a song that has none, in English
// ============================================================
//
// A fingerprint can be kept without a file name, and a row with no words
// cannot be picked, so the engine names the song itself. The engine is the
// real one, with what it cannot have in a test stood in for: the microphone,
// the matcher and the fingerprints.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

vi.mock('@/lib/audio-engine', () => ({
  AudioEngine: class {
    init(): void {}
    destroy(): void {}
    stopTone(): void {}
    stopAllNotes(): void {}
  },
}))
vi.mock('@/lib/shazam/live-pitch-buffer', () => ({
  LivePitchBuffer: class {
    async start(): Promise<boolean> {
      return Promise.resolve(true)
    }
    cancel(): void {}
    getCurrentFrames() {
      return Array.from({ length: 400 }, (_, i) => ({
        time: i / 100,
        pitch: { frequency: 220, clarity: 0.9 },
      }))
    }
    getElapsed(): number {
      return 0
    }
  },
}))
vi.mock('@/lib/shazam/onset-detector', () => ({
  detectOnsets: () => [{ time: 0 }, { time: 1 }, { time: 2 }],
  segmentNotes: () => ({
    noteSequence: [60, 62, 64],
    ioiSequence: [1, 1],
    noteDurations: [1, 1, 1],
  }),
}))
/** Two songs a matcher can find: one kept with its name, one without. */
vi.mock('@/lib/shazam/melody-matcher', () => ({
  matchPitchContour: () =>
    ['Harbour.mp3', '.mp3'].map((name, at) => ({
      melodyId: `stem:${String(at)}`,
      name,
      confidence: 60 - at,
      source: 'stem',
      sessionId: String(at),
      matchOffsetSec: 30,
      breakdown: {
        pitchScore: 1,
        intervalScore: 1,
        chromaScore: 1,
        rhythmScore: 1,
        lengthBonus: 1,
      },
    })),
}))
vi.mock('@/lib/shazam/melody-fingerprints', () => ({
  addStemFingerprint: () => undefined,
  hasStemFingerprint: () => true,
  loadStemFingerprints: async () => Promise.resolve(0),
}))

import { createMercurySingEngine } from './mercury-sing-engine'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('names a song kept without a name', async () => {
  const { engine, dispose } = createRoot((end) => ({
    dispose: end,
    engine: createMercurySingEngine(
      {
        songs: async () =>
          Promise.resolve(
            ['0', '1'].map((id) => ({ sessionId: id, name: id })),
          ),
        fingerprint: async () => Promise.resolve(null),
        launch: () => undefined,
      },
      () => undefined,
    ),
  }))
  await vi.waitFor(() => expect(engine.status()).toBe('listening'))
  vi.advanceTimersByTime(1500)
  expect(engine.candidates().map((song) => song.name)).toEqual([
    'Harbour',
    'Your song',
  ])
  engine.dispose()
  dispose()
})
