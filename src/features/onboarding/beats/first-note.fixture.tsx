// ============================================================
// First light's first note, state by state
// ============================================================
//
// The beat that asks for the microphone and for one note: the ask, the wait
// for a voice, the take, the note named back, and the screens of a microphone
// that did not come. Under them the microphone's own panel, with the inputs
// and the fixes. The English pins and the pseudo-language walk read the same
// states.
//
// The microphone is made up: a session that hears what a state hands it, a
// list of inputs, and a clock and frames that only move when told to.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { vi } from 'vitest'
import type { FakeMediaDevices } from '@/lib/audio-input/fake-devices.fixture'
import { audioInput, fakeMediaDevices, fakeStream, fakeTrack, } from '@/lib/audio-input/fake-devices.fixture'
import type { MicRoster, RosterInput } from '@/lib/audio-input/mic-roster'
import * as MediaErrors from '@/lib/jam/media-errors'
import { classifyError } from '@/lib/mic-errors'
import { micManager } from '@/lib/mic-manager'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { OpenResult, ProbeResult, VoiceSession } from '@/lib/voice-session'
import * as VoiceSessions from '@/lib/voice-session'
import { BeatFirstLight } from './BeatFirstLight'
import { FirstLightMic } from './FirstLightMic'

/** The microphones in these states, by the names their makers gave them. */
export const MICS = {
  builtIn: 'Built-in Microphone',
  interface: 'Scarlett 4i4 USB',
  earbuds: 'AirPods Pro',
}
const BUILT_IN = audioInput('built-in', MICS.builtIn)
const INTERFACE = audioInput('usb', MICS.interface)

/** A capture of the built-in microphone. */
const capture = (): MediaStream =>
  fakeStream(fakeTrack({ label: MICS.builtIn, deviceId: 'built-in' }))

interface Mic {
  /** What the browser has already decided. */
  permission: 'granted' | 'prompt' | 'denied'
  isOpen: boolean
  open: () => Promise<OpenResult>
  probe: ProbeResult
  pick: ProbeResult
  /** What a take hears: one for each take, and none ends the last. */
  takes: PitchFrame[][]
  level: number
  frame: PitchFrame | null
}

let mic: Mic
let devices: FakeMediaDevices | null = null
let clock = 0
let queued = new Map<number, FrameRequestCallback>()

/** One note, held for as long as a take is. */
const tone = (hz: number, seconds = 4): PitchFrame[] =>
  Array.from({ length: seconds * 60 }, (_, i) => ({
    t: i / 60,
    f0: hz,
    conf: 0.95,
    rms: 0.05,
  }))

const session = (): VoiceSession =>
  ({
    open: () => mic.open(),
    probe: () => Promise.resolve(mic.probe),
    roomLevel: () => 0.0015,
    arm: () => undefined,
    record: () => {
      const take = mic.takes.shift()
      return take === undefined ? new Promise(() => {}) : Promise.resolve(take)
    },
    latest: () => mic.frame,
    latestSmoothed: () => null,
    level: () => mic.level,
    context: () => null,
    isOpen: () => mic.isOpen,
    devices: () => Promise.resolve([]),
    useDevice: () => Promise.resolve(mic.pick),
    close: () => undefined,
  }) as unknown as VoiceSession

/** A microphone that works, in a quiet room. Call it before each. */
export function begin(): void {
  mic = {
    permission: 'granted',
    isOpen: true,
    open: () => Promise.resolve({ ok: true }),
    probe: 'ok',
    pick: 'ok',
    takes: [],
    level: 0,
    frame: null,
  }
  clock = 0
  queued = new Map()
  let next = 1
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    queued.set(next, callback)
    return next++
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => queued.delete(id))
  // The stage is a canvas, which the test's page cannot draw.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.spyOn(MediaErrors, 'micPermissionState').mockImplementation(() =>
    Promise.resolve(mic.permission),
  )
  vi.spyOn(VoiceSessions, 'createVoiceSession').mockImplementation(session)
  vi.spyOn(micManager, 'getStream').mockImplementation(capture)
}

