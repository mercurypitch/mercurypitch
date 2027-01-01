// ============================================================
// First light hands its live mic level to the sky (owner decision V11),
// and helps a singer it cannot hear
// ============================================================
//
// On main a small Merc on this beat pulsed with the mic level. The beat now
// sits on a painted plate, and the reaction moved into the picture: a glow
// where the star will light follows the voice, and the star lights when
// the note lands. FirstLight draws both; this beat only reports the level
// it already measures for its meter, and reports zero once it stops.
//
// When it hears nothing, the beat says why it may not: after nine silent
// seconds the likely cause takes the instructions' place and the inputs
// open, and a switch of input that opens nothing, or sends nothing, says so.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FakeMediaDevices } from '@/lib/audio-input/fake-devices.fixture'
import { audioInput, fakeMediaDevices, fakeStream, fakeTrack, } from '@/lib/audio-input/fake-devices.fixture'
import { micManager } from '@/lib/mic-manager'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { OpenResult, ProbeResult, VoiceSession } from '@/lib/voice-session'

const mic = vi.hoisted(() => ({
  level: 0,
  /** The newest frame the stream has read, or null before any. */
  frame: null as PitchFrame | null,
  /** The loudest the room was before the screen asked for a note. */
  room: 0,
  /** What switching to another input reports. */
  pick: 'ok' as ProbeResult,
  /** What the check after opening reports. */
  probe: 'ok' as ProbeResult,
  /** Optional override for open() to test a slow microphone. */
  open: null as (() => Promise<OpenResult>) | null,
}))

vi.mock('@/lib/jam/media-errors', () => ({
  micPermissionState: (): Promise<string> => Promise.resolve('granted'),
}))

// jsdom cannot draw: the stage's canvas is left out.
vi.mock('@/features/mic-check/MicCheckStage', () => ({
  MicCheckStage: () => null,
}))

vi.mock('@/lib/voice-session', () => ({
  createVoiceSession: (): VoiceSession =>
    ({
      open: (): Promise<OpenResult> =>
        mic.open !== null
          ? mic.open()
          : Promise.resolve({ ok: true } as OpenResult),
      probe: (): Promise<ProbeResult> => Promise.resolve(mic.probe),
      roomLevel: (): number => mic.room,
      arm: (): void => {},
      // A take that never ends: the beat stays on its live meter.
      record: () => new Promise(() => {}),
      latest: () => mic.frame,
      latestSmoothed: () => null,
      level: (): number => mic.level,
      context: () => null,
      isOpen: (): boolean => true,
      devices: (): Promise<MediaDeviceInfo[]> => Promise.resolve([]),
      useDevice: (): Promise<ProbeResult> => Promise.resolve(mic.pick),
      close: (): void => {},
    }) as unknown as VoiceSession,
}))

import { BeatFirstLight } from './BeatFirstLight'
import { FIRST_LIGHT_MIC } from './first-light-mic.messages'
import { FIRST_LIGHT_NOTE } from './first-light-note.messages'

const SCARLETT = audioInput('usb', 'Scarlett 4i4 USB', 'focusrite')
const BUILT_IN = audioInput('built-in', 'Built-in Microphone')

let queued: Map<number, FrameRequestCallback>
let nextId: number
let clock: number
let devices: FakeMediaDevices | null

/** Runs the frames asked for so far, as the browser would on a tick. */
function tick(): void {
  const due = [...queued.values()]
  queued.clear()
  for (const callback of due) callback(performance.now())
}

beforeEach(() => {
  mic.level = 0
  mic.frame = null
  mic.room = 0.0015
  mic.pick = 'ok'
  mic.probe = 'ok'
  mic.open = null
  queued = new Map()
  nextId = 1
  clock = 0
  devices = null
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = nextId++
    queued.set(id, callback)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => queued.delete(id))
})

