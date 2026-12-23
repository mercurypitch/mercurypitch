// ============================================================
// What the Karaoke room says by itself, in English, word for word
// ============================================================
//
// The notices the room raises: a song that is no longer on the device, with
// the way back where there is one; a song that stopped by itself, by where
// its sound went; and where the song and the lyrics are while it plays over
// AirPlay. Then the few words the room hands to others: the gear's name to
// the shell, the songs on their way to the mixer, an artist to the system's
// player, and a title to a song that has none. Each is held whole, on each
// device where it names the one in hand, and with Mercury Pitch Cloud and
// without where that changes it.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/uvr-store'

const build = vi.hoisted(() => ({ cloud: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))
vi.mock('@/components/StemMixer', async () => {
  const { MixerStandIn } = await import('./karaoke-mixer.fixture')
  return { StemMixer: MixerStandIn }
})
vi.mock('@/lib/backgrounds/background-surface', () => ({
  useBackgroundSurfaceController: () => ({ resolvedStyle: () => ({}) }),
}))
vi.mock('./karaoke-import-queue', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  importsInFlight: () => 2,
}))
/** The song of the singer's own that the device has lost, or cannot read. */
const lost = vi.hoisted(() => ({
  presence: 'absent' as 'absent' | 'unknown',
  picked: 0,
  sessions: [] as unknown[],
}))
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  sessionStemPresence: async () => Promise.resolve(lost.presence),
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getUvrSession: () => ({
    apiSessionId: 'job-1',
    processingMode: 'server',
    createdAt: lost.picked,
  }),
  getAllUvrSessionsReactive: () => lost.sessions,
}))
vi.mock('@/features/karaoke-night/seed-examples', () => ({
  whenBundledExamplesSeeded: async () => Promise.resolve(),
  exampleManifests: () => [],
}))

import { followAirPlaySuspicion, resetAirPlaySuspicionForTests, } from '@/stores/airplay-suspicion'
import { setAudioRouteForTests } from '@/stores/audio-route-store'
import type { NativeNowPlaying } from '@/stores/native-shell-store'
import { nativeRunControls, registerNativeDevice, } from '@/stores/native-shell-store'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { phoneHearing, staged } from './karaoke-mixer.fixture'
import { openAirPlay, openStopped, PAPER } from './karaoke-room.fixture'
import { roomLibrary } from './karaoke-room-library'
import { resetKaraokeRoomForTests } from './karaoke-room-store'
import { resetAirPlayHintForTests } from './KaraokeAirPlayHint'
import { KaraokeRoomStage } from './KaraokeRoomStage'
import { sayMissingSong } from './missing-song'

const DAY_MS = 24 * 60 * 60 * 1000

/** The device in hand, by the word the app has for it. */
const DEVICES = [
  ['phone', () => () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsAndroidTablet],
] as const

beforeEach(() => {
  build.cloud = false
  lost.presence = 'absent'
  lost.picked = 0
  lost.sessions = []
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

describe('a song that is no longer on the device', () => {
  /** What the room says of it, and the button it offers with it. */
  const said = async (): Promise<string[]> => {
    resetNotifications()
    await sayMissingSong(PAPER)
    return notifications().flatMap(({ message, action }) =>
      action === undefined ? [message] : [message, action.label],
    )
  }

  it.each(DEVICES)('is said to have left the %s', async (device, act) => {
    const restore = act()
    const gone = `Paper Moon Waltz is no longer on this ${device}.`
    expect(await said()).toEqual([gone, 'Remove'])

    build.cloud = true
    expect(await said()).toEqual([
      `${gone} Remove it, then import it again from Files. Separating it again uses a song.`,
      'Remove',
    ])

    lost.picked = Date.now() - DAY_MS / 2
    expect(await said()).toEqual([
      `${gone} The server still has it, and downloading it again uses no song.`,
      'Download again',
    ])
    restore()
  })

  it.each(DEVICES)(
    'may still be on the %s, which could not read it',
    async (device, act) => {
      const restore = act()
      lost.presence = 'unknown'
      expect(await said()).toEqual([
        `Paper Moon Waltz could not be read from this ${device}. Try it again in a moment.`,
      ])
      restore()
    },
  )
})

describe('a song that stopped by itself', () => {
  it('says so, and offers to play again', () => {
    setAudioRouteForTests('speaker', 'Speaker', 48000)
    expect(saidIn(openStopped())).toEqual(['The sound stopped.', 'Play again'])
  })

  it.each(DEVICES)(
    'says its sound went over AirPlay, and how to have it back on the %s',
    (device, act) => {
      const restore = act()
      const back = `To hear it here, choose this ${device} under AirPlay in Control Center.`
      setAudioRouteForTests('airplay', 'LG C2', 44100)
      expect(saidIn(openStopped())).toEqual([
        'The sound went to LG C2 over AirPlay and stopped.',
        back,
        'Play again',
      ])
      cleanup()
      setAudioRouteForTests('airplay', '', 44100)
      expect(saidIn(openStopped())).toEqual([
        'The sound went over AirPlay and stopped.',
        back,
        'Play again',
      ])
      restore()
    },
  )
})

describe('a song that plays over AirPlay', () => {
  it.each(DEVICES)(
    'says where it plays, and that the lyrics stay on the %s',
    (device, act) => {
      const restore = act()
      const stop = followAirPlaySuspicion()
      const rest = [
        `The lyrics stay on this ${device}.`,
        'Screen Mirroring puts the stage on the TV: open Control Center, tap Screen Mirroring, then choose your TV.',
        'name: Close',
      ]
      setAudioRouteForTests('airplay', 'LG C2', 44100)
      expect(saidIn(openAirPlay())).toEqual([
        'The song is playing on LG C2 over AirPlay.',
        ...rest,
      ])
      cleanup()
      setAudioRouteForTests('airplay', '', 44100)
      expect(saidIn(openAirPlay())).toEqual([
        'The song is playing over AirPlay.',
        ...rest,
      ])
      stop()
      restore()
    },
  )
})

describe('what the room hands to others', () => {
  /** A song of the singer's own, as the device keeps it: named by its file. */
  const kept = (name: string): Partial<UvrSession> => ({
    sessionId: 'mine',
    status: 'completed',
    createdAt: 1,
    originalFile: { name, size: 1, mimeType: 'audio/mpeg' },
    outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
  })

  it('names the gear, the songs on their way and an artist nobody knows', async () => {
    build.cloud = true
    lost.sessions = [kept('Paper Moon Waltz.mp3')]
    const told: (NativeNowPlaying | null)[] = []
    const unregister = registerNativeDevice(phoneHearing(told))
    render(() => <KaraokeRoomStage />)
    await vi.waitFor(() => {
      expect(told.at(-1)?.title).toBe('Paper Moon Waltz')
    })
    expect(told.at(-1)?.artist).toBe('Unknown artist')
    expect(nativeRunControls()?.optionsLabel).toBe('Karaoke options')
    expect(staged.hosted?.stage.badge?.()).toBe('Separating 2')
    unregister()
  })

  it('names a song that has no name', () => {
    lost.sessions = [kept('.mp3')]
    expect(roomLibrary().map((song) => song.title)).toEqual(['Untitled song'])
  })
})
