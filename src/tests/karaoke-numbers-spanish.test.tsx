// ============================================================
// Karaoke's numbers in Spanish
// ============================================================
//
// How far a song has got is "43 %" there, with a space that does not break,
// a size "9,5 MB", and a song long enough for more than ten thousand samples
// of the voice counts them "10.240/25.600". The pseudo-language's walks find
// a number that code writes by hand; here are the real screens in Spanish:
// the stage, the room's options, the finder, the studio's Sing view and its
// results, a score, a song's card and the songs of the other devices.
//
// They are walked once, before the tests: a language is loaded once in a file
// and is gone after its first test.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { SongManifest } from '@/db/entities'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  KARAOKE_IMPORT: true,
}))
vi.mock('@/lib/debug-tools', () => ({ DEBUG_TOOLS: false }))
vi.mock('@/lib/audio-engine', () => ({
  AudioEngine: class {
    init(): void {}
    destroy(): void {}
  },
}))
vi.mock('@/lib/audio-registry', () => ({
  audioRegistry: { register: vi.fn(), unregister: vi.fn() },
}))
vi.mock('@/lib/shazam/live-pitch-buffer', async () => {
  const { MicrophoneStandIn } =
    await import('@/components/__tests__/sing-view.fixture')
  return { LivePitchBuffer: MicrophoneStandIn }
})
vi.mock('@/lib/shazam/onset-detector', async () => {
  const { onsetsStandIn } =
    await import('@/components/__tests__/sing-view.fixture')
  return onsetsStandIn
})
vi.mock('@/lib/shazam/melody-matcher', async () => {
  const { matchStandIn } =
    await import('@/components/__tests__/sing-view.fixture')
  return { matchPitchContourWithMeta: matchStandIn }
})
vi.mock('@/features/mercury-sing/mercury-sing-engine', async () => {
  const { createEngineStandIn } =
    await import('@/features/karaoke-room/karaoke-find.fixture')
  return { createMercurySingEngine: createEngineStandIn }
})
vi.mock('@/features/karaoke-room/karaoke-notes-reader', async () => {
  const { notesReaderStandIn } =
    await import('@/features/karaoke-room/karaoke-find.fixture')
  return notesReaderStandIn
})
vi.mock('@/db/services/song-manifest-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  syncLibraryList: async (): Promise<Partial<SongManifest>[]> =>
    Promise.resolve([
      {
        title: 'Harbour Lights',
        quality: 'lossless',
        stemsJson: JSON.stringify({ vocal: { bytes: 8_800_000 } }),
      },
    ]),
}))

import { SCORE, scoreCard } from '@/components/__tests__/karaoke-score.fixture'
import { hosting, renderStage, stubStageBrowser, } from '@/components/__tests__/karaoke-stage.fixture'
import { openResults, openSing } from '@/components/__tests__/sing-view.fixture'
import { songCard } from '@/components/__tests__/song-card.fixture'
import { RestCountdownDots } from '@/components/RestCountdownDots'
import { ShazamListen } from '@/components/ShazamListen'
import { ShazamResults } from '@/components/ShazamResults'
import { UvrLibraryElsewhere } from '@/components/UvrLibraryElsewhere'
import { listen, openFinder, } from '@/features/karaoke-room/karaoke-find.fixture'
import { notesOf, openOptions, } from '@/features/karaoke-room/karaoke-room.fixture'
import { KaraokeFindSheet } from '@/features/karaoke-room/KaraokeFindSheet'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { englishNumbersIn } from '@/tests/helpers/english-numbers'
import { saidIn } from '@/tests/helpers/said-in'

const on = (): boolean => true
const MB = 1024 * 1024