afterEach(() => {
  cleanup()
  devices?.restore()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** The beat on its waiting screen, the inputs listed: "go ahead, sing". */
async function waitingToSing(
  onLevel?: (level: number) => void,
): Promise<{ unmount: () => void }> {
  const { unmount } = render(() => (
    <BeatFirstLight
      onHeard={() => {}}
      onContinue={() => {}}
      onDenied={() => {}}
      onLevel={onLevel}
    />
  ))
  fireEvent.click(
    await screen.findByRole('button', { name: 'Start listening' }),
  )
  await vi.waitFor(() => expect(queued.size).toBe(1))
  return { unmount }
}

/** Opens the list of inputs from the chip that names the one heard. */
async function openInputs(): Promise<void> {
  fireEvent.click(
    await screen.findByRole('button', { name: /^Microphone in use:/ }),
  )
}

/** The list's row that names `name` (the chip above may name it too). */
function rowOf(name: string): HTMLElement {
  const row = screen
    .getAllByText(name)
    .map((element) => element.closest('li'))
    .find((element) => element !== null)
  if (row === undefined || row === null) throw new Error(`no row names ${name}`)
  return row
}

/** The "Use this" on the row that names `name`. */
function useThis(name: string): HTMLElement {
  return within(rowOf(name)).getByRole('button', { name: 'Use this' })
}

describe('First light and the live level', () => {
  it('reports every frame of the live level while it listens', async () => {
    // Arrange
    const onLevel = vi.fn<(level: number) => void>()
    await waitingToSing(onLevel)

    // Act
    mic.level = 0.02
    tick()
    mic.level = 0.05
    tick()

    // Assert
    expect(onLevel.mock.calls.map(([level]) => level)).toEqual([0.02, 0.05])
  })

  it('reports silence when the beat goes, so the glow does not stay lit', async () => {
    // Arrange
    const onLevel = vi.fn<(level: number) => void>()
    const { unmount } = await waitingToSing(onLevel)
    mic.level = 0.05
    tick()

    // Act
    unmount()

    // Assert
    expect(onLevel).toHaveBeenLastCalledWith(0)
  })
})

describe('First light and the first voice', () => {
  type Sound = Omit<PitchFrame, 't'>

  /** `seconds` of the stream at 60 frames a second, each drawn as it comes. */
  function hear(seconds: number, sound: Sound | ((t: number) => Sound)): void {
    const from = mic.frame === null ? 0 : mic.frame.t + 1 / 60
    for (let i = 0; i < seconds * 60; i++) {
      const t = from + i / 60
      const frame = typeof sound === 'function' ? sound(t) : sound
      mic.frame = { t, ...frame }
      mic.level = frame.rms
      tick()
    }
  }

  const taking = (): HTMLElement | null =>
    screen.queryByRole('heading', { name: /^Hold it/ })

  it('starts the take for somebody already singing softly as the mic opens', async () => {
    // Arrange: at arm's length from a phone, and singing before we listened.
    await waitingToSing()
    expect(taking()).toBeNull()

    // Act
    hear(0.3, { f0: 220, conf: 0.9, rms: 0.02 })

    // Assert
    expect(taking()).toBeVisible()
  })

  it('starts it for them though the room was measured with their voice in it', async () => {
    // Arrange: singing as the microphone woke, and never louder than that.
    mic.room = 0.02
    await waitingToSing()

    // Act: no louder than the room was, so the note has a second to hold.
    hear(0.7, { f0: 220, conf: 0.9, rms: 0.02 })
    const tooSoon = taking()
    hear(0.5, { f0: 220, conf: 0.9, rms: 0.02 })

    // Assert
    expect(tooSoon).toBeNull()
    expect(taking()).toBeVisible()
  })

  it('waits through talk in the room, and starts for a voice over it', async () => {
    // Arrange: a television, and nobody singing yet.
    mic.room = 0.012
    await waitingToSing()

    // Act
    hear(4, (t) => ({
      f0: 150 * 2 ** (Math.sin(2 * Math.PI * 2.5 * t) / 3),
      conf: 0.9,
      rms: 0.012,
    }))
    const throughTalk = taking()
    hear(0.3, { f0: 220, conf: 0.9, rms: 0.06 })

    // Assert
    expect(throughTalk).toBeNull()
    expect(taking()).toBeVisible()
  })

  it('waits through a loud room with no note in it', async () => {
    // Arrange
    await waitingToSing()

    // Act
    hear(2, { f0: 0, conf: 0, rms: 0.2 })

    // Assert
    expect(taking()).toBeNull()
  })
})

describe('First light when it hears nothing', () => {
  it('names the likely cause and opens the inputs after nine silent seconds', async () => {
    // Arrange
    devices = fakeMediaDevices([BUILT_IN, SCARLETT])
    await waitingToSing()
    clock = 700
    tick()

    // Act
    clock = 9_100
    tick()

    // Assert
    expect(await screen.findByText(FIRST_LIGHT_NOTE.nudge)).toBeVisible()
    expect(
      await screen.findAllByRole('button', { name: 'Use this' }),
    ).toHaveLength(2)
    expect(
      screen.getByRole('button', { name: 'Continue without the mic' }),
    ).toBeVisible()
  })

  it('sends a switch that opens nothing to the blocked screen, inputs open', async () => {
    // Arrange: the old input closes as the switch starts, and nothing opens.
    devices = fakeMediaDevices([BUILT_IN, SCARLETT])
    vi.spyOn(micManager, 'getStream').mockReturnValue(null)
    await waitingToSing()
    await openInputs()

    // Act
    fireEvent.click(useThis('Built-in Microphone'))

    // Assert
    expect(
      await screen.findByText(FIRST_LIGHT_NOTE.fault('pick')),
    ).toBeVisible()
    expect(
      screen.getByRole('heading', { name: "Merc can't hear you yet" }),
    ).toBeVisible()
    expect(
      await screen.findAllByRole('button', { name: 'Use this' }),
    ).toHaveLength(2)
  })

  it('opens the inputs, the dead one marked, when the input it opened carries nothing at all', async () => {
    // Arrange: exact zeros, a muted input or one another app has seized.
    mic.probe = 'silent'
    devices = fakeMediaDevices([BUILT_IN, SCARLETT])
    vi.spyOn(micManager, 'getStream').mockReturnValue(
      fakeStream(
        fakeTrack({ label: 'Built-in Microphone', deviceId: 'built-in' }),
      ),
    )
    render(() => (
      <BeatFirstLight
        onHeard={() => {}}
        onContinue={() => {}}
        onDenied={() => {}}
      />
    ))

    // Act
    fireEvent.click(
      await screen.findByRole('button', { name: 'Start listening' }),
    )

    // Assert: a microphone that carries nothing, not a missing one; the
    // input it opened says so where it would say "Listening", and the
    // other one is a tap away.
    expect(
      await screen.findByRole('heading', { name: "Merc can't hear you yet" }),
    ).toBeVisible()
    expect(
      screen.getByRole('heading', { level: 1 }).previousElementSibling,
    ).toHaveTextContent(FIRST_LIGHT_MIC.noSignal)
    expect(screen.getByText(FIRST_LIGHT_NOTE.fault('silent'))).toBeVisible()
    await vi.waitFor(() =>
      expect(rowOf('Built-in Microphone')).toHaveTextContent(
        FIRST_LIGHT_MIC.noSignal,
      ),
    )
    expect(rowOf('Built-in Microphone')).not.toHaveTextContent('Listening')
    expect(useThis('Scarlett 4i4 USB')).toBeEnabled()
  })

  it('keeps listening after a pick that sends no sound, and says so on its row', async () => {
    // Arrange
    mic.pick = 'silent'
    devices = fakeMediaDevices([BUILT_IN, SCARLETT])
    const getStream = vi.spyOn(micManager, 'getStream').mockReturnValue(null)
    await waitingToSing()
    await openInputs()
    getStream.mockReturnValue(
      fakeStream(
        fakeTrack({ label: 'Built-in Microphone', deviceId: 'built-in' }),
      ),
    )

    // Act
    fireEvent.click(useThis('Built-in Microphone'))

    // Assert: the row the singer picked is the one heard now, and says
    // that nothing came from it; the screen still waits for a voice.
    await vi.waitFor(() =>
      expect(rowOf('Built-in Microphone')).toHaveTextContent('Listening'),
    )
    expect(rowOf('Built-in Microphone')).toHaveTextContent(
      FIRST_LIGHT_MIC.silentPick,
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      "Sing ahh whenever you're ready",
    )
  })

  it('does not start listening if unmounted while a slow microphone is opening', async () => {
    let finishOpen = (_result: OpenResult): void => {}
    mic.open = () =>
      new Promise<OpenResult>((resolve) => {
        finishOpen = resolve
      })
    const onDenied = vi.fn()
    const { unmount } = render(() => (
      <BeatFirstLight
        onHeard={() => {}}
        onContinue={() => {}}
        onDenied={onDenied}
      />
    ))

    fireEvent.click(
      await screen.findByRole('button', { name: 'Start listening' }),
    )
    unmount()
    finishOpen({ ok: true })
    await Promise.resolve()
    await Promise.resolve()

    expect(queued.size).toBe(0)
    expect(onDenied).not.toHaveBeenCalled()
  })
})
