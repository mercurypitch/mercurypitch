// ============================================================
// The Karaoke room's sheets and notices in the pseudo-language
// ============================================================
//
// The options behind the gear, the songs with their menu, the pictures, and
// what the room says of a song that is gone, that stopped by itself or that
// plays over AirPlay. Every state is opened in English and then turned to
// the pseudo-language: each word comes through the language layer, so what
// still reads the same is a name (a song's, a picture's, a TV's). The songs
// left and the ways to import one are Cloud's, with walks of their own, so
// they are names here and nothing at all.
//
// The walk is held to every message of karaoke-room.messages.ts and of
// lyrics-size.messages.ts.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ cloud: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))
vi.mock('./karaoke-room.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_ROOM } = await importOriginal<{ KARAOKE_ROOM: object }>()
  return { KARAOKE_ROOM: noteAsked('i18n:karaoke-room', KARAOKE_ROOM) }
})
vi.mock('@/features/stem-mixer/lyrics-size.messages', async (original) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { LYRICS_SIZE } = await original<{ LYRICS_SIZE: object }>()
  return { LYRICS_SIZE: noteAsked('i18n:lyrics-size', LYRICS_SIZE) }
})
vi.mock('./KaraokeLibraryImports', () => ({
  LibraryImportHead: () => null,
  LibraryQueueRows: () => null,
  SongNewMark: () => null,
  libraryQueueLength: () => 0,
}))
vi.mock('@/features/backgrounds/PremiumBackgroundPicker', () => ({
  PremiumBackgroundPicker: (props: {
    onSelect: (option: { id: string; label: string }) => boolean
  }) => (
    <button
      data-testid="a-picture"
      onClick={() => props.onSelect({ id: 'tokyo', label: 'Tokyo Cyber' })}
    />
  ),
}))
vi.mock('@/components/StemMixer', async () => {
  const { MixerStandIn } = await import('./karaoke-mixer.fixture')
  return { StemMixer: MixerStandIn }
})
vi.mock('@/lib/backgrounds/background-surface', () => ({
  useBackgroundSurfaceController: () => ({ resolvedStyle: () => ({}) }),
}))
const lost = vi.hoisted(() => ({
  presence: 'absent' as 'absent' | 'unknown',
  sessions: [] as unknown[],
}))
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  sessionStemPresence: async () => Promise.resolve(lost.presence),
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  // Long past the day the server keeps a song.
  getUvrSession: () => ({ processingMode: 'server', createdAt: 0 }),
  getAllUvrSessionsReactive: () => lost.sessions,
}))
vi.mock('@/features/karaoke-night/seed-examples', () => ({
  whenBundledExamplesSeeded: async () => Promise.resolve(),
  exampleManifests: () => [],
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { followAirPlaySuspicion, resetAirPlaySuspicionForTests, } from '@/stores/airplay-suspicion'
import { setAudioRouteForTests } from '@/stores/audio-route-store'
import type { NativeNowPlaying } from '@/stores/native-shell-store'
import { nativeRunControls, registerNativeDevice, } from '@/stores/native-shell-store'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { phoneHearing } from './karaoke-mixer.fixture'
import { pinnedRoomToggle } from './karaoke-pinned-toggle'
import { GOODBYE, notesOf, openAirPlay, openOptions, openPicker, openSongs, openStopped, PAPER, } from './karaoke-room.fixture'
import { roomLibrary } from './karaoke-room-library'
import { resetKaraokeRoomForTests, setKaraokeLyricsSize, setKaraokePinned, } from './karaoke-room-store'
import { resetAirPlayHintForTests } from './KaraokeAirPlayHint'
import { KaraokeRoomStage } from './KaraokeRoomStage'
import { sayMissingSong } from './missing-song'

/** What the options say of the songs left: Cloud's words, a name here. */
const LEFT = { label: 'Songs this month', value: '18 of 20 left' }

/** What is a name on these screens, whatever the language. */
const NAMES = [
  PAPER.title,
  GOODBYE.title,
  GOODBYE.credit ?? '',
  LEFT.label,
  LEFT.value,
  'Tokyo Cyber',
  'LG C2',
]
const plain = (): string[] => plainIn(document.body, NAMES)

/** The sound goes to a TV over AirPlay, by its name or by none. */
const toTheTv = (name: string): void =>
  setAudioRouteForTests('airplay', name, 44100)

/** Every state the room's sheets and its two notices have words for. */
const STATES: Readonly<Record<string, () => void>> = {
  'the options, a song with its notes': () => {
    openOptions(notesOf('has them'), LEFT)
  },
  'the options, a song whose notes can be read': () => {
    openOptions(notesOf('can be read'))
  },
  'the options, a song being read': () => {
    openOptions(notesOf('is being read'))
  },
  'the songs': () => {
    openSongs([PAPER, GOODBYE])
  },
  "a song's menu": () => {
    openSongs([PAPER])
    // The songs stand in for their menu's button, which only a word names.
    const menu = document.querySelector('[aria-haspopup="menu"]')
    if (menu === null) throw new Error('the song has no menu')
    fireEvent.click(menu)
  },
  'the pictures': () => {
    openPicker()
  },
  'a song that stopped': () => {
    setAudioRouteForTests('speaker', 'Speaker', 48000)
    openStopped()
  },
  'a song that stopped on a TV': () => {
    toTheTv('LG C2')
    openStopped()
  },
  'a song that stopped over AirPlay': () => {
    toTheTv('')
    openStopped()
  },
  'a song playing on a TV': () => {
    toTheTv('LG C2')
    openAirPlay()
  },
  'a song playing over AirPlay': () => {
    toTheTv('')
    openAirPlay()
  },
}

/** What the room says of a song it lost, and of one it could not read. */
async function everyNotice(): Promise<string[]> {
  resetNotifications()
  for (const presence of ['absent', 'unknown'] as const) {
    lost.presence = presence
    await sayMissingSong(PAPER)
  }
  return notifications().flatMap(({ message, action }) =>
    action === undefined ? [message] : [message, action.label],
  )
}

/** What a screen reader is told of a picture once it is chosen. */
function chosen(): string {
  openPicker()
  fireEvent.click(screen.getByTestId('a-picture'))
  // The sheet's place for a message is a status too, and empty here.
  const said = screen
    .getAllByRole('status')
    .map((one) => one.textContent)
    .join('')
  cleanup()
  return said
}

/** The names the option beside the gear goes by, one for each choice. */
function everyPinned(): string[] {
  const label = (): string =>
    pinnedRoomToggle(notesOf('has them'))?.label ?? 'none'
  setKaraokePinned('lyrics-size')
  const sizes = (['smaller', 'current', 'bigger'] as const).map((size) => {
    setKaraokeLyricsSize(size)
    return label()
  })
  setKaraokePinned('notes')
  const notes = label()
  setKaraokePinned('play-next')
  return [...sizes, notes, label()]
}

/** A song of the singer's own as the device keeps it, by its file's name. */
const kept = (name: string) => ({
  sessionId: 'mine',
  status: 'completed',
  createdAt: 1,
  originalFile: { name, size: 1, mimeType: 'audio/mpeg' },
  outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
})

/** What the room, a nameless song on its stage, hands to others. */
async function openRoom() {
  lost.sessions = [kept('.mp3')]
  const told: (NativeNowPlaying | null)[] = []
  const unregister = registerNativeDevice(phoneHearing(told))
  render(() => <KaraokeRoomStage />)
  await vi.waitFor(() => {
    expect(told.at(-1)?.title).not.toBeUndefined()
  })
  return {
    /** The gear's name, the song's title and the artist it does not have. */
    handed: (): string[] => [
      nativeRunControls()?.optionsLabel ?? '',
      told.at(-1)?.title ?? '',
      told.at(-1)?.artist ?? '',
    ],
    unregister,
  }
}

beforeEach(() => {
  build.cloud = false
  lost.presence = 'absent'
  lost.sessions = []
  localStorage.clear()
  resetNotifications()
  resetKaraokeRoomForTests()
  resetAirPlaySuspicionForTests()
  resetAirPlayHintForTests()
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})
afterEach(() => {
  cleanup()
  setAudioRouteForTests(null)
  vi.restoreAllMocks()
})

describe('the Karaoke room in the pseudo-language', () => {
  it.each(Object.entries(STATES))(
    'leaves nothing in plain English of %s',
    (_, open) => {
      const stop = followAirPlaySuspicion()
      open()
      // The sweep reads the same screen in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(1)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
      stop()
    },
  )

  it('puts a row and its value together through a message', () => {
    openOptions(notesOf('has them'), LEFT)
    setAppLocale('en-XA')
    // The message has no letter of its own for the sweep to read, only the
    // two names it is given: its brackets say that it came through the layer.
    expect(screen.getByText(LEFT.value).getAttribute('aria-label')).toMatch(
      /^⟦Songs this month: 18 of 20 left.*⟧$/u,
    )
  })

  it('says what a tap did, and names the option beside the gear, in the language of the app', async () => {
    const said = async (): Promise<string[]> => [
      ...(await everyNotice()),
      chosen(),
      ...everyPinned(),
    ]
    const english = await said()
    expect(english).toHaveLength(9)
    expect(english.filter((line) => !holdsPlain(line, NAMES))).toEqual([])
    setAppLocale('en-XA')
    const turned = await said()
    expect(turned).toHaveLength(9)
    expect(turned.filter((line) => holdsPlain(line, NAMES))).toEqual([])
  })

  it('hands on its words anew as the language turns', async () => {
    const room = await openRoom()
    expect(room.handed()).toEqual([
      'Karaoke options',
      'Untitled song',
      'Unknown artist',
    ])
    setAppLocale('en-XA')
    expect(room.handed().map((word) => holdsPlain(word))).toEqual([
      false,
      false,
      false,
    ])
    room.unregister()
  })

  it('has come to every message, on each device', async () => {
    forgetAsked()
    const stop = followAirPlaySuspicion()
    const phone = (): (() => void) => () => undefined
    for (const act of [phone, actAsIpad, actAsAndroidTablet]) {
      const restore = act()
      for (const open of Object.values(STATES)) {
        resetAirPlayHintForTests()
        open()
        cleanup()
      }
      await everyNotice()
      restore()
    }
    chosen()
    everyPinned()
    lost.sessions = [kept('.mp3')]
    expect(roomLibrary().map((song) => song.title)).toEqual(['Untitled song'])
    const room = await openRoom()
    room.unregister()
    stop()
    expect(neverAsked('i18n:karaoke-room')).toEqual([])
    expect(neverAsked('i18n:lyrics-size')).toEqual([])
  })
})
