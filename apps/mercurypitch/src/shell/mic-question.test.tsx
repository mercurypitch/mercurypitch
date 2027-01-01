// ============================================================
// The phone's question for the microphone, and the tap it came from
// ============================================================
//
// The first tap on a microphone has the phone ask for it. The singer
// answers "Allow", and the same tap goes on: nobody taps twice (owner,
// 1 Jan 2027). The question takes the app out of the front, in one of two
// ways: the system says that the app is not active while its page still
// shows, or the page hides as well. The app may be back before the answer
// or a moment after it. A room hears both as the singer leaving and ends
// its start, so each room is tried here with every one of them, and with
// answers that come after 0.2, 3 and 20 seconds.
//
// Only the browser and the system's word are faked. The rooms'
// controllers, the capture, the mic manager, the shell's wiring and the
// audio lease are the real ones.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import type { FakeMedia } from './fake-web-audio.test-fixtures'
import { FakeAudioContext, installFakeMedia, } from './fake-web-audio.test-fixtures'

const system = vi.hoisted(() => ({
  say: (_state: 'active' | 'background'): void => undefined,
}))
vi.mock('@irchiinnuss/mobile-runtime/platform', async (importActual) => ({
  ...(await importActual<object>()),
  onAppState: (handler: (state: 'active' | 'background') => void) => {
    system.say = handler
    return () => undefined
  },
}))
// The phone app's build: a browser's question hides no page.
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))

vi.mock('@/lib/haptics', () => ({
  haptics: {
    tapLight: () => undefined,
    success: () => undefined,
    selection: () => undefined,
  },
}))
vi.mock('@/stores/exercise-history-store', () => ({
  recordExerciseResult: () => undefined,
}))
vi.mock('@/db/services/voiceprint-service', () => ({
  loadLocalVoiceprints: () => [],
}))
vi.mock('@irchiinnuss/mobile-runtime/asset-fetch', () => ({
  fetchAssetRead: () => Promise.reject(new Error('no assets in a test')),
}))

const {
  acquireSharedAudioContext,
  holdSharedAudioContextInBackground,
  resetSharedAudioContext,
} = await import('@irchiinnuss/audio-io')
const { installNativeShell } = await import('../infrastructure/native-shell')
const { registerNativeDevice } = await import('@/stores/native-shell-store')
const { micManager } = await import('@/lib/mic-manager')
const { releaseMicLock } = await import('@/lib/mic-lock')
const { useLipController } =
  await import('@/features/lip-roll/useLipController')
const { useNgController } = await import('@/features/ng-slides/useNgController')
const { useEchoController } = await import('@/features/echo/useEchoController')
const { useLongNoteController } =
  await import('@/features/long-note/useLongNoteController')
const { useHomeNoteController } =
  await import('@/features/home-note/useHomeNoteController')
const { useHarmonyController } =
  await import('@/features/harmony/useHarmonyController')
const { useLeapController } = await import('@/features/leap/useLeapController')
const { useFirstNoteController } =
  await import('@/features/first-note/useFirstNoteController')
const { useSingCapture } = await import('@/features/ear-lab/use-sing-capture')
const { useSungStart } = await import('@/features/ear-lab/use-sung-start')
const { useFirstNote } = await import('../onboarding/useFirstNote')
const { useRange } = await import('../onboarding/useRange')
const { useLine } = await import('../onboarding/useLine')
const { createLegendTake } = await import('./legend/legend-take')
const { AudioEngine } = await import('@/lib/audio-engine')
const { useStemMixerMicController } =
  await import('@/features/stem-mixer/useStemMixerMicController')
const lipStore = await import('@/stores/lip-roll-store')
const ngStore = await import('@/stores/ng-slides-store')
const echoStore = await import('@/stores/echo-store')
const { rememberLongNote } =
  await import('@/features/long-note/remembered-note')

/** One room, as its screen makes it: the singer's tap, and where it is. */
interface Room {
  readonly tap: () => void
  /** The tap led somewhere: the room hears the singer, or sounds for them. */
  readonly goes: () => boolean
  readonly phase: () => string
}

const kit = (room: {
  start: () => void
  state: () => { phase: string }
}): Room => {
  const rest = room.state().phase
  return {
    tap: room.start,
    goes: () => ![rest, 'starting', 'blocked'].includes(room.state().phase),
    phase: () => room.state().phase,
  }
}

const first = (room: {
  tapMic: () => void
  state: () => { phase: string }
}): Room => {
  const { goes, phase } = kit({ start: room.tapMic, state: room.state })
  return { tap: room.tapMic, goes, phase }
}

