// ============================================================
// The microphone's wizard and notices in the pseudo-language
// ============================================================
//
// Every word the latency wizard and the microphone's notices write comes
// through the language layer (mic-latency.messages.ts,
// mic-feedback.messages.ts), so in the pseudo-language none of it is plain
// English: the wizard before a run, during one, after one that kept a
// number and after one that did not, on the phone's own outputs and on a
// TV; its notices; a route's own words for a failed run; and the notices
// about a microphone that is off or hears too little, the offer to turn it
// on, the noise warning and the room-noise check. What is left is named
// where it is asserted: a delay with its unit in bold ("25 ms"), written
// in code (a unit's formatting is the next phase's), and a route's name
// ("AirPlay"), which stays as it is. The bold sits inside its sentence's
// message, so the wizard's lines are swept whole, as a singer reads them
// (src/tests/helpers/pseudo-rich.ts).

import { fireEvent, render } from '@solidjs/testing-library'
import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { autoCalibrateSensitivity } from '@/features/mic-feedback/auto-calibrate'
import { routeFailureCopy } from '@/features/mic-feedback/latency-route-copy'
import { MicLatencyWizard } from '@/features/mic-feedback/MicLatencyWizard'
import { ADVISOR_POLL_MS, createSignalQualityAdvisor, } from '@/features/mic-feedback/signal-quality-advisor'
import { MIC_INSIGHT_MESSAGE } from '@/features/mic-feedback/useMicInsights'
import { usePlaybackMicNudge } from '@/features/mic-feedback/usePlaybackMicNudge'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as MicLatency from '@/lib/mic-latency'
import type * as MicLatencyRoute from '@/lib/mic-latency-route'
import type { RouteLatencyResult } from '@/lib/mic-latency-route'
import { publishDetectionFrame, resetSignalQuality } from '@/lib/signal-quality'
import { setAudioRouteForTests } from '@/stores/audio-route-store'
import { setMicLatencyByDevice, setMicLatencyByRoute, setMicLatencySpreadByDevice, setMicLatencySpreadByRoute, } from '@/stores/mic-latency-store'
import type * as Notifications from '@/stores/notifications-store'
import { showActionNotification, showNotification, } from '@/stores/notifications-store'
import type * as SettingsStore from '@/stores/settings-store'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'

const fake = vi.hoisted(() => ({
  processor: null as null | {
    onaudioprocess: ((event: unknown) => void) | null
  },
  /** What the phone's own run answers. */
  summary: null as null | RouteLatencyResult,
}))

vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<typeof Notifications>()),
  showNotification: vi.fn(),
  showActionNotification: vi.fn(() => 1),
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
  measureRouteLatency: vi.fn(() => ({
    latencyMs: 240,
    spreadMs: 12,
    hits: 7,
    failure: null,
  })),
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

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

/** The wizard's buttons in order, the close button first. */
function buttons(root: Element): HTMLButtonElement[] {
  return [...root.querySelectorAll('button')]
}

/** Every bold delay the wizard draws, as it draws it. */
function bold(root: Element): string[] {
  return [...root.querySelectorAll('strong')].map((b) => b.textContent ?? '')
}

/** A string's plain English, as the sweep reads a page holding it. */
function plain(text: string): string[] {
  const probe = document.createElement('p')
  probe.textContent = text
  return plainEnglish(probe)
}

function wizard(): HTMLElement {
  return render(() => <MicLatencyWizard onClose={vi.fn()} />).container
}

/** One run of the wizard up to its answer, started from its Start button. */
async function run(): Promise<HTMLElement> {
  vi.useFakeTimers()
  vi.stubGlobal('AudioContext', FakeAudioContext)
  const root = wizard()
  fireEvent.click(buttons(root)[1])
  await vi.advanceTimersByTimeAsync(0)
  fake.processor?.onaudioprocess?.({
    inputBuffer: { getChannelData: () => new Float32Array(512) },
  })
  await vi.advanceTimersByTimeAsync(12_000)
  return root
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
  setAppLocale('en-XA')
  reset()
  fake.processor = null
  fake.summary = null
  vi.mocked(showNotification).mockClear()
  vi.mocked(showActionNotification).mockClear()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  reset()
  setAppLocale('en')
})

