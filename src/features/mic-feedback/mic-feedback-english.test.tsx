// ============================================================
// The microphone's notices and the latency wizard, in English
// ============================================================
//
// The words the latency wizard and the microphone's notices build with
// values, rendered or called with sample values and held to their whole
// English: the round trip a run measured and the clicks it matched, with a
// spread and without one; the notice when a number is set or cleared, on
// the phone's own outputs and on a TV over AirPlay; and the notice that
// names the room noise auto-calibration picked, for each of the three.
// Written before the English moved into messages, and left as it was by
// the move.

import { fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { autoCalibrateSensitivity } from '@/features/mic-feedback/auto-calibrate'
import { MicLatencyWizard } from '@/features/mic-feedback/MicLatencyWizard'
import type * as MicLatency from '@/lib/mic-latency'
import type * as MicLatencyRoute from '@/lib/mic-latency-route'
import type { RouteLatencyResult } from '@/lib/mic-latency-route'
import { setAudioRouteForTests } from '@/stores/audio-route-store'
import { setMicLatencyByDevice, setMicLatencyByRoute, setMicLatencySpreadByDevice, setMicLatencySpreadByRoute, } from '@/stores/mic-latency-store'
import type * as Notifications from '@/stores/notifications-store'
import { showNotification } from '@/stores/notifications-store'
import type * as SettingsStore from '@/stores/settings-store'

const fake = vi.hoisted(() => ({
  processor: null as null | {
    onaudioprocess: ((event: unknown) => void) | null
  },
  /** What the phone's own run answers. */
  summary: null as null | RouteLatencyResult,
  /** What a route's run answers. */
  routeResult: null as null | RouteLatencyResult,
}))

vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<typeof Notifications>()),
  showNotification: vi.fn(),
}))
vi.mock('@/stores/settings-store', async (importOriginal) => ({
  ...(await importOriginal<typeof SettingsStore>()),
  applySensitivityPreset: vi.fn(),
}))
vi.mock('@/lib/mic-manager', () => ({
  micManager: {
    acquire: vi.fn(async () => ({}) as MediaStream),
    acquireFrom: vi.fn(),
    release: vi.fn(),
    getResolvedDevice: () => null,
    getPreferredDevice: () => null,
  },
}))
vi.mock('@/lib/mic-latency', async (importOriginal) => ({
  ...(await importOriginal<typeof MicLatency>()),
  detectOnsets: () => [1.02],
  matchOnsetDeltas: () => [0.018],
  summariseLatency: () =>
    fake.summary ?? { latencyMs: 18, spreadMs: 3, hits: 8, failure: null },
}))
vi.mock('@/lib/mic-latency-route', async (importOriginal) => ({
  ...(await importOriginal<typeof MicLatencyRoute>()),
  measureRouteLatency: vi.fn(
    () =>
      fake.routeResult ?? {
        latencyMs: 240,
        spreadMs: 12,
        hits: 7,
        failure: null,
      },
  ),
}))

/** Just enough of an AudioContext for one run: nothing plays, nothing is heard. */
class FakeAudioContext {
  currentTime = 0
  sampleRate = 48_000
  destination = {}
  resume = async (): Promise<void> => undefined
  close = async (): Promise<void> => undefined
  createMediaStreamSource() {
    return { connect: (node: unknown) => node, disconnect: vi.fn() }
  }
  createScriptProcessor() {
    const processor = {
      onaudioprocess: null as ((event: unknown) => void) | null,
      connect: (node: unknown) => node,
      disconnect: vi.fn(),
    }
    fake.processor = processor
    return processor
  }
  createGain() {
    return {
      gain: {
        value: 1,
        setValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
      },
      connect: (node: unknown) => node,
      disconnect: vi.fn(),
    }
  }
  createOscillator() {
    return {
      type: 'sine',
      frequency: { value: 0 },
      connect: (node: unknown) => node,
      start: vi.fn(),
      stop: vi.fn(),
    }
  }
}

/** Every paragraph's words, as the wizard draws them. */
function paragraphs(): string[] {
  return [...document.querySelectorAll('p')].map((p) => p.textContent ?? '')
}

/** One run of the wizard up to its answer, as the wizard's own suite runs it. */
async function runWizard(): Promise<void> {
  vi.useFakeTimers()
  vi.stubGlobal('AudioContext', FakeAudioContext)
  render(() => <MicLatencyWizard onClose={vi.fn()} />)
  fireEvent.click(screen.getByText('Start'))
  await vi.advanceTimersByTimeAsync(0)
  fake.processor?.onaudioprocess?.({
    inputBuffer: { getChannelData: () => new Float32Array(512) },
  })
  await vi.advanceTimersByTimeAsync(12_000)
}