const LEGEND = {
  id: 'legend-1',
  slug: 'a-legend',
  title: 'A legend',
  description: '',
  featType: 'range',
  voiceTypeSplit: null,
  difficulty: 'hard',
  targetItems: [
    {
      id: 1,
      note: { midi: 60, name: 'C', octave: 4, freq: 261.63 },
      duration: 1,
      startBeat: 0,
    },
  ],
  targetScore: 70,
  hearItUrl: null,
  startsAt: '2026-10-26T00:00:00Z',
  endsAt: '2026-11-23T00:00:00Z',
  rewardBadgeId: null,
  founderScore: 88,
  founderTrace: null,
  status: 'active',
} as unknown as Parameters<ReturnType<typeof createLegendTake>['start']>[0]

/** The Ear Lab's sung drills: one start, on the lab's own engine. */
const earLab = (): Room => {
  const lease = acquireSharedAudioContext('ear-lab')
  const capture = useSingCapture(
    {
      init: async () => undefined,
      resume: async () => {
        await lease.unlock()
      },
      getAudioContext: () => lease.ensure(),
    },
    'ear-lab',
  )
  const sung = useSungStart(capture)
  let ran = false
  return {
    tap: () => {
      void sung.start(
        () => true,
        (sings) => {
          ran = sings
        },
      )
    },
    goes: () => ran && capture.held(),
    phase: () => (ran ? 'run' : sung.waiting() ? 'starting' : 'rest'),
  }
}

/** Sing's microphone, on the engine's own clock. */
const sing = (): Room => {
  const engine = new AudioEngine()
  let on = false
  return {
    tap: () => {
      void engine.startMic().then((opened) => {
        on = opened
      })
    },
    goes: () =>
      on &&
      engine.isMicActive() &&
      engine.getAudioContext()?.state === 'running',
    phase: () => (on ? 'on' : 'rest'),
  }
}

/** Karaoke's microphone, which the party sings into. */
const karaoke = (): Room => {
  const ctx = new FakeAudioContext() as unknown as AudioContext
  const mic = useStemMixerMicController({
    getAudioCtx: () => ctx,
    ensureAudioCtx: () => ctx,
    getCurrentTime: () => 0,
    getPlaying: () => false,
  } as unknown as Parameters<typeof useStemMixerMicController>[0])
  return {
    tap: () => void mic.toggleMic(),
    goes: mic.micActive,
    phase: () => (mic.micActive() ? 'on' : 'rest'),
  }
}

const ROOMS: Record<string, () => Room> = {
  'the first visit: first note': () =>
    first(useFirstNote({ greeted: true, still: () => true })),
  'the first visit: range': () => first(useRange({ still: () => true })),
  'the first visit: line': () =>
    first(useLine({ tonic: () => 57, still: () => true })),
  'Lip roll': () => kit(useLipController()),
  'Ng slides': () => kit(useNgController()),
  'Long note': () => kit(useLongNoteController()),
  Echo: () => kit(useEchoController()),
  'Home note': () => kit(useHomeNoteController()),
  Harmony: () => kit(useHarmonyController()),
  Leap: () => kit(useLeapController()),
  'First note': () => kit(useFirstNoteController()),
  Legend: () => {
    const take = createLegendTake()
    return kit({
      start: () => take.start(LEGEND, 'practice'),
      state: take.state,
    })
  },
  'Ear Lab': earLab,
  Sing: sing,
  Karaoke: karaoke,
}
const NAMES = Object.keys(ROOMS)

// ── The phone ───────────────────────────────────────────────────

let media: FakeMedia
let shown: 'visible' | 'hidden' = 'visible'
let frames: FrameRequestCallback[] = []
/** The question's answer: the track, or a refusal. */
let allow = (): void => undefined
let refuse = (): void => undefined

const page = (now: 'visible' | 'hidden'): void => {
  shown = now
  document.dispatchEvent(new Event('visibilitychange'))
}

/** How the app is out of the front while the question stands. */
const AWAY = {
  'the app not active': {
    goes: () => system.say('background'),
    comes: () => system.say('active'),
  },
  'the page hidden too': {
    goes: () => {
      system.say('background')
      page('hidden')
    },
    comes: () => {
      page('visible')
      system.say('active')
    },
  },
} as const
const WAYS = Object.keys(AWAY) as (keyof typeof AWAY)[]

async function settle(): Promise<void> {
  for (let i = 0; i < 30; i++) await Promise.resolve()
}

