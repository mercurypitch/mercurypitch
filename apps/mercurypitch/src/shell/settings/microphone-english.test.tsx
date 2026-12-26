// ============================================================
// The Microphone screen in English, word for word
// ============================================================
//
// The words the Microphone screen builds with values, rendered with sample
// values and held to their whole English: the latency sheet's first
// paragraph on a phone, an iPad and an Android tablet, the peak as shown and
// as a screen reader hears it, the input's line, the latency's row and its
// button on a route still to measure and after, and the day it was
// measured. Written before the English moved into messages, and left as it
// was by the move.

import type { JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setSingMicGranted } from '@/features/sing-room/sing-room-settings'
import { setAudioRouteForTests } from '@/stores/audio-route-store'
import { setMicLatencyByDevice, setMicLatencyByRoute, } from '@/stores/mic-latency-store'
import { applySensitivityPreset } from '@/stores/settings-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { resetRunShell } from '../run-shell-store'
import { measuredLine, recordLatencyMeasured, resetLatencyMeasured, } from './latency-measured'
import { closeLatencySheet, resetLatencySheet } from './latency-sheet'
import type * as LevelCheckModule from './level-check'
import type { InputFacts, LevelCheck, LevelCheckState } from './level-check'
import { FLOOR_DB, inputLine, peakLabel, peakText } from './level-check'
import { MicrophoneScreen } from './MicrophoneScreen'

const holder = vi.hoisted(() => ({
  check: null as LevelCheck | null,
  peak: -9,
}))

vi.mock('./level-check', async (importOriginal) => ({
  ...(await importOriginal<typeof LevelCheckModule>()),
  createLevelCheck: () => holder.check,
}))
vi.mock('@irchiinnuss/mobile-runtime/platform', () => ({
  openAppSettings: vi.fn(async () => true),
  onAppState: vi.fn(() => () => undefined),
}))
vi.mock('@/features/mic-feedback/auto-calibrate', () => ({
  autoCalibrateSensitivity: vi.fn(async () => 'home'),
}))
vi.mock('@/features/mic-feedback/MicLatencyWizard', () => ({
  MicLatencyWizard: (props: { intro?: JSX.Element }) => (
    <p data-testid="latency-intro">{props.intro}</p>
  ),
}))

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

/** The three devices, each with what it is called in a sentence. */
const DEVICES: readonly [string, () => () => void][] = [
  ['phone', () => () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsAndroidTablet],
]

/** A level check that opens live, at the peak the test sets. */
function liveCheck(): LevelCheck {
  const [state, setState] = createSignal<LevelCheckState>('idle')
  const [input, setInput] = createSignal<InputFacts | null>(null)
  const [peak, setPeak] = createSignal(FLOOR_DB)
  return {
    state,
    input,
    peak,
    level: () => 0.5,
    rms: () => 0.02,
    start: async () => {
      setState('live')
      setInput({ label: 'iPhone Microphone', sampleRate: 48_000, channels: 1 })
      setPeak(holder.peak)
    },
    stop: () => {
      setState('idle')
    },
  }
}

let view: RenderedShell | null = null

function q(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector)
}

