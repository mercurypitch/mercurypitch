// ============================================================
// A mic check in every state a visitor can bring it to
// ============================================================
//
// The panel as Settings shows it, driven from outside: inputs are plugged in
// and pulled out, a browser answers the question or is not asked, another tab
// or another feature takes the microphone, a voice sings into it or nothing
// comes. The roster, the analysis, the timeline and every word are the real
// ones. The English pins and the pseudo-language walk open the same states.
//
// A test that uses this mocks the two edges that `plugIn` answers for:
//
//   vi.mock('@/lib/voice-session', () => ({ createVoiceSession: vi.fn() }))
//   vi.mock('@/lib/mic-lock', async (original) => ({
//     ...(await original<object>()),
//     micLockStatus: vi.fn(),
//     onMicLockChange: vi.fn(),
//   }))

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import type { FakeMediaDevices } from '@/lib/audio-input/fake-devices.fixture'
import { audioInput, fakeMediaDevices, fakeStream, fakeTrack, } from '@/lib/audio-input/fake-devices.fixture'
import type { MicError } from '@/lib/mic-errors'
import { classifyError, heldElsewhere, NO_CAPTURE } from '@/lib/mic-errors'
import type { MicLockRecord } from '@/lib/mic-lock'
import { micLockStatus, onMicLockChange } from '@/lib/mic-lock'
import { micManager } from '@/lib/mic-manager'
import type { OpenResult, ProbeResult, VoiceSession } from '@/lib/voice-session'
import { createVoiceSession } from '@/lib/voice-session'
import type { FakeCapture } from './fake-capture.fixture'
import { fakeCapture, sine } from './fake-capture.fixture'
import { MicCheckPanel } from './MicCheckPanel'
import { MIC_CHECK_ID } from './useMicCheckController'

/** Inputs as their makers name them: one of each kind, and one of none. */
export const NAMES = {
  scarlett: 'Scarlett 4i4 USB',
  airpods: 'AirPods Pro',
  brio: 'Logitech BRIO',
  jabra: 'Jabra Evolve Headset',
  tv: 'LG HDMI',
  krisp: 'Krisp',
  mix: 'Stereo Mix',
  realtek: 'Realtek',
  line: 'Line 6',
} as const

export type InputName = keyof typeof NAMES

/** What else on the panel somebody else wrote: the maker of a loudspeaker, the
 *  page in the other tab, and the browser of a failure it has no kind for. */
const SPEAKER = 'Genelec'
const TAB_TITLE = 'Ear Lab'
const BROWSERS_OWN = 'Lautstärke: 0'
export const OTHERS_WORDS: readonly string[] = [
  SPEAKER,
  TAB_TITLE,
  BROWSERS_OWN,
]

const EVERY_INPUT = Object.keys(NAMES) as InputName[]

/** What else this tab can be doing with the microphone, by the ids its
 *  features hold it under. The last two have no name of their own. */
export const HOLDERS = [
  'studio-record',
  'studio-inputs',
  'practice-engine',
  'audio-engine',
  'stem-mixer',
  'voice-control',
  'routine',
  'mic-latency-wizard',
  'guitar-night-listening',
  'voice-history-freeform-3',
  'voice-mirror-cosmic',
  'glass',
  'first-light-voiceprint',
  'ear-home-drill',
  '--',
] as const

/** The edges of the check, and the handles a state turns them by. */
interface World {
  devices: FakeMediaDevices
  capture: FakeCapture
  track: MediaStreamTrack
  context: AudioContext & { state: string }
  /** What the session answers as it opens. */
  opening: Promise<OpenResult>
  /** What the check hears once it asked for another input. */
  over: () => ProbeResult
  /** Who holds the microphone: the shared stream, and an input of its own. */
  hold: (consumers: readonly string[], scoped?: string) => void
  /** Another tab takes the microphone. */
  lock: (holder: MicLockRecord) => void
  permission: EventTarget & { state: PermissionState }
}

