// ============================================================
// The Microphone screen refused, in English, word for word
// ============================================================
//
// Refused, the screen's note leads with the microphone's icon and its
// button with another, so the English diff reads their words as built
// with values. Held here to their whole text: the note's two sentences,
// the button's words, and the Input row under them. Written before the
// English moved into messages, and left as it was by the move.

import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setSingMicGranted } from '@/features/sing-room/sing-room-settings'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { resetRunShell } from '../run-shell-store'
import { resetLatencySheet } from './latency-sheet'
import type * as LevelCheckModule from './level-check'
import type { LevelCheck, LevelCheckState } from './level-check'
import { FLOOR_DB } from './level-check'
import { MicrophoneScreen } from './MicrophoneScreen'

const holder = vi.hoisted(() => ({
  check: null as LevelCheck | null,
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
  MicLatencyWizard: () => null,
}))

/** A level check the phone refuses as it opens. */
function refusedCheck(): LevelCheck {
  const [state, setState] = createSignal<LevelCheckState>('idle')
  return {
    state,
    input: () => null,
    peak: () => FLOOR_DB,
    level: () => 0,
    rms: () => 0,
    start: async () => {
      setState('denied')
    },
    stop: () => {
      setState('idle')
    },
  }
}

let view: RenderedShell | null = null

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

afterEach(() => {
  view?.unmount()
  view = null
  holder.check = null
  setSingMicGranted(false)
  resetLatencySheet()
  resetRunShell()
})

describe('the Microphone screen with the microphone refused, in English', () => {
  it('says so in two sentences, then Open Settings and the Input row', async () => {
    holder.check = refusedCheck()
    setSingMicGranted(true)
    view = renderShell(() => <MicrophoneScreen />)
    await settle()

    const note = document.querySelector('[data-testid="mic-denied"] p')
    const button = document.querySelector('[data-testid="mic-open-settings"]')
    const input = document.querySelector('[data-settings-row="mic-input"]')

    expect(note?.textContent).toBe(
      'Microphone access is off. Mercury Pitch cannot hear you until it is allowed in the Settings app.',
    )
    expect(note?.querySelector('strong')?.textContent).toBe(
      'Microphone access is off.',
    )
    expect(button?.textContent).toBe('Open Settings')
    expect(
      input?.querySelector('.mp-set-row__label')?.firstChild?.textContent,
    ).toBe('Input')
    expect(input?.querySelector('.mp-set-row__value')?.textContent).toBe(
      'Not available',
    )
  })
})
