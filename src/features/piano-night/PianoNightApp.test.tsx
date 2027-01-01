// ============================================================
// Piano Night app tests — silent entry and explicit runtime intent
// ============================================================
//
// The standalone room must remain inert on mount. Audio, MIDI, persistence,
// and workers are instrumented here so a future convenience import cannot
// quietly turn first paint into a permission or heavy-runtime boundary.

import { cleanup, fireEvent, render, screen, waitFor, within, } from '@solidjs/testing-library'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type { SaveVoiceTakeResult } from '@/db/services/voice-take-service'
import { isLocalSaveNavigationLocked } from '@/lib/local-save-navigation-lock'
import { ownsHeldFinger } from '@/tests/helpers/held-finger'
import { PianoNightApp } from './PianoNightApp'
import { PianoNightSoundPanel } from './PianoNightSoundPanel'
import type { PianoNightController } from './usePianoNightController'

const keepInstrumentNightTakeMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/domain/performance-take', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  keepInstrumentNightTake: keepInstrumentNightTakeMock,
}))

function deferred<T>(): {
  promise: Promise<T>
  resolve(value: T): void
} {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((settle) => {
    resolve = settle
  })
  return { promise, resolve }
}

class FakeAudioParam {
  value = 1

  setValueAtTime(value: number): this {
    this.value = value
    return this
  }

  exponentialRampToValueAtTime(value: number): this {
    this.value = value
    return this
  }

  cancelAndHoldAtTime(): this {
    return this
  }

  cancelScheduledValues(): this {
    return this
  }

  setTargetAtTime(value: number): this {
    this.value = value
    return this
  }
}

class FakeAudioNode {
  readonly connect = vi.fn(() => this)
  readonly disconnect = vi.fn()
}

class FakeGainNode extends FakeAudioNode {
  readonly gain = new FakeAudioParam()
}

class FakeCompressorNode extends FakeAudioNode {
  readonly threshold = new FakeAudioParam()
  readonly knee = new FakeAudioParam()
  readonly ratio = new FakeAudioParam()
  readonly attack = new FakeAudioParam()
  readonly release = new FakeAudioParam()
}

class FakeBiquadFilterNode extends FakeAudioNode {
  type: BiquadFilterType = 'lowpass'
  readonly frequency = new FakeAudioParam()
  readonly Q = new FakeAudioParam()
}

class FakeDelayNode extends FakeAudioNode {
  readonly delayTime = new FakeAudioParam()
}

class FakeOscillatorNode extends FakeAudioNode {
  type: OscillatorType = 'sine'
  readonly frequency = new FakeAudioParam()
  readonly detune = new FakeAudioParam()
  readonly start = vi.fn()
  readonly stop = vi.fn()
  onended: (() => void) | null = null
}

class FakeAudioContext {
  currentTime = 0
  readonly sampleRate = 48_000
  state: AudioContextState = 'suspended'
  readonly destination = new FakeAudioNode()
  readonly gains: FakeGainNode[] = []
  readonly oscillators: FakeOscillatorNode[] = []
  readonly resume = vi.fn(async () => {
    this.state = 'running'
  })
  readonly suspend = vi.fn(async () => {
    this.state = 'suspended'
  })
  readonly close = vi.fn(async () => {
    this.state = 'closed'
  })

  createGain(): GainNode {
    const node = new FakeGainNode()
    this.gains.push(node)
    return node as unknown as GainNode
  }

  createDynamicsCompressor(): DynamicsCompressorNode {
    return new FakeCompressorNode() as unknown as DynamicsCompressorNode
  }

  createBiquadFilter(): BiquadFilterNode {
    return new FakeBiquadFilterNode() as unknown as BiquadFilterNode
  }

  createDelay(): DelayNode {
    return new FakeDelayNode() as unknown as DelayNode
  }

  createOscillator(): OscillatorNode {
    const node = new FakeOscillatorNode()
    this.oscillators.push(node)
    return node as unknown as OscillatorNode
  }
}

interface FakeMidiInput {
  id: string
  name: string
  manufacturer: string
  state: MIDIPortDeviceState
  connection: MIDIPortConnectionState
  onmidimessage: ((event: MIDIMessageEvent) => void) | null
}

function createMidiAccess(input: FakeMidiInput): MIDIAccess {
  return {
    inputs: new Map([[input.id, input as unknown as MIDIInput]]),
    outputs: new Map(),
    onstatechange: null,
  } as unknown as MIDIAccess
}

let audioContext: FakeAudioContext
let createAudioContext: ReturnType<typeof vi.fn>
let createWorker: ReturnType<typeof vi.fn>
let databaseOpen: ReturnType<typeof vi.spyOn>
let getUserMedia: ReturnType<typeof vi.spyOn>
let requestMidiAccess: ReturnType<typeof vi.fn>
let originalMatchMedia: PropertyDescriptor | undefined
let originalRequestMidiAccess: PropertyDescriptor | undefined

// The room loads its Music panel when somebody opens it, and on a loaded
// machine that first import can outlast the 1,000 ms that `findByRole` waits.
// It is paid for here.
beforeAll(async () => {
  await import('./PianoNightMusicPanel')
}, 30_000)

beforeEach(() => {
  localStorage.clear()
  keepInstrumentNightTakeMock.mockReset().mockResolvedValue({
    ok: true,
    quotaExceeded: false,
    roomAvailable: true,
  })
  audioContext = new FakeAudioContext()
  createAudioContext = vi.fn(function AudioContextConstructor() {
    return audioContext
  })
  createWorker = vi.fn(function WorkerConstructor() {
    return undefined
  })
  vi.stubGlobal('AudioContext', createAudioContext)
  vi.stubGlobal('Worker', createWorker)

  originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia')
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    })),
  })

  originalRequestMidiAccess = Object.getOwnPropertyDescriptor(
    navigator,
    'requestMIDIAccess',
  )
  requestMidiAccess = vi.fn()
  Object.defineProperty(navigator, 'requestMIDIAccess', {
    configurable: true,
    value: requestMidiAccess,
  })

  databaseOpen = vi.spyOn(globalThis.indexedDB, 'open')
  getUserMedia = vi.spyOn(navigator.mediaDevices, 'getUserMedia')
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()

  if (originalMatchMedia === undefined) {
    Reflect.deleteProperty(window, 'matchMedia')
  } else {
    Object.defineProperty(window, 'matchMedia', originalMatchMedia)
  }
  if (originalRequestMidiAccess === undefined) {
    Reflect.deleteProperty(navigator, 'requestMIDIAccess')
  } else {
    Object.defineProperty(
      navigator,
      'requestMIDIAccess',
      originalRequestMidiAccess,
    )
  }
})