function reset(): void {
  localStorage.clear()
  setMicLatencyByDevice({})
  setMicLatencySpreadByDevice({})
  setMicLatencyByRoute({})
  setMicLatencySpreadByRoute({})
  setAudioRouteForTests(null)
}

beforeEach(() => {
  reset()
  fake.processor = null
  fake.summary = null
  fake.routeResult = null
  vi.mocked(showNotification).mockClear()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  reset()
})

describe('a run, answered', () => {
  it('says the round trip and the clicks it matched, with their spread', async () => {
    await runWizard()

    expect(paragraphs()).toEqual([
      '18\u00a0ms round trip',
      'Matched 8 of 8 clicks, spread 3 ms. A wide spread means the room was noisy and the run is worth repeating.',
    ])
  })

  it('leaves the spread out when the run has none', async () => {
    fake.summary = { latencyMs: 21, spreadMs: null, hits: 5, failure: null }

    await runWizard()

    expect(paragraphs()).toEqual([
      '21\u00a0ms round trip',
      'Matched 5 of 8 clicks. A wide spread means the room was noisy and the run is worth repeating.',
    ])
  })

  it('says a TV run the same way, with the clicks the phone plays', async () => {
    setAudioRouteForTests('airplay')

    await runWizard()

    expect(paragraphs()).toEqual([
      '240\u00a0ms round trip',
      'Matched 7 of 8 clicks, spread 12 ms. A wide spread means the room was noisy and the run is worth repeating.',
    ])
  })

  it('says why a run on the phone kept nothing, and when it cannot say', async () => {
    fake.summary = { latencyMs: null, spreadMs: null, hits: 0, failure: null }

    await runWizard()

    expect(paragraphs()).toEqual(['The run did not produce a usable number.'])
  })
})

describe('the notice', () => {
  it('names the number set, on the phone’s own outputs', async () => {
    await runWizard()
    fireEvent.click(screen.getByText('Use this'))

    expect(showNotification).toHaveBeenCalledWith(
      'Microphone latency set to 18 ms for this input.',
      'success',
    )
  })

  it('names the number set and the route, on a TV over AirPlay', async () => {
    setAudioRouteForTests('airplay')
    await runWizard()
    fireEvent.click(screen.getByText('Use this'))

    expect(showNotification).toHaveBeenCalledWith(
      'Microphone latency set to 240 ms for this input on AirPlay.',
      'success',
    )
  })

  it('says the offset is cleared, on the phone’s own outputs', () => {
    setMicLatencyByDevice({ default: 18 })
    render(() => <MicLatencyWizard onClose={vi.fn()} />)
    fireEvent.click(screen.getByText('Clear offset'))

    expect(showNotification).toHaveBeenCalledWith(
      'Microphone latency offset cleared.',
      'info',
    )
  })

  it('says which route the offset is cleared for, on a TV over AirPlay', () => {
    setMicLatencyByDevice({ default: 60 })
    setMicLatencyByRoute({ 'airplay:default': 240 })
    setAudioRouteForTests('airplay')
    render(() => <MicLatencyWizard onClose={vi.fn()} />)
    fireEvent.click(screen.getByText('Clear offset'))

    expect(showNotification).toHaveBeenCalledWith(
      'Microphone latency offset cleared for AirPlay.',
      'info',
    )
  })
})

describe('auto-calibration', () => {
  /** One calibration at a level that stays put, its rAF loop run at once. */
  async function calibrate(level: number): Promise<void> {
    let now = 0
    vi.spyOn(performance, 'now').mockImplementation(() => {
      now += 600
      return now
    })
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0)
      return 1
    })
    await autoCalibrateSensitivity(() => level)
  }

  it('names the room noise it picked, in quotes, for each of the three', async () => {
    await calibrate(0.005)
    await calibrate(0.02)
    await calibrate(0.05)

    expect(vi.mocked(showNotification).mock.calls).toEqual([
      ['Calibrating. Stay quiet for a moment…', 'info'],
      ['Mic sensitivity set to "quiet" (room noise).', 'success'],
      ['Calibrating. Stay quiet for a moment…', 'info'],
      ['Mic sensitivity set to "home" (room noise).', 'success'],
      ['Calibrating. Stay quiet for a moment…', 'info'],
      ['Mic sensitivity set to "noisy" (room noise).', 'success'],
    ])
  })
})
