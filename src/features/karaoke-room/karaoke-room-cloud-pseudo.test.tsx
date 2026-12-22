// ============================================================
// A song of the singer's own, around the Karaoke room, in the
// pseudo-language
// ============================================================
//
// What a build with Mercury Pitch Cloud says of the songs a singer brings,
// wherever it says it: the list of songs with none in it yet, the songs on
// their way to the stage, a song the device has lost and the server may still
// have, the way to add one from the studio's Sing view, and the guide's steps
// on adding one. Each is opened in English and then turned to the
// pseudo-language, as in the walks of the screens around them. A build
// without Cloud says none of it, which the bundle's own check holds
// (apps/mercurypitch/scripts/assert-bundle.mjs).
//
// The walk is held to every message of karaoke-room.cloud.messages.ts.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  KARAOKE_IMPORT: true,
}))
vi.mock('@/components/karaoke-room.cloud.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ KARAOKE_ROOM_CLOUD: object }>()
  return {
    KARAOKE_ROOM_CLOUD: noteAsked(
      'i18n:karaoke-room-cloud',
      module.KARAOKE_ROOM_CLOUD,
    ),
  }
})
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
vi.mock('@/components/StemMixer', async () => {
  const { MixerStandIn } = await import('./karaoke-mixer.fixture')
  return { StemMixer: MixerStandIn }
})
vi.mock('@/lib/backgrounds/background-surface', () => ({
  useBackgroundSurfaceController: () => ({ resolvedStyle: () => ({}) }),
}))
vi.mock('./KaraokeLibraryImports', () => ({
  LibraryImportHead: () => null,
  LibraryQueueRows: () => null,
  SongNewMark: () => null,
  libraryQueueLength: () => 0,
}))
vi.mock('./karaoke-import-queue', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  importsInFlight: () => 2,
}))
const lost = vi.hoisted(() => ({ picked: 0 }))
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  sessionStemPresence: async () => Promise.resolve('absent'),
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getUvrSession: () => ({
    apiSessionId: 'job-1',
    processingMode: 'server',
    createdAt: lost.picked,
  }),
  getAllUvrSessionsReactive: () => [
    {
      sessionId: 'mine',
      status: 'completed',
      createdAt: 1,
      originalFile: { name: 'Harbour.mp3', size: 1, mimeType: 'audio/mpeg' },
      outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
    },
  ],
}))
vi.mock('@/features/karaoke-night/seed-examples', () => ({
  whenBundledExamplesSeeded: async () => Promise.resolve(),
  exampleManifests: () => [],
}))

import { ShazamListen } from '@/components/ShazamListen'
import { UvrGuide } from '@/components/UvrGuide'
import { setAppLocale } from '@/lib/i18n/locale'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { staged } from './karaoke-mixer.fixture'
import { GOODBYE, openSongs, PAPER } from './karaoke-room.fixture'
import { resetKaraokeRoomForTests } from './karaoke-room-store'
import { KaraokeRoomStage } from './KaraokeRoomStage'
import { sayMissingSong } from './missing-song'

const nothing = (): void => undefined

/** The guide at a step, from 1. */
const openGuide = (step: number): void => {
  render(() => <UvrGuide />)
  // The arrow back and the arrow on stand before the dots.
  const dot = document.querySelectorAll('button')[step + 1]
  if (dot === undefined) throw new Error(`the guide has no step ${step}`)
  fireEvent.click(dot)
}

/** Every screen that says something of a song the singer brings. */
const SCREENS: Readonly<Record<string, () => void>> = {
  'the songs, none brought yet': () => {
    openSongs([GOODBYE])
  },
  "the studio's Sing view": () => {
    render(() => (
      <ShazamListen
        onMatch={nothing}
        onCancel={nothing}
        onSwitchToUpload={nothing}
      />
    ))
  },
  'what the Karaoke tab does': () => openGuide(1),
  'how a song is added': () => openGuide(2),
  'how one is found by singing': () => openGuide(4),
}

const NAMES = [GOODBYE.title, GOODBYE.credit ?? '', PAPER.title]
const plain = (): string[] => plainIn(document.body, NAMES)

/** What the room says of a lost song, by whether the server still has it. */
async function everyNotice(): Promise<string[]> {
  resetNotifications()
  for (const picked of [Date.now(), 0]) {
    lost.picked = picked
    await sayMissingSong(PAPER)
  }
  return notifications().flatMap(({ message, action }) => [
    message,
    action?.label ?? '',
  ])
}

/** The mark on the stage while songs are being split. */
async function badge(): Promise<string> {
  render(() => <KaraokeRoomStage />)
  await vi.waitFor(() => {
    expect(staged.hosted?.stage.badge?.()).toEqual(expect.any(String))
  })
  return staged.hosted?.stage.badge?.() ?? ''
}

beforeEach(() => {
  localStorage.clear()
  staged.hosted = undefined
  resetKaraokeRoomForTests()
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  // jsdom has no 2D canvas; the Sing view draws nothing without one.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("a song of the singer's own in the pseudo-language", () => {
  it.each(Object.entries(SCREENS))(
    'leaves nothing in plain English of %s',
    (_, open) => {
      open()
      // The sweep reads the same screen in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(5)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
    },
  )

  it('says of a lost song, and of songs on their way, in the language of the app', async () => {
    const said = async (): Promise<string[]> => {
      const lines = [...(await everyNotice()), await badge()]
      cleanup()
      return lines
    }
    const english = await said()
    expect(english).toHaveLength(5)
    expect(english.filter((line) => !holdsPlain(line, NAMES))).toEqual([])
    setAppLocale('en-XA')
    const turned = await said()
    expect(turned).toHaveLength(5)
    expect(turned.filter((line) => holdsPlain(line, NAMES))).toEqual([])
  })

  it('has come to every message', async () => {
    forgetAsked()
    for (const open of Object.values(SCREENS)) {
      open()
      cleanup()
    }
    await everyNotice()
    await badge()
    expect(neverAsked('i18n:karaoke-room-cloud')).toEqual([])
  })
})