function expectSilentBrowserBoundary(): void {
  expect(createAudioContext).not.toHaveBeenCalled()
  expect(requestMidiAccess).not.toHaveBeenCalled()
  expect(getUserMedia).not.toHaveBeenCalled()
  expect(databaseOpen).not.toHaveBeenCalled()
  expect(createWorker).not.toHaveBeenCalled()
}

describe('PianoNightApp', () => {
  it('mounts the prepared project without crossing a browser boundary', () => {
    render(() => <PianoNightApp />)

    const shell = screen.getByTestId('piano-night-shell')
    expect(shell).toHaveAttribute('data-room', 'piano-afterglow')
    expect(
      screen.getAllByText('Afterglow Study in E-flat').length,
    ).toBeGreaterThan(0)
    expect(screen.getByText('Prepared project performance')).toBeVisible()
    expect(screen.getByText('bars 1–4 · Afterglow Studio')).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Afterglow Study in E-flat is ready. Audio and input are off.',
    )

    const keyboard = screen.getByTestId('piano-night-keyboard')
    expect(keyboard).toHaveAccessibleName('Playable 88-key piano keyboard')
    expect(keyboard.querySelectorAll('button[data-midi]')).toHaveLength(88)
    expect(screen.queryByText(/No project loaded/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Illustrative/i)).not.toBeInTheDocument()
    expect(
      screen.getByLabelText('Piano Night session status'),
    ).toHaveTextContent(/—\s*accuracy/)
    expect(
      screen.getByLabelText('Piano Night session status'),
    ).toHaveTextContent(/—\s*streak/)
    expectSilentBrowserBoundary()
  })

  // The entry document's heading hides once the room mounts, so the room
  // names itself: a crawler that renders the page found no h1 without this.
  it('names the room in its one top-level heading', () => {
    render(() => <PianoNightApp />)

    const headings = screen.getAllByRole('heading', { level: 1 })
    expect(headings).toHaveLength(1)
    expect(headings[0]).toHaveTextContent('Piano Night')
  })

  it('activates one audio clock and the fallback synth only after Play', async () => {
    render(() => <PianoNightApp />)

    const play = screen.getByTestId('piano-night-play')
    expect(play).toHaveAccessibleName('Play Piano Night')
    expect(play).toHaveAttribute('aria-pressed', 'false')
    expectSilentBrowserBoundary()

    fireEvent.click(play)

    await waitFor(() => {
      expect(play).toHaveAccessibleName('Pause Piano Night')
      expect(play).toHaveAttribute('aria-pressed', 'true')
    })
    expect(createAudioContext).toHaveBeenCalledOnce()
    expect(audioContext.resume).toHaveBeenCalled()
    expect(audioContext.gains.length).toBeGreaterThan(1)
    expect(audioContext.oscillators.length).toBeGreaterThan(0)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Playing Afterglow Study in E-flat with Mercury Felt Synth.',
    )
    expect(requestMidiAccess).not.toHaveBeenCalled()
    expect(getUserMedia).not.toHaveBeenCalled()
    expect(databaseOpen).not.toHaveBeenCalled()
    expect(createWorker).not.toHaveBeenCalled()

    fireEvent.click(play)
    expect(play).toHaveAccessibleName('Play Piano Night')
    expect(play).toHaveAttribute('aria-pressed', 'false')
    expect(createAudioContext).toHaveBeenCalledOnce()
  })

  it('rebases the same audio clock for each bounded practice pass', async () => {
    const save = deferred<SaveVoiceTakeResult>()
    keepInstrumentNightTakeMock.mockReturnValue(save.promise)
    const scheduledFrames: FrameRequestCallback[] = []
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      scheduledFrames.push(callback)
      return 72
    })
    render(() => <PianoNightApp />)

    const repeat = screen.getByTestId('piano-night-repeat')
    fireEvent.click(repeat)
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    const session = screen.getByRole('tabpanel', { name: 'Session' })
    fireEvent.change(
      within(session).getByRole('spinbutton', { name: /Passes/ }),
      {
        target: { value: '2' },
      },
    )
    fireEvent.click(
      within(
        screen.getByRole('dialog', { name: 'Piano Night controls' }),
      ).getByRole('button', { name: 'Close Piano Night controls' }),
    )

    const play = screen.getByTestId('piano-night-play')
    fireEvent.click(play)
    await waitFor(() => expect(play).toHaveAccessibleName('Pause Piano Night'))
    expect(createAudioContext).toHaveBeenCalledOnce()
    expect(scheduledFrames).toHaveLength(1)

    audioContext.currentTime = 60
    const firstBoundaryFrame = scheduledFrames.at(-1)
    if (firstBoundaryFrame === undefined) {
      throw new Error('Missing first loop frame')
    }
    firstBoundaryFrame(performance.now())

    expect(play).toHaveAccessibleName('Pause Piano Night')
    expect(repeat).toHaveTextContent('2/2')
    expect(
      screen.getByLabelText('Piano Night session status'),
    ).toHaveTextContent('pass 2 accuracy')
    expect(createAudioContext).toHaveBeenCalledOnce()

    const finalPassKey = screen.getByRole('button', { name: 'Play C4' })
    fireEvent.click(finalPassKey, { detail: 0 })
    await waitFor(() =>
      expect(finalPassKey).toHaveAttribute('aria-pressed', 'true'),
    )

    audioContext.currentTime = 80
    const finalBoundaryFrame = scheduledFrames.at(-1)
    if (finalBoundaryFrame === undefined) {
      throw new Error('Missing final loop frame')
    }
    finalBoundaryFrame(performance.now())

    expect(play).toHaveAccessibleName('Play Piano Night')
    expect(screen.getByLabelText('Seek piano project')).toHaveValue('16')
    expect(repeat).toHaveTextContent('2/2')
    expect(
      screen.getByLabelText('Piano Night session status'),
    ).toHaveTextContent('final pass')
    expect(createAudioContext).toHaveBeenCalledOnce()

    fireEvent.click(
      screen.getAllByRole('button', {
        name: 'Open Piano Night settings',
      })[0],
    )
    expect(
      within(screen.getByRole('tabpanel', { name: 'Session' })).getByText(
        'Final pass result',
      ),
    ).toBeInTheDocument()
    await waitFor(() => {
      const session = screen.getByRole('tabpanel', { name: 'Session' })
      expect(
        within(session).getByRole('heading', {
          name: 'Keep this Piano Night take?',
        }),
      ).toBeVisible()
      expect(
        within(session).getByRole('button', {
          name: 'Keep in Hear Yourself',
        }),
      ).toBeEnabled()
      expect(
        within(session).getByRole('button', { name: 'Not now' }),
      ).toBeEnabled()
    })
    const keep = within(
      screen.getByRole('tabpanel', { name: 'Session' }),
    ).getByRole('button', { name: 'Keep in Hear Yourself' })
    fireEvent.click(keep)
    expect(isLocalSaveNavigationLocked()).toBe(true)
    const savingUnload = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(savingUnload)
    expect(savingUnload.defaultPrevented).toBe(true)
    expect(keep).toBeDisabled()
    await waitFor(() =>
      expect(keepInstrumentNightTakeMock).toHaveBeenCalledOnce(),
    )

    save.resolve({
      ok: true,
      quotaExceeded: false,
      roomAvailable: true,
    })
    await waitFor(() =>
      expect(
        within(screen.getByRole('tabpanel', { name: 'Session' })).getByRole(
          'heading',
          { name: 'Take kept' },
        ),
      ).toBeVisible(),
    )
    expect(isLocalSaveNavigationLocked()).toBe(false)
    const settledUnload = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(settledUnload)
    expect(settledUnload.defaultPrevented).toBe(false)
  })

  it('projects one prepared score through Fall, Score, and Keys', () => {
    render(() => <PianoNightApp />)

    expect(screen.getByTestId('piano-night-fall-view')).toBeInTheDocument()
    // A hand rests here while the other plays the keys.
    expect(ownsHeldFinger(screen.getByTestId('piano-night-fall-scrub'))).toBe(
      true,
    )
    const fallView = screen.getByRole('button', {
      name: 'Fall performance view',
    })
    const scoreView = screen.getByRole('button', {
      name: 'Score performance view',
    })
    const keysView = screen.getByRole('button', {
      name: 'Keys performance view',
    })
    expect(fallView).toHaveAttribute('aria-pressed', 'true')
    expect(scoreView).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(scoreView)
    const score = screen.getByTestId('piano-night-score-view')
    expect(score).toHaveAccessibleName(
      'Project score for Afterglow Study in E-flat',
    )
    expect(screen.getByText('Prepared score lens')).toBeVisible()
    expect(screen.getByText(/notes$/)).toBeVisible()

    expect(scoreView).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(keysView)
    expect(screen.getByTestId('piano-night-keys-view')).toBeInTheDocument()
    expect(screen.getByText('Next project entrance')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'A♭2 · G3 · G4' })).toBeVisible()
    expect(
      screen.getAllByText('Afterglow Study in E-flat').length,
    ).toBeGreaterThan(0)
    expectSilentBrowserBoundary()
  })

  it('describes the visual dynamics and pedal prompts to assistive technology', () => {
    render(() => <PianoNightApp />)

    expect(
      screen.getByRole('img', {
        name: 'Crescendo from mezzo-piano to mezzo-forte',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', {
        name: 'Hold the sustain pedal through the phrase, then release',
      }),
    ).toBeInTheDocument()
    expectSilentBrowserBoundary()
  })

  it('keeps the phrase lens aligned with a project seek', () => {
    render(() => <PianoNightApp />)

    const seek = screen.getByLabelText('Seek piano project')
    const playhead = screen.getByTestId('piano-night-trace-playhead')
    expect(seek).toHaveAttribute('aria-valuetext', 'Beat 0.0 of 64')
    expect(playhead).toHaveStyle({
      left: '0%',
    })

    fireEvent.input(seek, {
      target: { value: '20' },
    })

    expect(seek).toHaveAttribute('aria-valuetext', 'Beat 20.0 of 64')
    expect(playhead).toHaveStyle({
      left: '31.25%',
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Score performance view' }),
    )

    expect(screen.getByTestId('piano-night-score-view')).toHaveTextContent(
      'bars 5–8',
    )
    expect(screen.getByText('Phrase 2 of 4')).toBeVisible()
    expectSilentBrowserBoundary()
  })

  it('turns the current phrase into an exact, configurable practice loop', () => {
    render(() => <PianoNightApp />)

    const repeat = screen.getByTestId('piano-night-repeat')
    expect(repeat).toHaveAccessibleName('Practice the current phrase')
    expect(repeat).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(repeat)

    expect(repeat).toHaveAccessibleName('Turn practice repeat off')
    expect(repeat).toHaveAttribute('aria-pressed', 'true')
    expect(repeat).toHaveTextContent('1/5')
    expect(screen.getByRole('status')).toHaveTextContent(
      'Phrase 1 ready for 5 passes.',
    )

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    const session = screen.getByRole('tabpanel', { name: 'Session' })
    expect(session).toHaveTextContent('A 0.0 · B 16.0')

    const passes = within(session).getByRole('spinbutton', { name: /Passes/ })
    fireEvent.change(passes, { target: { value: '3' } })
    expect(repeat).toHaveTextContent('1/3')

    fireEvent.click(within(session).getByRole('button', { name: '0.75×' }))
    expect(
      screen.getByRole('combobox', { name: 'Practice speed' }),
    ).toHaveValue('0.75')
    fireEvent.input(
      within(session).getByRole('slider', { name: /Piano volume/ }),
      {
        target: { value: '0.64' },
      },
    )
    expect(session).toHaveTextContent('64%')
    expectSilentBrowserBoundary()
  })

  it('keeps the fallboard volume synced with the persisted audio owner', () => {
    render(() => <PianoNightApp />)

    const transport = screen.getByLabelText('Piano Night transport')
    const fallboardVolume = within(transport).getByRole('slider', {
      name: 'Piano Night master volume',
    })

    expect(fallboardVolume).toHaveValue('0.82')

    fireEvent.input(fallboardVolume, { target: { value: '0.37' } })

    expect(fallboardVolume).toHaveValue('0.37')
    expect(
      localStorage.getItem('pitchperfect_piano_night_master_volume'),
    ).toBeNull()
    fireEvent.change(fallboardVolume)
    expect(localStorage.getItem('pitchperfect_piano_night_master_volume')).toBe(
      '0.37',
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Piano volume set to 37%.',
    )

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    const session = screen.getByRole('tabpanel', { name: 'Session' })
    const sessionVolume = within(session).getByRole('slider', {
      name: 'Piano volume',
    })
    expect(sessionVolume).toHaveValue('0.37')

    fireEvent.input(sessionVolume, { target: { value: '0.44' } })
    expect(localStorage.getItem('pitchperfect_piano_night_master_volume')).toBe(
      '0.37',
    )
    fireEvent.change(sessionVolume)
    expect(localStorage.getItem('pitchperfect_piano_night_master_volume')).toBe(
      '0.44',
    )
    expectSilentBrowserBoundary()
  })

  it('captures manual A/B from the audio clock between presentation frames', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(73)
    render(() => <PianoNightApp />)

    fireEvent.click(screen.getByTestId('piano-night-play'))
    await waitFor(() =>
      expect(screen.getByTestId('piano-night-play')).toHaveAccessibleName(
        'Pause Piano Night',
      ),
    )
    expect(screen.getByLabelText('Seek piano project')).toHaveValue('0')

    audioContext.currentTime = 5
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    const session = screen.getByRole('tabpanel', { name: 'Session' })
    fireEvent.click(within(session).getByRole('button', { name: 'Set A here' }))

    expect(session).toHaveTextContent('A 6.5 · B 64.0')
    expect(
      (screen.getByLabelText('Seek piano project') as HTMLInputElement)
        .valueAsNumber,
    ).toBeCloseTo(6.5, 4)
  })

  it('renders one compact seek timeline with live tempo and speed', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn((query: string) => ({
        matches: query === '(max-width: 1180px)',
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(() => true),
      })),
    })

    render(() => <PianoNightApp />)

    expect(screen.getAllByLabelText('Seek piano project')).toHaveLength(1)
    expect(screen.getByLabelText('Practice timeline')).toHaveTextContent(
      /POSITION.*LIVE BPM.*SPEED/,
    )
    expect(screen.getByLabelText('Practice timeline')).toHaveTextContent('1×')
  })

  // Regression: the fall stage used to pin its visual beat to the current
  // practice phrase whenever the OS asked for reduced motion, so the board sat
  // frozen for a whole 16-beat section while audio played on. Windows Chrome
  // reports reduced motion whenever "Animation effects" is off, which made
  // Piano Night look broken on an ordinary desktop.
  it('keeps the fall track advancing under system reduced motion', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(() => true),
      })),
    })

    render(() => <PianoNightApp />)

    const track = screen.getByTestId('piano-night-fall-track')
    expect(track).toHaveAttribute('data-stage-motion', 'flowing')
    const atStart = track.getAttribute('style')

    fireEvent.input(screen.getByLabelText('Seek piano project'), {
      target: { value: '6.5' },
    })

    expect(track.getAttribute('style')).not.toBe(atStart)
    expect(track.getAttribute('style')).toContain('translate3d(0, 16%, 0)')
  })

  it('offers a stepped stage motion that advances a bar at a time', () => {
    render(() => <PianoNightApp />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    const session = screen.getByRole('tabpanel', { name: 'Session' })
    fireEvent.click(within(session).getByRole('button', { name: 'Stepped' }))

    const track = screen.getByTestId('piano-night-fall-track')
    expect(track).toHaveAttribute('data-stage-motion', 'stepped')

    fireEvent.input(screen.getByLabelText('Seek piano project'), {
      target: { value: '6.5' },
    })
    expect(track).toHaveAttribute('data-anchor-beat', '4')
    expect(track.getAttribute('style')).toContain('translate3d(0, 0%, 0)')

    fireEvent.input(screen.getByLabelText('Seek piano project'), {
      target: { value: '21' },
    })
    expect(track).toHaveAttribute('data-anchor-beat', '20')
    expect(localStorage.getItem('pitchperfect_piano_night_stage_motion')).toBe(
      'stepped',
    )
  })

  it('offers a roving keyboard path and releases its voice on seek', async () => {
    render(() => <PianoNightApp />)

    const middleC = screen.getByRole('button', { name: 'Play C4' })
    const cSharp = screen.getByRole('button', { name: 'Play C#4' })
    expect(middleC).toHaveAttribute('tabindex', '0')

    middleC.focus()
    fireEvent.keyDown(middleC, { key: 'ArrowRight' })
    await waitFor(() => expect(cSharp).toHaveFocus())
    expect(cSharp).toHaveAttribute('tabindex', '0')

    fireEvent.click(cSharp, { detail: 0 })
    await waitFor(() => expect(cSharp).toHaveAttribute('aria-pressed', 'true'))
    expect(createAudioContext).toHaveBeenCalledOnce()

    fireEvent.input(screen.getByLabelText('Seek piano project'), {
      target: { value: '24' },
    })
    expect(cSharp).toHaveAttribute('aria-pressed', 'false')
  })

  it('keeps the roving keyboard focus visible after entering phone layout', async () => {
    let mobile = false
    let notifyMobileChange: (() => void) | undefined
    const compactKeyboardQuery =
      '(max-width: 680px), (max-width: 900px) and (max-height: 500px), (max-width: 1180px) and (hover: none) and (pointer: coarse)'
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn((query: string) => ({
        get matches() {
          return query === compactKeyboardQuery ? mobile : false
        },
        media: query,
        onchange: null,
        addEventListener: vi.fn(
          (type: string, listener: EventListenerOrEventListenerObject) => {
            if (query !== compactKeyboardQuery || type !== 'change') {
              return
            }
            notifyMobileChange = () => {
              if (typeof listener === 'function') listener(new Event('change'))
              else listener.handleEvent(new Event('change'))
            }
          },
        ),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(() => true),
      })),
    })
    render(() => <PianoNightApp />)

    const lowestKey = screen.getByRole('button', { name: 'Play A0' })
    const middleC = screen.getByRole('button', { name: 'Play C4' })
    lowestKey.focus()
    expect(lowestKey).toHaveAttribute('tabindex', '0')

    mobile = true
    notifyMobileChange?.()

    await waitFor(() => {
      expect(lowestKey).toHaveAttribute('data-in-range', 'false')
      expect(lowestKey).toHaveAttribute('tabindex', '-1')
      expect(middleC).toHaveAttribute('tabindex', '0')
      expect(middleC).toHaveFocus()
    })
  })

  it('returns focus to the compact-sheet opener when the sheet closes', async () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn((query: string) => ({
        matches: query === '(max-width: 1180px)',
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(() => true),
      })),
    })
    render(() => <PianoNightApp />)

    const opener = within(
      screen.getByRole('navigation', {
        name: 'Piano Night mobile navigation',
      }),
    ).getByRole('button', { name: 'Open Piano Night settings' })
    opener.focus()
    fireEvent.click(opener)
    const close = screen.getByRole('button', {
      name: 'Close Piano Night controls',
    })
    await waitFor(() => expect(close).toHaveFocus())

    fireEvent.click(close)
    await waitFor(() => expect(opener).toHaveFocus())
  })

  it('announces a touch-key audio activation failure at the action site', async () => {
    audioContext.resume.mockRejectedValue(new Error('blocked'))
    render(() => <PianoNightApp />)

    fireEvent.click(screen.getByRole('button', { name: 'Play C4' }), {
      detail: 0,
    })

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        "Audio could not start. Check this browser's audio permission and try again.",
      )
    })
    expect(createAudioContext).toHaveBeenCalledOnce()
  })

  it('requests MIDI and audio only from the explicit Connect MIDI action', async () => {
    let scheduledFrame: FrameRequestCallback | null = null
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      scheduledFrame = callback
      return 71
    })
    const input: FakeMidiInput = {
      id: 'stage-keyboard',
      name: 'Stage Keyboard',
      manufacturer: 'Mercury Test',
      state: 'connected',
      connection: 'open',
      onmidimessage: null,
    }
    requestMidiAccess.mockResolvedValue(createMidiAccess(input))
    render(() => <PianoNightApp />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    expect(requestMidiAccess).not.toHaveBeenCalled()
    expect(createAudioContext).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Connect MIDI' }))

    await waitFor(() => {
      expect(requestMidiAccess).toHaveBeenCalledOnce()
      expect(screen.getByLabelText('MIDI input')).toHaveValue('stage-keyboard')
    })
    expect(createAudioContext).toHaveBeenCalledOnce()
    expect(screen.getAllByText('Stage Keyboard').length).toBeGreaterThan(0)
    expect(input.onmidimessage).toEqual(expect.any(Function))
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(
        'MIDI keyboard connected to Mercury Felt Synth.',
      )
    })

    fireEvent.click(screen.getByTestId('piano-night-play'))
    await waitFor(() => {
      expect(screen.getByTestId('piano-night-play')).toHaveAccessibleName(
        'Pause Piano Night',
      )
    })
    input.onmidimessage?.({
      data: new Uint8Array([0x90, 44, 100]),
      timeStamp: performance.now(),
    } as MIDIMessageEvent)

    await waitFor(() => {
      expect(
        screen.getByLabelText('Piano Night session status'),
      ).toHaveTextContent(/100%\s*accuracy/)
      expect(
        screen.getByRole('tabpanel', { name: 'Session' }),
      ).toHaveTextContent(/1 hit\s*·\s*0 missed/)
    })
    const heldKey =
      document.querySelector<HTMLButtonElement>('[data-midi="44"]')
    expect(heldKey).toHaveAttribute('aria-pressed', 'true')
    expect(scheduledFrame).not.toBeNull()

    audioContext.currentTime = 60

    await waitFor(() => {
      expect(screen.getByTestId('piano-night-play')).toHaveAccessibleName(
        'Play Piano Night',
      )
      expect(screen.getByRole('status')).toHaveTextContent(
        'Afterglow Study in E-flat complete. Ready to play again.',
      )
      expect(heldKey).toHaveAttribute('aria-pressed', 'false')
    })
    expect(
      audioContext.oscillators.every(
        (oscillator) => oscillator.stop.mock.calls.length > 0,
      ),
    ).toBe(true)
    await waitFor(() => {
      const session = screen.getByRole('tabpanel', { name: 'Session' })
      expect(
        within(session).getByRole('button', {
          name: 'Keep in Hear Yourself',
        }),
      ).toBeEnabled()
      expect(session).toHaveTextContent(
        'Player-only Mercury Felt Synth replay ready',
      )
    })
    fireEvent.input(screen.getByLabelText('Seek piano project'), {
      target: { value: '2' },
    })
    expect(
      within(screen.getByRole('tabpanel', { name: 'Session' })).queryByRole(
        'button',
        { name: 'Keep in Hear Yourself' },
      ),
    ).not.toBeInTheDocument()
    expect(getUserMedia).not.toHaveBeenCalled()
    expect(databaseOpen).not.toHaveBeenCalled()
    expect(createWorker).not.toHaveBeenCalled()
  })

  it('opens the device library only from Music without activating audio or a worker', async () => {
    render(() => <PianoNightApp />)
    expectSilentBrowserBoundary()

    fireEvent.click(
      screen.getAllByRole('button', {
        name: 'Choose music for Piano Night',
      })[0],
    )

    await screen.findByRole('heading', { name: 'Choose what to play' })
    const musicPanel = screen.getByRole('tabpanel', { name: 'Music' })
    await waitFor(() =>
      expect(musicPanel).toHaveAttribute('aria-busy', 'false'),
    )
    await waitFor(() => expect(databaseOpen).toHaveBeenCalled())
    expect(createWorker).not.toHaveBeenCalled()
    expect(createAudioContext).not.toHaveBeenCalled()
    expect(requestMidiAccess).not.toHaveBeenCalled()
    expect(getUserMedia).not.toHaveBeenCalled()
    expect(
      screen.getByRole('button', { name: /Afterglow Study in E-flat/ }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('stages a composed melody without inventing authored coaching', async () => {
    localStorage.setItem(
      'pitchperfect_library',
      JSON.stringify({
        melodies: {
          'device-nocturne': {
            id: 'device-nocturne',
            name: 'Device Nocturne',
            bpm: 132,
            kind: 'melody',
            items: [
              {
                id: 1,
                isRest: false,
                note: { midi: 60 },
                startBeat: 0,
                duration: 2,
                velocity: 100,
              },
            ],
          },
        },
      }),
    )
    render(() => <PianoNightApp />)

    fireEvent.click(
      screen.getAllByRole('button', {
        name: 'Choose music for Piano Night',
      })[0],
    )
    const composition = await screen.findByRole('button', {
      name: /Device Nocturne/,
    })
    fireEvent.click(composition)

    await waitFor(() => {
      expect(screen.getAllByText('Device Nocturne').length).toBeGreaterThan(0)
      expect(screen.getByText('Loaded project performance')).toBeVisible()
      expect(screen.getByRole('status')).toHaveTextContent(
        'Device Nocturne is on stage.',
      )
    })
    expect(screen.getByLabelText('Seek piano project')).toHaveAttribute(
      'aria-valuetext',
      'Beat 0.0 of 2',
    )
    expect(
      screen.getByText(
        'No authored coaching prompt exists for Device Nocturne.',
      ),
    ).toBeVisible()
    expect(
      screen.queryByRole('img', {
        name: 'Crescendo from mezzo-piano to mezzo-forte',
      }),
    ).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: 'Score performance view' }),
    )
    expect(screen.getByTestId('piano-night-score-view')).toHaveAccessibleName(
      'Project score for Device Nocturne',
    )
    expect(screen.getByText('Project score lens')).toBeVisible()
    expect(screen.getByText('Key not specified')).toBeVisible()
    fireEvent.click(
      screen.getByRole('button', { name: 'Keys performance view' }),
    )
    expect(screen.getByTestId('piano-night-keys-view')).toHaveTextContent(
      'Beat 0.0 of 2',
    )
    expect(screen.getByRole('heading', { name: 'C4' })).toBeVisible()
    expect(createWorker).not.toHaveBeenCalled()
    expect(createAudioContext).not.toHaveBeenCalled()
    expect(requestMidiAccess).not.toHaveBeenCalled()
    expect(getUserMedia).not.toHaveBeenCalled()
  })

  it('uses one Music and Settings entry per responsive layout', () => {
    render(() => <PianoNightApp />)

    expect(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' }),
    ).toHaveLength(2)
    expect(
      screen.getAllByRole('button', {
        name: 'Choose music for Piano Night',
      }),
    ).toHaveLength(2)
    expect(
      screen.queryByRole('button', { name: 'Open session controls' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Sounds' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Room' }),
    ).not.toBeInTheDocument()
    // The way out, one per layout — the phone rail is the only chrome on
    // screen there, so without its own copy Piano Night had no exit.
    const exits = screen.getAllByRole('link', {
      name: 'Open the current Piano workspace',
    })
    expect(exits).toHaveLength(2)
    for (const exit of exits) expect(exit).toHaveAttribute('href', '/#/piano')
  })

  it('uses purpose-specific icons for the score, music library, and Piano workspace', () => {
    render(() => <PianoNightApp />)

    expect(
      screen
        .getByLabelText('Piano Night session status')
        .querySelector('[data-icon="score-document"]'),
    ).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('button', { name: 'Choose music for Piano Night' })[0]
        .querySelector('[data-icon="music-library"]'),
    ).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('link', { name: 'Open the current Piano workspace' })[0]
        .querySelector('[data-icon="piano-workspace"]'),
    ).toBeInTheDocument()
  })

  it('keeps Music distinct and reopens the last settings section', async () => {
    render(() => <PianoNightApp />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    fireEvent.click(screen.getByRole('tab', { name: 'Sound' }))
    expect(screen.getByRole('tab', { name: 'Sound' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    fireEvent.click(
      within(
        screen.getByRole('dialog', { name: 'Piano Night controls' }),
      ).getByRole('button', { name: 'Close Piano Night controls' }),
    )

    fireEvent.click(
      screen.getAllByRole('button', {
        name: 'Choose music for Piano Night',
      })[0],
    )
    await screen.findByRole('tabpanel', { name: 'Music' })
    fireEvent.click(
      within(
        screen.getByRole('dialog', { name: 'Piano Night controls' }),
      ).getByRole('button', { name: 'Close Piano Night controls' }),
    )

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    expect(screen.getByRole('tab', { name: 'Sound' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(
      screen.queryByRole('tabpanel', { name: 'Music' }),
    ).not.toBeInTheDocument()
  })

  it('keeps Sound silent until an explicit load and exposes the complete piano setup', () => {
    const fetchRequest = vi.spyOn(globalThis, 'fetch')
    render(() => <PianoNightApp />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    fireEvent.click(screen.getByRole('tab', { name: 'Sound' }))

    const soundPanel = screen.getByRole('tabpanel', { name: 'Sound' })
    expect(
      within(soundPanel).getByRole('heading', {
        name: 'Mercury Concert Grand',
      }),
    ).toBeVisible()
    expect(screen.getByTestId('piano-night-sound-status')).toHaveTextContent(
      'Silent until gesture',
    )

    const concertGrand = within(soundPanel).getByRole('button', {
      name: /Mercury Concert Grand/,
    })
    const feltSynth = within(soundPanel).getByRole('button', {
      name: /Mercury Felt Synth/,
    })
    expect(concertGrand).toHaveAttribute('aria-pressed', 'true')
    expect(feltSynth).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByTestId('piano-night-load-sampled')).toHaveTextContent(
      'Load concert grand',
    )

    const character = within(soundPanel).getByRole('group', {
      name: 'Character',
    })
    expect(
      within(character).getByRole('button', { name: 'Balanced' }),
    ).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(within(character).getByRole('button', { name: 'Bright' }))
    expect(
      within(character).getByRole('button', { name: 'Bright' }),
    ).toHaveAttribute('aria-pressed', 'true')

    const space = within(soundPanel).getByRole('group', { name: 'Space' })
    expect(
      within(space).getByRole('button', { name: 'Studio' }),
    ).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(within(space).getByRole('button', { name: 'Hall' }))
    expect(within(space).getByRole('button', { name: 'Hall' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    fireEvent.click(feltSynth)
    expect(
      within(character).getByRole('button', { name: 'Bright' }),
    ).toBeDisabled()
    expect(
      within(soundPanel).getByText(
        /Character and Space shape Mercury Concert Grand only/,
      ),
    ).toBeVisible()
    fireEvent.click(concertGrand)
    expect(
      within(character).getByRole('button', { name: 'Bright' }),
    ).not.toBeDisabled()

    expect(
      within(soundPanel).getByRole('link', {
        name: 'Salamander Grand Piano V3 by Alexander Holm',
      }),
    ).toHaveAttribute(
      'href',
      'https://github.com/sfzinstruments/SalamanderGrandPiano',
    )
    expect(
      within(soundPanel).getByRole('link', {
        name: 'MP3 adaptation distributed by Jan Forst',
      }),
    ).toHaveAttribute('href', 'https://github.com/darosh/samples-piano-mp3')
    expect(
      within(soundPanel).getByRole('link', { name: 'CC BY 3.0' }),
    ).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/3.0/')
    expect(within(soundPanel).getByText('Load your soundbank')).toBeVisible()
    expect(
      within(soundPanel).getByText(
        'Local Mercury Bank import is planned for a later sound update.',
      ),
    ).toBeVisible()

    expectSilentBrowserBoundary()
    expect(
      fetchRequest.mock.calls.filter(([request]) =>
        String(request).includes('@audio-samples/piano-mp3'),
      ),
    ).toHaveLength(0)
  })

  it('shows playable refinement without returning to the load action', () => {
    const controller = {
      instrumentPreference: () => 'auto' as const,
      soundLoadStatus: () => 'ready' as const,
      soundRefining: () => true,
      soundLoadedSamples: () => 7,
      soundTotalSamples: () => 18,
      soundLoadError: () => null,
      audioActive: () => true,
      soundCharacter: () => 'balanced' as const,
      soundAmbience: () => 'studio' as const,
      setInstrumentPreference: vi.fn(),
      loadSampledInstrument: vi.fn(async () => true),
      setSoundCharacter: vi.fn(),
      setSoundAmbience: vi.fn(),
    } as unknown as PianoNightController

    render(() => <PianoNightSoundPanel controller={controller} />)

    expect(screen.getByTestId('piano-night-sound-status')).toHaveTextContent(
      'Concert grand ready · refining 7 of 18',
    )
    expect(screen.queryByTestId('piano-night-load-sampled')).toBeNull()
    expect(
      screen.getByRole('button', { name: /Mercury Concert Grand/ }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps an optional-detail warning non-blocking after refinement', () => {
    const optionalWarning =
      'Some optional piano details could not be loaded; playable samples remain available.'
    const controller = {
      instrumentPreference: () => 'auto' as const,
      soundLoadStatus: () => 'ready' as const,
      soundRefining: () => false,
      soundLoadedSamples: () => 12,
      soundTotalSamples: () => 18,
      soundLoadError: () => optionalWarning,
      audioActive: () => true,
      soundCharacter: () => 'balanced' as const,
      soundAmbience: () => 'studio' as const,
      setInstrumentPreference: vi.fn(),
      loadSampledInstrument: vi.fn(async () => true),
      setSoundCharacter: vi.fn(),
      setSoundAmbience: vi.fn(),
    } as unknown as PianoNightController

    render(() => <PianoNightSoundPanel controller={controller} />)

    expect(screen.getByTestId('piano-night-sound-status')).toHaveTextContent(
      'Concert grand ready',
    )
    expect(screen.queryByTestId('piano-night-load-sampled')).toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent(optionalWarning)
    expect(
      screen.getByRole('button', { name: /Mercury Concert Grand/ }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps the fallback usable and offers retry when concert-grand loading fails', async () => {
    const fetchSamples = vi.fn(async (_request: RequestInfo | URL) => {
      throw new TypeError('offline')
    })
    vi.stubGlobal('fetch', fetchSamples)
    render(() => <PianoNightApp />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    fireEvent.click(screen.getByRole('tab', { name: 'Sound' }))
    fireEvent.click(screen.getByTestId('piano-night-load-sampled'))

    await waitFor(() => {
      expect(screen.getByTestId('piano-night-sound-status')).toHaveTextContent(
        'Fallback active · concert grand unavailable',
      )
      expect(screen.getByTestId('piano-night-load-sampled')).toHaveTextContent(
        'Retry concert grand',
      )
    })
    const loadError = screen.getByRole('alert')
    expect(loadError).toHaveTextContent(
      'The sampled piano could not finish loading.',
    )
    expect(loadError).toHaveTextContent('The fallback piano remains available.')
    expect(loadError).not.toHaveTextContent(
      /fallback piano remains available\.\s+The fallback remains available/i,
    )
    expect(createAudioContext).toHaveBeenCalledOnce()
    expect(fetchSamples).toHaveBeenCalled()
    expect(
      fetchSamples.mock.calls.every(([request]) =>
        String(request).startsWith(
          'https://cdn.jsdelivr.net/npm/@audio-samples/piano-mp3',
        ),
      ),
    ).toBe(true)

    const firstAttemptCount = fetchSamples.mock.calls.length
    fireEvent.click(screen.getByTestId('piano-night-load-sampled'))
    await waitFor(() => {
      expect(fetchSamples.mock.calls.length).toBeGreaterThan(firstAttemptCount)
      expect(screen.getByTestId('piano-night-load-sampled')).toHaveTextContent(
        'Retry concert grand',
      )
    })

    const feltSynth = screen.getByRole('button', {
      name: /Mercury Felt Synth/,
    })
    fireEvent.click(feltSynth)
    expect(feltSynth).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('status')).toHaveTextContent(
      'Mercury Felt Synth selected.',
    )
  })

  it('persists a Piano room choice without changing sound', () => {
    render(() => <PianoNightApp />)

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
    )
    fireEvent.click(screen.getByRole('tab', { name: 'Room' }))
    const roomButton = screen.getByRole('button', {
      name: /Morning Conservatory/,
    })
    expect(roomButton).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(roomButton)

    expect(roomButton).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('piano-night-shell')).toHaveAttribute(
      'data-room',
      'piano-morning-conservatory',
    )
    expect(screen.getByTestId('piano-night-shell')).toHaveAttribute(
      'data-room-treatment',
      'light',
    )
    expect(
      screen.getByText(
        'Morning Conservatory selected. Instrument sound unchanged.',
      ),
    ).toBeInTheDocument()
    expect(localStorage.getItem('pitchperfect_piano_background')).toBe(
      'piano-morning-conservatory',
    )
    expectSilentBrowserBoundary()
  })

  // The rail is the only chrome on a phone. A button that opens a surface has
  // to close it too, and has to say which one is open — pressing Settings and
  // getting Settings again is a dead end with nothing else to press.
  it('closes the surface a rail button opened when it is pressed again', () => {
    render(() => <PianoNightApp />)

    const settings = screen.getAllByRole('button', {
      name: 'Open Piano Night settings',
    })
    const music = screen.getAllByRole('button', {
      name: 'Choose music for Piano Night',
    })

    for (const button of settings) {
      expect(button).toHaveAttribute('aria-expanded', 'false')
    }

    fireEvent.click(settings[0]!)
    for (const button of settings) {
      expect(button).toHaveAttribute('aria-expanded', 'true')
    }
    // Only the button that opened it claims to have opened it.
    for (const button of music) {
      expect(button).toHaveAttribute('aria-expanded', 'false')
    }

    fireEvent.click(settings[0]!)
    for (const button of settings) {
      expect(button).toHaveAttribute('aria-expanded', 'false')
    }
  })

  it('hands the drawer over when the other rail button is pressed', () => {
    render(() => <PianoNightApp />)

    const settings = screen.getAllByRole('button', {
      name: 'Open Piano Night settings',
    })
    const music = screen.getAllByRole('button', {
      name: 'Choose music for Piano Night',
    })

    fireEvent.click(settings[0]!)
    fireEvent.click(music[0]!)
    expect(music[0]).toHaveAttribute('aria-expanded', 'true')
    expect(settings[0]).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(music[0]!)
    expect(music[0]).toHaveAttribute('aria-expanded', 'false')
  })

  it('marks the coach when the press cannot open it', async () => {
    render(() => <PianoNightApp />)

    const coach = document.querySelector<HTMLElement>('#piano-night-coach')
    expect(coach).not.toBeNull()
    const before = coach?.className ?? ''

    fireEvent.click(screen.getAllByRole('button', { name: /Coach/ })[0]!)

    // On a wide screen the coach is already visible and has no hidden state,
    // so the press moves focus to it and says so. Without that it read as a
    // button that does nothing.
    await waitFor(() => expect(coach).toHaveFocus())
    expect(coach?.className).not.toBe(before)
  })

  it('marks only the white keys a sharp actually sits on top of', () => {
    // Drives the seam that must not show through a translucent black key.
    // Read off the rendered black keys rather than `midi % 12`, so the top
    // white key of the board cannot claim a sharp that was never drawn.
    render(() => <PianoNightApp />)

    const keyboard = screen.getByTestId('piano-night-keyboard')
    const marked = (midi: number): string | null =>
      keyboard
        .querySelector(`button[data-midi="${midi}"]`)
        ?.getAttribute('data-sharp-right') ?? null

    // C4 D4 F4 G4 A4 carry a sharp on their right seam.
    for (const midi of [60, 62, 65, 67, 69]) {
      expect(marked(midi), `midi ${midi}`).toBe('true')
    }
    // E4 and B4 do not — and their full-height seam is the landmark you use
    // to find middle C.
    for (const midi of [64, 71]) {
      expect(marked(midi), `midi ${midi}`).toBe('false')
    }
    // The very top key of an 88-key board is C8: nothing above it.
    expect(marked(108)).toBe('false')
  })

  // ── The room, one press away ───────────────────────────────
  describe('reaching and reading the room', () => {
    const roomButtons = (): HTMLElement[] =>
      screen.getAllByRole('button', { name: 'Choose the Piano Night room' })

    it('opens the room picker from the rail, without going through Settings', () => {
      render(() => <PianoNightApp />)

      fireEvent.click(roomButtons()[0]!)

      expect(screen.getByRole('tabpanel', { name: 'Room' })).toBeInTheDocument()
      expect(screen.getByRole('tab', { name: 'Room' })).toHaveAttribute(
        'aria-selected',
        'true',
      )
    })

    it('puts the room away when the same button is pressed again', () => {
      render(() => <PianoNightApp />)

      fireEvent.click(roomButtons()[0]!)
      expect(roomButtons()[0]).toHaveAttribute('aria-expanded', 'true')

      fireEvent.click(roomButtons()[0]!)
      expect(roomButtons()[0]).toHaveAttribute('aria-expanded', 'false')
      expect(
        screen.queryByRole('tabpanel', { name: 'Room' }),
      ).not.toBeInTheDocument()
    })

    it('lights only its own button, never Settings as well', () => {
      // Both used to answer to the same `drawerSection() !== 'music'`, so
      // opening the room lit two buttons at once and Settings then reopened
      // the room instead of the last settings panel.
      render(() => <PianoNightApp />)

      fireEvent.click(roomButtons()[0]!)

      expect(roomButtons()[0]).toHaveAttribute('aria-expanded', 'true')
      expect(
        screen.getAllByRole('button', { name: 'Open Piano Night settings' })[0],
      ).toHaveAttribute('aria-expanded', 'false')
    })

    it('does not let the room become what Settings reopens', () => {
      render(() => <PianoNightApp />)

      fireEvent.click(roomButtons()[0]!)
      fireEvent.click(
        within(
          screen.getByRole('dialog', { name: 'Piano Night controls' }),
        ).getByRole('button', { name: 'Close Piano Night controls' }),
      )
      fireEvent.click(
        screen.getAllByRole('button', {
          name: 'Open Piano Night settings',
        })[0]!,
      )

      expect(screen.getByRole('tab', { name: 'Session' })).toHaveAttribute(
        'aria-selected',
        'true',
      )
    })

    it('leaves the room legible while it is being picked', () => {
      // A scrim over the room is a scrim over the only thing that answers
      // "is this the one?". The dim comes back for every other panel.
      render(() => <PianoNightApp />)

      fireEvent.click(roomButtons()[0]!)
      expect(screen.getByTestId('piano-night-scrim').className).toContain(
        'scrimClear',
      )

      fireEvent.click(screen.getByRole('tab', { name: 'Session' }))
      expect(screen.getByTestId('piano-night-scrim').className).not.toContain(
        'scrimClear',
      )
    })

    it('carries a room-visibility slider that survives a reload', () => {
      render(() => <PianoNightApp />)
      fireEvent.click(roomButtons()[0]!)

      const slider = screen.getByTestId('piano-night-room-glass')
      expect(slider).toHaveAttribute(
        'aria-valuetext',
        expect.stringContaining('room visibility'),
      )

      fireEvent.input(slider, { target: { value: '0.9' } })

      expect(
        document
          .querySelector<HTMLElement>('[data-testid="piano-night-shell"]')
          ?.style.getPropertyValue('--pn-glass'),
      ).toBe('0.9')
      expect(localStorage.getItem('pitchperfect_pn_room_glass')).toBe('0.9')
    })
  })
})