let world: World
/** The inputs the browser gives no name for, in the state being opened. */
let nameless: readonly InputName[] = []

const nameOf = (key: InputName): string =>
  nameless.includes(key) ? '' : NAMES[key]

const input = (key: InputName): MediaDeviceInfo => audioInput(key, nameOf(key))

/** The role a Chromium browser lists in front of the inputs. */
const role = (
  deviceId: 'default' | 'communications',
  of: InputName,
): MediaDeviceInfo =>
  audioInput(deviceId, nameOf(of) === '' ? '' : `Role - ${nameOf(of)}`, of)

const output = (deviceId: string, label: string): MediaDeviceInfo =>
  ({ ...audioInput(deviceId, label), kind: 'audiooutput' }) as MediaDeviceInfo

/** Two inputs: an interface and the computer's own microphone, one of them
 *  the default. Plugged in where a state says nothing else. */
const two = (first: InputName = 'scarlett'): MediaDeviceInfo[] => [
  role('default', first),
  input('scarlett'),
  input('realtek'),
]

/** A moment for what waits: a burst of device events, a promise, frames. */
const after = (ms: number): Promise<unknown> => vi.advanceTimersByTimeAsync(ms)

/** A browser that says this of the permission, or nothing at all of it. */
function permissionIs(state: PermissionState | 'unsaid'): void {
  world.permission = Object.assign(new EventTarget(), {
    state: state === 'unsaid' ? 'prompt' : state,
  })
  Object.defineProperty(navigator, 'permissions', {
    configurable: true,
    value:
      state === 'unsaid'
        ? undefined
        : { query: () => Promise.resolve(world.permission) },
  })
}

/** The capture track the check opens: this input's, and what it says of
 *  itself. */
function opensOn(key: InputName, settings?: MediaTrackSettings): void {
  world.track = fakeTrack({
    label: nameOf(key),
    deviceId: key,
    groupId: key,
    settings,
  })
  vi.mocked(micManager.getStream).mockReturnValue(fakeStream(world.track))
}

/** The check hears one particular input, and not whatever is the default. */
function pinnedTo(key: InputName): void {
  vi.mocked(micManager.getPreferredDevice).mockReturnValue(key)
  opensOn(key)
}

/** An audio context that can say it was interrupted, as Safari's does. */
function contextOf(capture: FakeCapture): World['context'] {
  const events = new EventTarget()
  return Object.assign(capture.context, {
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
    dispatchEvent: events.dispatchEvent.bind(events),
  })
}

/** Plugs a fresh world in, before each state. The browser gives no name for
 *  the inputs listed here. */
export function plugIn(without: readonly InputName[] = []): void {
  nameless = without
  vi.useFakeTimers({
    toFake: [
      'Date',
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'performance',
      'requestAnimationFrame',
      'cancelAnimationFrame',
    ],
    now: new Date(2026, 4, 8, 12),
  })
  localStorage.clear()
  // jsdom has no 2D canvas; the stage then draws nothing.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  let tell: Parameters<typeof micManager.subscribe>[0] = () => undefined
  let tellLock: Parameters<typeof onMicLockChange>[0] = () => undefined
  const capture = fakeCapture()
  world = {
    devices: fakeMediaDevices(two()),
    capture,
    track: fakeTrack(),
    context: contextOf(capture),
    opening: Promise.resolve({ ok: true }),
    over: () => 'ok',
    hold: (consumers, scoped) =>
      tell({
        active: consumers.length > 0,
        error: null,
        consumers,
        blockedBy: null,
        scoped: scoped ?? null,
      }),
    lock: (holder) => {
      vi.mocked(micLockStatus).mockReturnValue('other')
      tellLock('other', holder)
    },
    permission: Object.assign(new EventTarget(), { state: 'granted' as const }),
  }
  vi.spyOn(micManager, 'getStream').mockReturnValue(null)
  vi.spyOn(micManager, 'getPreferredDevice').mockReturnValue(null)
  vi.spyOn(micManager, 'getError').mockReturnValue(null)
  vi.spyOn(micManager, 'takeOverFromOtherTab').mockResolvedValue(false)
  vi.spyOn(micManager, 'subscribe').mockImplementation((listener) => {
    tell = listener
    world.hold([])
    return () => undefined
  })
  vi.mocked(micLockStatus).mockReturnValue('free')
  vi.mocked(onMicLockChange).mockImplementation((listener) => {
    tellLock = listener
    return () => undefined
  })
  vi.mocked(createVoiceSession).mockImplementation(
    () =>
      ({
        open: () => world.opening,
        probe: () => Promise.resolve('ok'),
        context: () => world.context,
        useDevice: () => Promise.resolve(world.over()),
        close: () => undefined,
      }) as unknown as VoiceSession,
  )
  permissionIs('granted')
  opensOn('scarlett')
}