/** Puts back what a state left behind it. Call it after each. */
export function clearAway(): void {
  cleanup()
  devices?.restore()
  devices = null
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
}

/** Runs the frames asked for so far, as the browser would on a tick. */
function tick(): void {
  const due = [...queued.values()]
  queued.clear()
  for (const callback of due) callback(clock)
}

/** Until the beat shows what a state waits for. */
const until = (there: () => boolean): Promise<void> =>
  waitFor(() => {
    if (!there()) throw new Error(`not there yet: ${document.body.textContent}`)
  })

const shows = (text: string | RegExp): Promise<unknown> =>
  screen.findByText(text)

const beat = (): HTMLElement => {
  const { container } = render(() => (
    <BeatFirstLight
      onHeard={() => undefined}
      onContinue={() => undefined}
      onDenied={() => undefined}
    />
  ))
  return container
}

const tap = (name: string | RegExp): void => {
  fireEvent.click(screen.getByRole('button', { name }))
}

/** The beat once the browser's answer about the microphone is in. */
const asking = async (button: string): Promise<HTMLElement> => {
  const root = beat()
  await screen.findByRole('button', { name: button })
  return root
}

/** The beat waiting for a voice, with the inputs listed. */
const waiting = async (
  inputs: MediaDeviceInfo[] = [BUILT_IN, INTERFACE],
): Promise<HTMLElement> => {
  devices = fakeMediaDevices(inputs)
  const root = await asking('Start listening')
  tap('Start listening')
  await until(() => queued.size === 1)
  if (inputs.length > 0) await shows(/^Microphone in use:/)
  return root
}

/** A voice comes: it starts the take by itself. */
const sing = (): void => {
  for (let i = 0; i < 40; i++) {
    mic.frame = { t: i / 60, f0: 220, conf: 0.95, rms: 0.06 }
    mic.level = 0.06
    tick()
  }
}

