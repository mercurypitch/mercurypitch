// ============================================================
// The website's Settings, tab by tab, in every state
// ============================================================
//
// The strip of tabs, General down to Guided Path, Practice, Karaoke and
// Credits, each over the real stores. What General says after Guided Path,
// and Display & Controls, are not read here.
//
// A test that uses this mocks the pieces that say words of their own (the
// account, the prices, the mic check, the room's slider, the voice types and
// the wizard that measures a delay), so what is left is what the panel says
// itself. The prices and the mic check load late: `late` stands for them.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { Component } from 'solid-js'
import { createResource } from 'solid-js'
import { clearMicLatency, setMicLatencyMs } from '@/stores/mic-latency-store'
import { setBreakIntervalMin, setPracticeIntervalMin, setPracticeTimerEnabled, } from '@/stores/practice-timer-store'
import type { PitchBufferSize } from '@/stores/settings-store'
import { applyAccuracyTier, applySensitivityPosition, DEFAULT_ADSR, DEFAULT_REVERB, setAdsr, setDetectionThreshold, setMinAmplitude, setMinConfidence, setPitchAlgorithm, setPitchBufferSize, setReverbConfigSignal, setScoreMode, setSensitivity, } from '@/stores/settings-store'
import { setPlaybackSpeed } from '@/stores/transport-store'
import type { SettingsSection } from '@/stores/ui-store'
import { setSettingsSection, setShowWelcome } from '@/stores/ui-store'
import { SettingsPanel } from './SettingsPanel'

let onTheWay = false

/** A piece the panel loads late, and what stands in its place here. */
export const late = (piece: string): Component => {
  const Late: Component = () => {
    const [loaded] = createResource(() =>
      onTheWay ? new Promise<string>(() => undefined) : piece,
    )
    return <p>{loaded()}</p>
  }
  return Late
}

export const MIC_CHECK = '(the mic check)'
export const PRICES = '(the prices)'

/** What a tab waits for before it has loaded. */
const LOADS: Partial<Record<SettingsSection, string>> = {
  singing: MIC_CHECK,
  credits: PRICES,
}

/** A browser that is new to the app, with a microphone nobody measured. */
export function setOut(): void {
  localStorage.clear()
  onTheWay = false
  applyAccuracyTier('learning')
  applySensitivityPosition(0)
  setPitchAlgorithm('yin')
  setPitchBufferSize(1024)
  setAdsr(DEFAULT_ADSR)
  setReverbConfigSignal(DEFAULT_REVERB)
  setPlaybackSpeed(1)
  setPracticeTimerEnabled(false)
  clearMicLatency()
}

export function clearAway(): void {
  cleanup()
  setShowWelcome(false)
  setSettingsSection('account')
}

async function open(tab: SettingsSection): Promise<HTMLElement> {
  setSettingsSection(tab)
  const root = render(() => <SettingsPanel />).container
  const loads = LOADS[tab]
  if (loads !== undefined && !onTheWay) await screen.findByText(loads)
  return root
}

const openLate = async (tab: SettingsSection): Promise<HTMLElement> => {
  onTheWay = true
  return open(tab)
}

/** General, cut off after Guided Path. */
async function general(): Promise<HTMLElement> {
  const root = await open('account')
  const sections = [
    ...root.querySelector('[role="tablist"]')!.parentElement!.children,
  ]
  const last = sections.findIndex((section) =>
    section.querySelector('#set-path-free-roam'),
  )
  for (const section of sections.slice(last + 1)) section.remove()
  return root
}

/** General with its three buttons pressed, each on its way somewhere. */
async function generalOnItsWay(): Promise<HTMLElement> {
  const root = await general()
  const stay = (event: Event): void => event.preventDefault()
  window.addEventListener('click', stay)
  for (const button of root.querySelectorAll(
    '[data-tour="settings.getting-started"] :is(a, button)',
  )) {
    fireEvent.click(button)
  }
  window.removeEventListener('click', stay)
  return root
}

const withBuffer = async (size: PitchBufferSize): Promise<HTMLElement> => {
  setPitchAlgorithm('mpm')
  setPitchBufferSize(size)
  return open('singing')
}

/** Practice with every one of its values moved. */
function moved(): Promise<HTMLElement> {
  setDetectionThreshold(0.15)
  setSensitivity(8)
  setMinConfidence(0.65)
  setMinAmplitude(6)
  setAdsr({ attack: 250, decay: 40, sustain: 85, release: 1500 })
  setPlaybackSpeed(0.75)
  setReverbConfigSignal({ type: 'hall', wetness: 45 })
  return open('singing')
}

/** Presses "Command list", where nothing is there to open it. */
export async function askForTheCommands(): Promise<void> {
  const root = await open('singing')
  fireEvent.click(root.querySelector('[data-tour="voice.list"]')!)
}

export const PANEL_STATES = {
  General: general,
  'General, each button pressed': generalOnItsWay,
  Practice: () => open('singing'),
  'Practice, its mic check on the way': () => openLate('singing'),
  'Practice, scored without the slide in': () => {
    setScoreMode('settled')
    return open('singing')
  },
  'Practice, the whole note scored': () => {
    setScoreMode('full')
    return open('singing')
  },
  'Practice, a buffer of 512': () => withBuffer(512),
  'Practice, a buffer of 1024': () => withBuffer(1024),
  'Practice, a buffer of 2048': () => withBuffer(2048),
  'Practice, a buffer of 4096': () => withBuffer(4096),
  'Practice, its delay measured': () => {
    setMicLatencyMs(120)
    return open('singing')
  },
  'Practice, with break reminders': () => {
    setPracticeTimerEnabled(true)
    setPracticeIntervalMin(20)
    setBreakIntervalMin(5)
    return open('singing')
  },
  'Practice, every value moved': moved,
  Karaoke: () => open('karaoke'),
  Credits: () => open('credits'),
  'Credits, its prices on the way': () => openLate('credits'),
} satisfies Record<string, () => Promise<HTMLElement>>

export type PanelState = keyof typeof PANEL_STATES