/** Takes the check off the page and gives the browser back. */
export function unplug(): void {
  cleanup()
  world.devices.restore()
  Reflect.deleteProperty(navigator, 'permissions')
  vi.useRealTimers()
  vi.restoreAllMocks()
}

const panel = (): HTMLElement =>
  document.querySelector<HTMLElement>('[data-testid="mic-check"]')!

/** The panel on the page, once it has listed what is plugged in. */
async function open(): Promise<HTMLElement> {
  render(() => <MicCheckPanel />)
  await after(0)
  return panel()
}

const click = async (button: Element | null | undefined): Promise<void> => {
  fireEvent.click(button!)
  await after(0)
}

/** A check that runs, on what the world has it open. */
async function checking(): Promise<HTMLElement> {
  await open()
  await click(panel().querySelector('[data-testid="mic-check-start"]'))
  return panel()
}

/** The button beside the verdict. */
const act = (): Promise<void> =>
  click(
    panel()
      .querySelector('[data-testid="mic-check-verdict"]')
      ?.querySelector('button'),
  )

/** The button on the computer's own microphone, in the list. */
const pickRealtek = (): Promise<void> =>
  click(
    [...panel().querySelectorAll('li')]
      .find((row) => row.querySelector('button') !== null)
      ?.querySelector('button'),
  )

const plug = async (devices: MediaDeviceInfo[]): Promise<HTMLElement> => {
  world.devices.list(devices)
  world.devices.change()
  await after(300)
  return panel()
}

/** Every kind of input in the list, and this one the default. */
const byDefault = (key: InputName): Promise<HTMLElement> => {
  world.devices.list([role('default', key), ...EVERY_INPUT.map(input)])
  return open()
}

/** The track says something of itself, as it does when the system pauses it. */
async function trackSays(
  type: 'mute' | 'unmute' | 'ended',
  facts: object,
): Promise<HTMLElement> {
  Object.assign(world.track, facts)
  world.track.dispatchEvent(new Event(type))
  await after(0)
  return panel()
}

async function permissionTurns(state: PermissionState): Promise<HTMLElement> {
  world.permission.state = state
  world.permission.dispatchEvent(new Event('change'))
  await after(0)
  return panel()
}

const anotherTab = (): void =>
  world.lock({ tabId: 'another', label: TAB_TITLE, at: 0 })

/** A microphone that would not open, for this reason. The session hands the
 *  sentence on as text, as the real one does. */
function refused(error: MicError): Promise<HTMLElement> {
  vi.mocked(micManager.getError).mockReturnValue(error)
  world.opening = Promise.resolve({ ok: false, message: error.message })
  return checking()
}

const failure = (name: string, message = ''): MicError =>
  classifyError({ name, message })

/** What comes through from now on, and the time it takes to hear it. */
async function comes(samples: Float32Array, ms: number): Promise<HTMLElement> {
  world.capture.play(samples)
  await after(ms)
  return panel()
}

const VOICE = new Float32Array(2048).fill(0.02)
/** Not nothing, as a mute is, and far below any voice. */
const QUIET_ROOM = new Float32Array(2048).fill(0.0004)

