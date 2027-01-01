// ============================================================
// The website's controls of the microphone and the voice, in every state
// ============================================================
//
// The voice types to pick from in Settings, the room's slider in the panel
// at the side and in Settings, what to try when a microphone misbehaves, and
// the picker that Find my key asks with. Each stands over the real stores
// and meters, and a history is seeded as a session leaves one. The English
// pins and the pseudo-language walk open the same states.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { vi } from 'vitest'
import { publishDetectionFrame, resetSignalQuality } from '@/lib/signal-quality'
import { setMicActive } from '@/stores/mic-store'
import { setSessionResults } from '@/stores/practice-session-store'
import { applyAccuracyTier, applySensitivityPosition, } from '@/stores/settings-store'
import { seedSessionWithNotes } from '@/tests/utils/session-fixtures'
import { VoiceTypePicker } from './key-shift/VoiceTypePicker'
import { MicSensitivityControls } from './MicSensitivityControls'
import { MicSensitivitySlider } from './MicSensitivitySlider'
import { MicTroubleshooting } from './MicTroubleshooting'
import { VocalRangeSelector } from './VocalRangeSelector'

/** A quiet room, a microphone that is off and nothing sung yet. */
export function setOut(): void {
  vi.useFakeTimers({
    toFake: ['performance', 'setInterval', 'clearInterval'],
  })
  localStorage.clear()
  setSessionResults([])
  applyAccuracyTier('learning')
  applySensitivityPosition(0)
}

export function clearAway(): void {
  cleanup()
  setMicActive(false)
  resetSignalQuality()
  setSessionResults([])
  vi.useRealTimers()
}

const drawn = (view: () => JSX.Element): HTMLElement => render(view).container

/** Ten notes of a practice, all on key. */
const sungNotes = (midis: readonly number[]): void =>
  seedSessionWithNotes(midis.map((midi) => ({ midi, avgCents: 10 })))

const detect = (midis: readonly number[]): HTMLElement => {
  sungNotes(midis)
  const root = drawn(() => <VocalRangeSelector />)
  fireEvent.click(root.querySelector('button')!)
  return root
}

const HIGH = [72, 73, 74, 75, 76, 77, 78, 79, 80, 81]

/** The detector's answer on so many frames, the first of them heard. */
function frames(heard: number, all: number): void {
  for (let frame = 0; frame < all; frame++) {
    publishDetectionFrame({
      rms: 0.05,
      clarity: frame < heard ? 0.9 : 0.1,
      accepted: frame < heard,
      frequency: frame < heard ? 220 : 0,
      gateRms: 0.01,
      confidenceFloor: 0.5,
      atMs: performance.now(),
    })
  }
}

/** The microphone on, in the slider of a page or of the narrow panel. */
function listening(view: () => JSX.Element, ms: number): HTMLElement {
  setMicActive(true)
  const root = drawn(view)
  vi.advanceTimersByTime(ms)
  return root
}

const picker = (): HTMLElement => {
  render(() => (
    <VoiceTypePicker open onPick={() => undefined} onCancel={() => undefined} />
  ))
  return screen.getByRole('dialog')
}

export const CONTROL_STATES = {
  // ── The voice types, in Settings ──
  'the voice types': () => drawn(() => <VocalRangeSelector />),
  'ten notes to go by': () => {
    sungNotes(HIGH)
    return drawn(() => <VocalRangeSelector />)
  },
  'a voice found in them': () => detect(HIGH),
  'notes that say nothing of a voice': () =>
    detect(Array.from({ length: 12 }, () => 60)),

  // ── The panel at the side ──
  'the panel, its microphone off': () =>
    drawn(() => <MicSensitivityControls />),
  'the panel as it measures the room': () => {
    const root = drawn(() => (
      <MicSensitivityControls
        onAutoCalibrate={() => new Promise(() => undefined)}
      />
    ))
    fireEvent.click([...root.querySelectorAll('button')].at(-1)!)
    return root
  },
  'the panel, its microphone on': () =>
    listening(() => <MicSensitivityControls />, 600),

  // ── The slider in Settings ──
  'between two rooms': () => {
    applySensitivityPosition(55)
    return drawn(() => <MicSensitivitySlider />)
  },
  'most of the singing gets through': () => {
    frames(30, 40)
    return listening(() => <MicSensitivitySlider />, 600)
  },
  'six seconds without a sound': () =>
    listening(() => <MicSensitivitySlider />, 6500),

  // ── What to try, on the challenges' stage ──
  'what to try, its microphone off': () => drawn(() => <MicTroubleshooting />),
  'what to try, its microphone on': () =>
    listening(() => <MicTroubleshooting />, 600),

  // ── Find my key's question ──
  'the voice picker': picker,
} satisfies Record<string, () => HTMLElement>

export type ControlState = keyof typeof CONTROL_STATES