describe('the latency wizard in the pseudo-language', () => {
  it("says its first screen in the layer's words, the delay in use in bold", () => {
    setMicLatencyByDevice({ default: 25 })
    const root = wizard()

    expect(
      root.querySelector('[role="group"]')?.getAttribute('aria-label'),
    ).toMatch(PSEUDO)
    expect(buttons(root)[0].getAttribute('aria-label')).toMatch(PSEUDO)
    expect(buttons(root).map((b) => b.textContent)).toEqual([
      '',
      expect.stringMatching(PSEUDO),
      expect.stringMatching(PSEUDO),
    ])
    // The delay with its unit, written in code inside the sentence's slot.
    expect(bold(root)).toEqual(['25 ms'])
    expect(plainEnglishAcross(root, 'p')).toEqual([])
  })

  it("says a TV's own note, and a number not yet measured there", () => {
    setMicLatencyByDevice({ default: 60 })
    setAudioRouteForTests('airplay')
    const root = wizard()

    const lines = [...root.querySelectorAll('p')].map((p) => p.textContent)
    expect(lines).toHaveLength(4)
    for (const line of lines) expect(line).toMatch(PSEUDO)
    expect(lines[3]).toContain('AirPlay')
    expect(bold(root)).toEqual(['60 ms'])
    expect(plainEnglishAcross(root, 'p')).toEqual([])
  })

  it("says the run listening in the layer's words", async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const root = wizard()
    fireEvent.click(buttons(root)[1])
    await Promise.resolve()
    await Promise.resolve()

    expect(root.querySelector('p')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(root)).toEqual([])
  })

  it('says the round trip and the clicks matched, the delay in bold', async () => {
    const root = await run()

    expect(bold(root)).toEqual(['18 ms'])
    expect(
      buttons(root)
        .slice(1)
        .map((b) => b.textContent),
    ).toEqual([expect.stringMatching(PSEUDO), expect.stringMatching(PSEUDO)])
    expect(plainEnglishAcross(root, 'p')).toEqual([])
  })

  it('says a run that kept nothing, with or without its reason', async () => {
    fake.summary = {
      latencyMs: null,
      spreadMs: null,
      hits: 2,
      failure: 'too-few-hits',
    }
    const root = await run()

    expect(root.querySelector('p')?.textContent).toMatch(PSEUDO)
    expect(buttons(root)[1].textContent).toMatch(PSEUDO)
    expect(plainEnglish(root)).toEqual([])
  })

  it('says the notices it leaves, a route named in them', async () => {
    setAudioRouteForTests('airplay')
    const root = await run()
    fireEvent.click(buttons(root)[1])

    const [set] = vi.mocked(showNotification).mock.calls[0] ?? []
    expect(set).toMatch(PSEUDO)
    expect(set).toContain('AirPlay')
    expect(plain(set ?? '')).toEqual([])
  })

  it('says the offset cleared, with and without a route', () => {
    setMicLatencyByDevice({ default: 18 })
    let root = wizard()
    fireEvent.click(buttons(root)[2])
    setMicLatencyByDevice({ default: 60 })
    setMicLatencyByRoute({ 'airplay:default': 240 })
    setAudioRouteForTests('airplay')
    root = wizard()
    fireEvent.click(buttons(root)[2])

    const said = vi.mocked(showNotification).mock.calls.map(([text]) => text)
    expect(said).toHaveLength(2)
    for (const text of said) expect(plain(text)).toEqual([])
  })
})