/** A voice this many cents off A4. */
const sung = async (cents: number): Promise<HTMLElement> => {
  await checking()
  return comes(sine(440 * 2 ** (cents / 1200), 0.3), 1000)
}

export const STATES = {
  // ── Before a check ──
  'nothing checked yet': open,
  'no name for any input yet': () => {
    permissionIs('prompt')
    world.devices.list([audioInput('', ''), audioInput('', ''), output('', '')])
    return open()
  },
  'nothing plugged in, in a browser that says nothing of the permission':
    () => {
      permissionIs('unsaid')
      world.devices.list([])
      return open()
    },

  'a webcam is the default': () => byDefault('brio'),
  'a monitor is the default': () => byDefault('tv'),
  'a virtual input is the default': () => byDefault('krisp'),
  "the computer's own sound is the default": () => byDefault('mix'),

  // ── It opens, or does not ──
  'it opens': () => {
    world.opening = new Promise(() => undefined)
    return checking()
  },
  'the question closed without an answer': () => {
    permissionIs('prompt')
    return refused(failure('NotAllowedError'))
  },
  'the site is blocked': () => {
    permissionIs('denied')
    return refused(failure('NotAllowedError'))
  },
  'another app has it': () => refused(failure('NotReadableError')),
  'there is no microphone': () => refused(failure('NotFoundError')),
  'the browser cannot use one': () => refused(failure(NO_CAPTURE)),
  'the browser says why in its own words': () =>
    refused(failure('OverconstrainedError', BROWSERS_OWN)),
  'another tab has it': () => refused(heldElsewhere()),
  'another tab has it, for the Ear Lab': async () => {
    await refused(heldElsewhere())
    anotherTab()
    return panel()
  },
  'another tab keeps it': async () => {
    await refused(heldElsewhere())
    await act()
    return panel()
  },

  // ── It listens ──
  'a headset at call quality, and every other kind beside it': () => {
    world.devices.list([
      role('default', 'scarlett'),
      role('communications', 'jabra'),
      ...EVERY_INPUT.map(input),
      output('default', `Role - ${SPEAKER}`),
      output('genelec', SPEAKER),
      output('hp', ''),
    ])
    opensOn('airpods', {
      sampleRate: 16_000,
      channelCount: 1,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    })
    return checking()
  },
  'two channels at 44.1 kHz': () => {
    opensOn('scarlett', { sampleRate: 44_100, channelCount: 2 })
    return checking()
  },
  'more channels than two': () => {
    opensOn('scarlett', { channelCount: 4, noiseSuppression: true })
    return checking()
  },
  'a voice is heard': async () => {
    await checking()
    return comes(VOICE, 200)
  },
  'a note in tune': () => sung(0),
  'a note sharp': () => sung(24),
  'a note flat': () => sung(-31),
  'six seconds of a quiet room': async () => {
    await checking()
    return comes(QUIET_ROOM, 6500)
  },
  'nothing comes, and then something does': async () => {
    await checking()
    await after(2000)
    return comes(VOICE, 200)
  },

  // ── Something takes it ──
  'nothing at all comes': async () => {
    await checking()
    await after(2000)
    return panel()
  },
  'the system pauses it': async () => {
    await checking()
    return trackSays('mute', { muted: true })
  },
  'the system gives it back': async () => {
    await checking()
    await trackSays('mute', { muted: true })
    return trackSays('unmute', { muted: false })
  },
  'it stops by itself': async () => {
    await checking()
    return trackSays('ended', { readyState: 'ended' })
  },
  'the permission is taken back': async () => {
    await checking()
    return permissionTurns('denied')
  },
  'the permission is to be asked for again, and given': async () => {
    await open()
    await permissionTurns('prompt')
    return permissionTurns('granted')
  },
  'a call interrupts the sound': async () => {
    await checking()
    world.context.state = 'interrupted'
    world.context.dispatchEvent(new Event('statechange'))
    return panel()
  },
  'another tab takes it': async () => {
    await checking()
    vi.mocked(micLockStatus).mockReturnValue('other')
    world.hold([])
    return panel()
  },
  'another tab takes it, for the Ear Lab': async () => {
    await checking()
    anotherTab()
    world.hold([])
    return panel()
  },
  'something here lets it go': async () => {
    await checking()
    world.hold([])
    return panel()
  },
  'it goes away': async () => {
    await checking()
    Object.assign(world.track, { readyState: 'ended' })
    vi.mocked(micManager.getStream).mockReturnValue(null)
    world.hold([MIC_CHECK_ID])
    return panel()
  },

  // ── What is plugged in changes ──
  'another input becomes the default': async () => {
    world.devices.list([...two(), input('line')])
    await checking()
    return plug([...two('realtek'), input('line')])
  },
  'an input comes, and the calls go to it': async () => {
    await open()
    return plug([role('communications', 'jabra'), ...two(), input('jabra')])
  },
  'the one being heard is pulled out': async () => {
    await checking()
    return plug([role('default', 'realtek'), input('realtek')])
  },
  'two inputs come, where only the one for calls was listed': async () => {
    world.devices.list([role('communications', 'jabra')])
    await open()
    return plug(two())
  },

  // ── Another input ──
  'over to another input': async () => {
    await checking()
    world.over = () => {
      pinnedTo('realtek')
      return 'ok'
    }
    await pickRealtek()
    return panel()
  },
  'over to another input, and no sound from it': async () => {
    await checking()
    world.over = () => {
      pinnedTo('realtek')
      return 'silent'
    }
    await pickRealtek()
    return panel()
  },
  'over to another input, which does not open': async () => {
    world.devices.list([...two(), input('line')])
    await checking()
    await pickRealtek()
    return panel()
  },
  'back to the default': async () => {
    pinnedTo('realtek')
    await checking()
    world.over = () => {
      vi.mocked(micManager.getPreferredDevice).mockReturnValue(null)
      opensOn('scarlett')
      return 'ok'
    }
    const section = panel().querySelector(
      '[aria-labelledby="mic-check-inputs"]',
    )
    await click([...section!.querySelectorAll('button')].at(-1))
    return panel()
  },

  // ── Other features of this tab ──
  'every other feature here holds it too': async () => {
    await checking()
    world.hold([MIC_CHECK_ID, ...HOLDERS])
    return panel()
  },
  'and lets go of it': async () => {
    await checking()
    world.hold([MIC_CHECK_ID, 'stem-mixer'], 'studio-record')
    world.hold([MIC_CHECK_ID, 'stem-mixer'])
    return panel()
  },
} satisfies Record<string, () => Promise<HTMLElement>>