/** The note a take heard, named back. */
const heard = async (hz: number): Promise<HTMLElement> => {
  mic.takes = [tone(hz)]
  const root = await waiting()
  sing()
  await shows(/^That's/)
  return root
}

/** The screen of a microphone that did not open, with why. */
const refused = async (name: string, message = ''): Promise<HTMLElement> => {
  devices = fakeMediaDevices([])
  vi.mocked(VoiceSessions.createVoiceSession).mockRestore()
  vi.stubGlobal(
    'AudioContext',
    class {
      state = 'running'
      close = (): Promise<void> => Promise.resolve()
    },
  )
  vi.spyOn(micManager, 'acquire').mockRejectedValue(
    classifyError({ name, message }),
  )
  const root = await asking('Start listening')
  tap('Start listening')
  await shows("Merc can't hear you yet")
  return root
}

/** Each state of the beat, by what a singer sees in it. */
export const BEAT_STATES = {
  'the ask, with the microphone allowed': () => asking('Start listening'),
  'the ask, before the browser asks': () => {
    mic.permission = 'prompt'
    return asking('Allow microphone')
  },
  'blocked for this site': async () => {
    mic.permission = 'denied'
    const root = beat()
    await shows("Merc can't hear you yet")
    return root
  },
  'the microphone opens': async () => {
    mic.isOpen = false
    mic.open = () => new Promise(() => {})
    const root = await asking('Start listening')
    tap('Start listening')
    await shows('One moment')
    return root
  },
  'the wait': () => waiting(),
  'the wait, with no inputs listed': () => waiting([]),
  'the wait, a voice in it': async () => {
    const root = await waiting()
    mic.level = 0.05
    tick()
    await shows('Merc can hear you')
    return root
  },
  'nothing heard for nine seconds': async () => {
    const root = await waiting()
    clock = 9_100
    tick()
    await shows(/^Still nothing/)
    await shows('Listening')
    return root
  },
  'the take': async () => {
    const root = await waiting()
    sing()
    await shows('Recording')
    return root
  },
  'a take that wandered': async () => {
    mic.takes = [[]]
    const root = await waiting()
    sing()
    await shows(/^Almost/)
    return root
  },
  'two takes that wandered': async () => {
    mic.takes = [[], []]
    const root = await waiting()
    sing()
    await shows(/^Almost/)
    sing()
    await shows(/press start and sing/)
    return root
  },
  'an A heard': () => heard(220),
  'a G heard': () => heard(196),
  'an input with no signal': async () => {
    mic.probe = 'silent'
    devices = fakeMediaDevices([BUILT_IN, INTERFACE])
    const root = await asking('Start listening')
    tap('Start listening')
    await shows('Use this')
    return root
  },
  'an input picked that would not open': async () => {
    const root = await waiting()
    tap(/^Microphone in use:/)
    await shows('Use this')
    vi.spyOn(micManager, 'getStream').mockReturnValue(null)
    tap('Use this')
    await shows(/^That input would not open/)
    return root
  },
  'the microphone refused': () => refused('NotAllowedError'),
  'the microphone busy': () => refused('NotReadableError'),
  'no microphone at all': () => refused('NotFoundError'),
} satisfies Record<string, () => Promise<HTMLElement>>

export type BeatState = keyof typeof BEAT_STATES

// ── The panel under the beat ───────────────────────────────────────────

const input = (over: Partial<RosterInput>): RosterInput => ({
  deviceId: 'built-in',
  groupId: 'built-in',
  name: MICS.builtIn,
  kind: 'built-in',
  isDefault: false,
  isCommunications: false,
  isListening: false,
  ...over,
})

interface Panel {
  inputs: RosterInput[]
  /** Which of the two chips is tapped. */
  open?: 'inputs' | 'fix'
  switching?: string
  silentPick?: string
  listeningSilent?: boolean
  settings?: MediaTrackSettings
}

const panel = (given: Panel): HTMLElement => {
  const roster: MicRoster = {
    inputs: given.inputs,
    outputs: [],
    labelled: true,
  }
  const { container } = render(() => (
    <FirstLightMic
      roster={roster}
      settings={given.settings ?? null}
      helpDue={false}
      showInputs
      switching={given.switching ?? null}
      silentPick={given.silentPick ?? null}
      listeningSilent={given.listeningSilent}
      onPick={() => undefined}
    />
  ))
  const chips = container.querySelectorAll('button[aria-controls]')
  const last = chips.length - 1
  if (given.open === 'inputs') fireEvent.click(chips[0])
  if (given.open === 'fix') fireEvent.click(chips[last])
  return container
}

/** Each state of the panel, by what it holds. */
export const PANEL_STATES = {
  'closed, the input named': () =>
    panel({ inputs: [input({ isListening: true })] }),
  'closed, the input not named': () =>
    panel({ inputs: [input({ name: '', isListening: true })] }),
  'one input': () =>
    panel({ inputs: [input({ isListening: true })], open: 'inputs' }),
  'several, one of them opening': () =>
    panel({
      inputs: [
        input({ isListening: true, isDefault: true }),
        input({ deviceId: 'usb', name: MICS.interface, kind: 'usb' }),
        input({ deviceId: 'other', name: '', kind: 'other' }),
      ],
      switching: 'usb',
      open: 'inputs',
    }),
  'one picked that sent no sound': () =>
    panel({
      inputs: [
        input({ isListening: true }),
        input({ deviceId: 'usb', name: MICS.interface, kind: 'usb' }),
      ],
      silentPick: 'built-in',
      open: 'inputs',
    }),
  'earbuds, at call quality': () =>
    panel({
      inputs: [
        input({ name: MICS.earbuds, kind: 'bluetooth', isListening: true }),
      ],
      settings: { sampleRate: 16_000, noiseSuppression: true },
      open: 'inputs',
    }),
  'the fixes': () =>
    panel({ inputs: [input({ isListening: true })], open: 'fix' }),
  'the fixes, with no inputs listed': () => panel({ inputs: [], open: 'fix' }),
} satisfies Record<string, () => HTMLElement>

export type PanelState = keyof typeof PANEL_STATES