describe("a route's words for a failed run, in the pseudo-language", () => {
  const failed = (
    failure: RouteLatencyResult['failure'],
    heardMs?: number,
  ): RouteLatencyResult => ({
    latencyMs: null,
    spreadMs: null,
    hits: 0,
    failure,
    heardMs,
  })

  it('says each one, the TV or the speaker inside it', () => {
    const lines = [
      routeFailureCopy(failed('too-late', 1600), 'airplay'),
      routeFailureCopy(failed('too-late', 1240), 'hdmi'),
      routeFailureCopy(failed('too-late', 2050), 'bluetooth'),
      routeFailureCopy(failed('too-few-hits'), 'airplay'),
      routeFailureCopy(failed('too-few-hits'), 'bluetooth'),
      routeFailureCopy(failed('not-heard'), 'hdmi'),
      routeFailureCopy(failed('not-heard'), 'bluetooth'),
    ]
    for (const line of lines) {
      expect(line).toMatch(PSEUDO)
      expect(plain(line ?? '')).toEqual([])
    }
  })
})

describe("the microphone's notices in the pseudo-language", () => {
  it('says what the microphone misses while a melody plays', () => {
    expect(MIC_INSIGHT_MESSAGE.none).toBe('')
    expect(MIC_INSIGHT_MESSAGE['mic-off']).toMatch(PSEUDO)
    expect(MIC_INSIGHT_MESSAGE['no-input']).toMatch(PSEUDO)
    expect(MIC_INSIGHT_MESSAGE['too-quiet']).toMatch(PSEUDO)
  })

  it('offers to turn the microphone on, with its button', () => {
    const [playing, setPlaying] = createSignal(false)
    const dispose = createRoot((done) => {
      usePlaybackMicNudge({
        isPlaying: playing,
        micActive: () => false,
        isRelevantTab: () => true,
        onEnableMic: vi.fn(),
      })
      return done
    })
    setPlaying(true)

    const [text, , action] = vi.mocked(showActionNotification).mock.calls[0]
    expect(text).toMatch(PSEUDO)
    expect(action.label).toMatch(PSEUDO)
    dispose()
  })

  it('warns of noise setting off notes, its title and its button', () => {
    vi.useFakeTimers()
    resetSignalQuality()
    const notify = vi.fn(() => 42)
    let frameAt = 1_000_000
    const dispose = createSignalQualityAdvisor({
      now: () => 5_000_000,
      frameNow: () => frameAt,
      notify: notify as never,
      dismiss: vi.fn() as never,
      openSettings: vi.fn() as never,
      revealPanel: vi.fn(() => false) as never,
      preset: () => 'quiet',
      storage: { getItem: () => null, setItem: () => undefined },
    })
    // Two frames in six accepted, at a low clarity: a room setting off
    // notes nobody sang, as the advisor's own suite feeds it.
    const until = frameAt + 6_000
    while (frameAt < until) {
      for (let i = 0; i < 6; i += 1) {
        frameAt += 33
        publishDetectionFrame({
          rms: 0.012,
          clarity: i < 2 ? 0.33 : 0.15,
          accepted: i < 2,
          frequency: i < 2 ? 233 : 0,
          gateRms: 0.005,
          confidenceFloor: 0.3,
          atMs: frameAt,
        })
      }
    }
    vi.advanceTimersByTime(ADVISOR_POLL_MS)

    const [text, , action, options] = notify.mock.calls[0] as unknown as [
      string,
      string,
      { label: string },
      { title: string },
    ]
    expect(text).toMatch(PSEUDO)
    expect(action.label).toMatch(PSEUDO)
    expect(options.title).toMatch(PSEUDO)
    dispose()
  })

  it('says the room-noise check and the setting it picked', async () => {
    let now = 0
    vi.spyOn(performance, 'now').mockImplementation(() => {
      now += 600
      return now
    })
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0)
      return 1
    })
    await autoCalibrateSensitivity(() => 0.02)

    const said = vi.mocked(showNotification).mock.calls.map(([text]) => text)
    expect(said).toEqual([
      expect.stringMatching(PSEUDO),
      expect.stringMatching(PSEUDO),
    ])
  })
})