export type State = keyof typeof STATES

/** The states to open once more, with no name for some of the inputs: a
 *  browser names none that hides them, and some drivers give none. */
export const NAMELESS = [
  ['a voice is heard', ['scarlett']],
  ['a note in tune', ['scarlett']],
  ['six seconds of a quiet room', ['scarlett']],
  ['nothing comes, and then something does', ['scarlett']],
  ['nothing at all comes', ['scarlett']],
  ['the system pauses it', ['scarlett']],
  ['the system gives it back', ['scarlett']],
  ['it stops by itself', ['scarlett']],
  ['another input becomes the default', ['scarlett']],
  ['another input becomes the default', ['realtek']],
  ['another input becomes the default', ['scarlett', 'realtek']],
  ['two inputs come, where only the one for calls was listed', ['scarlett']],
  ['an input comes, and the calls go to it', ['jabra']],
  ['the one being heard is pulled out', ['scarlett']],
  ['over to another input', ['realtek']],
  ['over to another input, and no sound from it', ['realtek']],
  ['over to another input, which does not open', ['scarlett']],
  ['over to another input, which does not open', ['realtek']],
  ['over to another input, which does not open', ['scarlett', 'realtek']],
  ['back to the default', ['scarlett']],
] as const satisfies readonly (readonly [State, readonly InputName[]])[]