/** `ms` of wall clock: timers, frames and the audio clock together. */
async function run(ms: number): Promise<void> {
  const step = 20
  for (let left = ms; left > 0; left -= step) {
    vi.advanceTimersByTime(step)
    for (const ctx of FakeAudioContext.made) ctx.advance(step / 1000)
    const due = frames
    frames = []
    for (const callback of due) callback(performance.now())
    await settle()
  }
}

let stopShell = (): void => undefined

beforeEach(async () => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'performance',
      'Date',
    ],
  })
  frames = []
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.push(callback)
    return frames.length
  })
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
  vi.stubGlobal('AudioContext', FakeAudioContext)
  FakeAudioContext.made = []
  shown = 'visible'
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => shown)
  vi.spyOn(document, 'hidden', 'get').mockImplementation(
    () => shown === 'hidden',
  )
  media = installFakeMedia()
  const real = navigator.mediaDevices.getUserMedia
  navigator.mediaDevices.getUserMedia = async (constraints) =>
    new Promise((resolve, reject) => {
      allow = () => {
        resolve(real(constraints))
      }
      refuse = () => {
        reject(Object.assign(new Error('no'), { name: 'NotAllowedError' }))
      }
    })
  resetSharedAudioContext({
    createContext: () => new FakeAudioContext() as unknown as AudioContext,
  })
  stopShell = installNativeShell()
  registerNativeDevice({
    micStopsOtherApps: true,
    acquireAudio: (owner, options) => acquireSharedAudioContext(owner, options),
    keepAwake: () => undefined,
    holdAudioInBackground: (owner) => holdSharedAudioContextInBackground(owner),
    nowPlaying: () => undefined,
    onMediaAction: () => () => undefined,
    pictureInPictureAutoEnter: () => undefined,
    onPictureInPicture: () => () => undefined,
    pictureInPictureLyrics: null,
  })
  lipStore.rememberLipNote(52)
  ngStore.rememberNgNote(52)
  echoStore.rememberEchoRoot(52)
  rememberLongNote(57, true)
  await micManager.forceReleaseAll()
})

afterEach(async () => {
  await micManager.forceReleaseAll()
  releaseMicLock()
  stopShell()
  resetSharedAudioContext()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
})

/** A room with its question up: tapped once, the app out of the front. */
async function asked(
  name: string,
  way: keyof typeof AWAY,
): Promise<Room & { dispose: () => void }> {
  const room = createRoot((dispose) => ({ ...ROOMS[name](), dispose }))
  room.tap()
  // Long note sounds its note first: the question comes up after that.
  for (let i = 0; i < 200 && media.asked.length === 0; i++) {
    await run(20)
    if (micManager.getConsumers().length > 0) break
  }
  AWAY[way].goes()
  return room
}

describe.each(NAMES)('%s', (name) => {
  describe.each(WAYS)('%s while the phone asks', (way) => {
    it.each([200, 3000, 20_000])(
      'goes on from the one tap, allowed after %i ms, the app back just before',
      async (ms) => {
        const room = await asked(name, way)
        await run(ms)
        AWAY[way].comes()
        allow()
        await run(400)
        expect(room.goes(), room.phase()).toBe(true)
        expect(media.live()).toBe(1)
        room.dispose()
      },
    )

    it.each([200, 3000, 20_000])(
      'goes on from the one tap, allowed after %i ms, the app back a moment later',
      async (ms) => {
        const room = await asked(name, way)
        await run(ms)
        allow()
        await run(300)
        AWAY[way].comes()
        await run(400)
        expect(room.goes(), room.phase()).toBe(true)
        expect(media.live()).toBe(1)
        room.dispose()
      },
    )

    it('stays where it is when the phone is told no', async () => {
      const room = await asked(name, way)
      await run(3000)
      AWAY[way].comes()
      refuse()
      await run(400)
      expect(room.goes(), room.phase()).toBe(false)
      expect(media.live()).toBe(0)
      room.dispose()
    })
  })

  // Sing and Karaoke keep a mic that is on for 20 s behind another app
  // (mic-manager.ts), so a look at the lyrics elsewhere doesn't end it.
  it.skipIf(['Sing', 'Karaoke'].includes(name))(
    'opens nothing for a singer who left and did not come back',
    async () => {
      const room = await asked(name, 'the page hidden too')
      await run(3000)
      allow()
      await run(8000)
      expect(room.goes(), room.phase()).toBe(false)
      expect(media.live()).toBe(0)
      room.dispose()
    },
  )
})