/** A row as its label, its line under that, and its value. */
function rowParts(id: string): (string | null | undefined)[] {
  const row = q(`[data-settings-row="${id}"]`)
  return [
    row?.querySelector('.mp-set-row__label')?.firstChild?.textContent,
    row?.querySelector('.mp-set-row__sub')?.textContent,
    row?.querySelector('.mp-set-row__value')?.textContent,
  ]
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

async function open(): Promise<void> {
  view = renderShell(() => <MicrophoneScreen />)
  await settle()
}

beforeEach(() => {
  localStorage.clear()
  resetLatencyMeasured()
  resetLatencySheet()
  resetRunShell()
  setMicLatencyByDevice({})
  setMicLatencyByRoute({})
  setAudioRouteForTests(null)
  applySensitivityPreset('home')
  setSingMicGranted(true)
  holder.peak = -9
  holder.check = liveCheck()
})

afterEach(() => {
  view?.unmount()
  view = null
  resetLatencySheet()
  resetRunShell()
  setMicLatencyByDevice({})
  setMicLatencyByRoute({})
  setAudioRouteForTests(null)
})

describe("the latency sheet's first paragraph, word for word", () => {
  for (const [noun, actAs] of DEVICES) {
    it(`says what this ${noun} takes a moment to do`, async () => {
      const restore = actAs()
      try {
        await open()
        q('[data-testid="latency-measure"]')?.click()
        await settle()
        const intro = q('[data-testid="latency-intro"]')?.textContent
        closeLatencySheet()
        await settle()

        expect(intro).toBe(
          `Your ${noun} takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap.`,
        )
      } finally {
        restore()
      }
    })
  }
})

describe('the peak, word for word', () => {
  it('shows the peak and names it for a screen reader', async () => {
    await open()

    expect(q('.mp-mic__peak')?.textContent).toBe('Peak −9 dB')
    expect(q('[data-testid="mic-meter"]')?.getAttribute('aria-label')).toBe(
      'Input level, peaking at minus 9 decibels',
    )
  })

  it('says a peak at full scale, one just above the floor, and the floor', () => {
    expect(peakText(0)).toBe('Peak 0 dB')
    expect(peakLabel(0)).toBe('Input level, peaking at 0 decibels')
    expect(peakText(-59.4)).toBe('Peak −59 dB')
    expect(peakLabel(-59.4)).toBe('Input level, peaking at minus 59 decibels')
    expect(peakText(FLOOR_DB)).toBe('Peak below −60 dB')
    expect(peakLabel(FLOOR_DB)).toBe('Input level, below minus 60 decibels')
    expect(peakText(-75)).toBe('Peak below −60 dB')
    expect(peakLabel(-75)).toBe('Input level, below minus 60 decibels')
  })
})

describe("the input's line, word for word", () => {
  it('says the rate, the channels and the access, in that order', async () => {
    await open()

    expect(q('.mp-mic__meta')?.textContent).toBe(
      '48\u00a0kHz · mono · access allowed',
    )
    expect(inputLine({ label: 'USB', sampleRate: 44_100, channels: 2 })).toBe(
      '44.1\u00a0kHz · stereo · access allowed',
    )
    expect(
      inputLine({ label: 'USB', sampleRate: 16_000, channels: null }),
    ).toBe('16\u00a0kHz · access allowed')
    expect(inputLine({ label: 'USB', sampleRate: null, channels: null })).toBe(
      'access allowed',
    )
  })
})

describe("the latency's row and button, word for word", () => {
  it('says a latency never measured', async () => {
    await open()

    expect(rowParts('mic-latency')).toEqual([
      'Latency',
      undefined,
      'Not measured',
    ])
    expect(q('[data-testid="latency-measure"]')?.textContent).toBe(
      'Measure latency',
    )
  })

  it('says the latency with the day it was measured', async () => {
    setMicLatencyByDevice({ default: 18 })
    recordLatencyMeasured(new Date(2026, 8, 21, 12))
    await open()

    expect(rowParts('mic-latency')).toEqual([
      'Latency',
      'Measured 21 September 2026',
      '18\u00a0ms',
    ])
    expect(q('[data-testid="latency-measure"]')?.textContent).toBe(
      'Measure latency again',
    )
    expect(measuredLine(new Date(2027, 0, 5, 12))).toBe(
      'Measured 5 January 2027',
    )
  })

  for (const [route, name] of [
    ['bluetooth', 'Bluetooth'],
    ['airplay', 'AirPlay'],
    ['hdmi', 'HDMI'],
  ] as const) {
    it(`names ${name} while its latency is still to measure`, async () => {
      setMicLatencyByDevice({ default: 18 })
      recordLatencyMeasured(new Date(2026, 8, 21, 12))
      setAudioRouteForTests(route)
      await open()

      expect(rowParts('mic-latency')).toEqual([
        'Latency',
        `Not yet measured on ${name}`,
        '18\u00a0ms',
      ])
      expect(q('[data-testid="latency-measure"]')?.textContent).toBe(
        `Measure latency for ${name}`,
      )
    })
  }
})