/** Each screen: how it is opened, and numbers it has to say. */
const SCREENS: Record<string, { open: () => unknown; says: string[] }> = {
  'the stage while the notes are found': {
    open: () =>
      renderStage({
        hosted: hosting({ noteGlyphs: on }),
        notesAnalyzing: on,
        notesProgress: () => 42.6,
      }),
    says: ['43\u00a0%'],
  },
  'the stage while the song comes in': {
    open: () =>
      renderStage({
        loading: on,
        loadPhase: () => 'downloading',
        loadedBytes: () => 4_200_000,
        totalBytes: () => 10_000_000,
      }),
    says: ['4,0\u00a0MB de 9,5\u00a0MB', 'value: 4,0\u00a0MB de 9,5\u00a0MB'],
  },
  'the music level as it is set': {
    open: () => {
      renderStage()
      fireEvent.keyDown(screen.getByTestId('mobile-music-level'), {
        key: 'ArrowUp',
      })
    },
    says: ['100\u00a0%'],
  },
  'the dots of a rest, between two lines': {
    open: () =>
      render(() => (
        <RestCountdownDots
          dotCount={2}
          elapsed={() => 13}
          gapEnd={22}
          gapStart={12.34}
          onSeek={() => undefined}
        />
      )),
    says: ['Ir al segundo 12,34', 'Ir al segundo 17,34'],
  },
  'the options of a song being read': {
    open: () => openOptions(notesOf('is being read')),
    says: ['43\u00a0%', '70\u00a0%'],
  },
  'the finder, a song getting ready': {
    open: async () => {
      listen({
        status: 'listening',
        songs: [{ notes: { kind: 'reading', percent: 40 }, miss: null }],
      })
      openFinder(KaraokeFindSheet)
      await screen.findByTestId('karaoke-find-status')
    },
    says: ['40\u00a0%'],
  },
  "the studio's Sing view as it listens": {
    open: async () => {
      localStorage.setItem('pitchperfect_shazam_auto', 'true')
      await openSing(ShazamListen, 'singing')
    },
    says: ['95\u00a0%', '88\u00a0%'],
  },
  'the songs it found': {
    open: () => openResults(ShazamResults),
    says: ['96\u00a0%', '12\u00a0%'],
  },
  'the score of a long song': {
    open: () =>
      scoreCard('idle', {
        ...SCORE,
        accuracyPct: 88,
        matchedNotes: 10_240,
        totalNotes: 25_600,
      }),
    says: ['88\u00a0%', '10.240/25.600', '±62\u00a0¢'],
  },
  'a song on its way': {
    open: () => songCard({ status: 'processing', progress: 40 }),
    says: ['40\u00a0%'],
  },
  "a song's day and its sizes": {
    open: () =>
      songCard({
        stemMeta: {
          vocal: { size: 6.25 * MB },
          instrumental: { size: 7 * MB },
        },
      }),
    says: ['3/11/2026 ', '17,25\u00a0MB\n', 'Pistas 13,25\u00a0MB'],
  },
  'the songs of the other devices': {
    open: async () => {
      render(() => <UvrLibraryElsewhere />)
      await screen.findByTitle('Harbour Lights')
    },
    says: ['8,4\u00a0MB'],
  },
}

/** What each screen says, a line each, and the lines with English marks. */
const walked = new Map<string, { said: string; english: string[] }>()

beforeAll(async () => {
  stubStageBrowser()
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  // jsdom has no 2D canvas; the Sing view draws nothing without one.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  await loadLocale('es')
  setAppLocale('es')
  for (const [name, { open }] of Object.entries(SCREENS)) {
    await open()
    walked.set(name, {
      said: saidIn(document.body).join('\n'),
      english: englishNumbersIn(document.body),
    })
    cleanup()
  }
})

afterAll(() => {
  setAppLocale('en')
  localStorage.clear()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe("Karaoke's numbers in Spanish", () => {
  it.each(Object.entries(SCREENS))('are Spanish on %s', (name, { says }) => {
    const { said, english } = walked.get(name) ?? { said: '', english: [name] }
    // The license of an example song: a version, not a number.
    expect(english.filter((line) => !line.includes('CC BY 4.0'))).toEqual([])
    for (const number of says) expect(said).toContain(number)
  })
})
