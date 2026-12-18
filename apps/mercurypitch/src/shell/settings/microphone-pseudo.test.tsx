// ============================================================
// Microphone and Room noise in the pseudo-language: what is left in English
// ============================================================
//
// Every word the Microphone screen and the Room noise list write
// themselves comes through the language layer (microphone.messages.ts,
// room-noise.messages.ts), so a page in the pseudo-language shows none of
// it in plain English: the input card, the level check, the latency row,
// its button and its sheet's first paragraph, the room's rows, and the
// refused screen. What they still show is named where it is asserted: the
// input's own name, the audio's rate and the latency with their units,
// written in code (a unit's formatting is the next phase's), and the
// room-noise settings' names, which the sensitivity scale writes for the
// website too.

import type { JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setSingMicGranted } from '@/features/sing-room/sing-room-settings'
import { setAppLocale } from '@/lib/i18n/locale'
import { setMicLatencyByDevice } from '@/stores/mic-latency-store'
import { applySensitivityPosition, applySensitivityPreset, } from '@/stores/settings-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { resetRunShell } from '../run-shell-store'
import { resetLatencyMeasured } from './latency-measured'
import { openLatencySheet, resetLatencySheet } from './latency-sheet'
import type * as LevelCheckModule from './level-check'
import type { InputFacts, LevelCheck, LevelCheckState } from './level-check'
import { MicrophoneScreen } from './MicrophoneScreen'
import { RoomNoiseScreen } from './RoomNoiseScreen'

const holder = vi.hoisted(() => ({
  check: null as LevelCheck | null,
  opensAs: 'live' as string,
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
// The wizard's own words are the microphone feedback's, shared with the
// website; the sheet hands it the first paragraph, which is this screen's.
vi.mock('@/features/mic-feedback/MicLatencyWizard', () => ({
  MicLatencyWizard: (props: { intro?: JSX.Element }) => (
    <p data-testid="latency-intro">{props.intro}</p>
  ),
}))

const PSEUDO = /^⟦.*⟧$/su

/** The input as the device names it, and the line's rate with its unit. */
const INPUT = 'iPhone Microphone'
const RATE = '48 kHz'

/** A level check that opens as the test says: live, refused or unreadable. */
function fakeCheck(): LevelCheck {
  const [state, setState] = createSignal<LevelCheckState>('idle')
  const [input, setInput] = createSignal<InputFacts | null>(null)
  return {
    state,
    input,
    peak: () => -9,
    level: () => 0.5,
    rms: () => 0.02,
    start: async () => {
      const next = holder.opensAs as LevelCheckState
      setState(next)
      if (next === 'live') {
        setInput({ label: INPUT, sampleRate: 48_000, channels: 1 })
      }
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

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

async function open(granted: boolean): Promise<HTMLElement> {
  holder.check = fakeCheck()
  setSingMicGranted(granted)
  view = renderShell(() => <MicrophoneScreen />)
  await settle()
  return view.container
}

beforeEach(() => {
  setAppLocale('en-XA')
  holder.opensAs = 'live'
  setMicLatencyByDevice({})
  resetLatencyMeasured()
  applySensitivityPreset('home')
})

afterEach(() => {
  view?.unmount()
  view = null
  holder.check = null
  setSingMicGranted(false)
  resetLatencySheet()
  resetRunShell()
  setAppLocale('en')
})

describe('the Microphone screen in the pseudo-language', () => {
  it("says the closed card and the rows in the layer's words", async () => {
    const container = await open(false)

    expect(q('.mp-mic__meta')?.textContent).toMatch(PSEUDO)
    expect(q('[data-testid="mic-check-start"]')?.textContent).toMatch(PSEUDO)
    expect(q('[data-testid="latency-measure"]')?.textContent).toMatch(PSEUDO)
    // The room-noise setting in force, by the sensitivity scale's name.
    expect(plainEnglish(container)).toEqual(['Home'])
  })

  it("says the live card, the peak and the meter's name in the layer's words", async () => {
    const container = await open(true)

    expect(q('.mp-mic__chip')?.textContent).toMatch(PSEUDO)
    expect(q('.mp-mic__peak')?.textContent).toMatch(PSEUDO)
    expect(q('[data-testid="mic-meter"]')?.getAttribute('aria-label')).toMatch(
      PSEUDO,
    )
    expect(plainEnglish(container)).toEqual([
      INPUT,
      // The input's line: its rate with the unit, and the layer's words.
      expect.stringMatching(/^48 kHz · ⟦[^⟧]+⟧ · ⟦[^⟧]+⟧$/u) as string,
      'Home',
    ])
    expect(plainEnglish(container, { names: [INPUT, RATE, 'Home'] })).toEqual(
      [],
    )
  })

  it("says the latency in the layer's words, with its number and unit", async () => {
    setMicLatencyByDevice({ default: 18 })
    const container = await open(false)

    expect(q('[data-testid="latency-measure"]')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(container)).toEqual(['18 ms', 'Home'])
  })

  it("says the refused screen in the layer's words", async () => {
    holder.opensAs = 'denied'
    const container = await open(true)

    expect(q('[data-testid="mic-denied"] p')?.textContent).toMatch(
      /^⟦.*⟧ ⟦.*⟧$/su,
    )
    expect(q('[data-testid="mic-open-settings"]')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(container)).toEqual([])
  })

  it("opens the latency sheet on the layer's first paragraph", async () => {
    const container = await open(false)
    openLatencySheet()
    await settle()

    expect(q('[data-testid="latency-intro"]')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(container)).toEqual(['Home'])
  })
})

describe('Room noise in the pseudo-language', () => {
  it("says its line, its list's name and each room's line in the layer's words", () => {
    view = renderShell(() => <RoomNoiseScreen />)

    expect(q('.mp-set__caption')?.textContent).toMatch(PSEUDO)
    expect(q('[role="radiogroup"]')?.getAttribute('aria-label')).toMatch(PSEUDO)
    // The settings' own names, as the sensitivity scale writes them.
    expect(plainEnglish(view.container)).toEqual(['Quiet', 'Home', 'Noisy'])
  })

  it("says a setting made by hand in the layer's words", () => {
    applySensitivityPosition(62)
    view = renderShell(() => <RoomNoiseScreen />)

    expect(q('[data-choice="between"] .mp-set-row__sub')?.textContent).toMatch(
      PSEUDO,
    )
    expect(plainEnglish(view.container)).toEqual([
      'Quiet',
      'Home',
      'Noisy',
      expect.stringMatching(/^Between \w+ and \w+$/u) as string,
    ])
  })
})
