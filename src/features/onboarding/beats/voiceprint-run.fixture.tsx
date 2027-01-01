// ============================================================
// First Light's voiceprint run, screen by screen
// ============================================================
//
// Four steps: a slide up, a slide down, a note held and five notes matched,
// each explained, counted in and taken, with a word between them. The English
// pins and the pseudo-language walk read the same screens.
//
// The script and its timers are the real ones, on a clock that only moves
// when told to. The microphone hands back what a singer would have sung, and
// a take lasts as long as it asks for, so its screen shows.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { vi } from 'vitest'
import * as DemoAudio from '@/lib/demo-audio'
import { micManager } from '@/lib/mic-manager'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import * as ReferenceTone from '@/lib/reference-tone'
import type { VoiceSession } from '@/lib/voice-session'
import * as VoiceSessions from '@/lib/voice-session'
import { BeatVoiceprint } from './BeatVoiceprint'

const HOP = 0.016

/** An even slide from one pitch to another; the same pitch twice is held. */
const sung = (fromHz: number, toHz: number, seconds: number): PitchFrame[] => {
  const frames = Math.round(seconds / HOP)
  return Array.from({ length: frames }, (_, i) => ({
    t: i * HOP,
    f0: fromHz * (toHz / fromHz) ** (i / (frames - 1)),
    conf: 0.95,
    rms: 0.2,
  }))
}

/** What each take hears, in order; a take past them hears nothing. */
let takes: PitchFrame[][] = []
/** Notes can sound, so a button that plays one has one to play. */
let sounds = false

const session = (): VoiceSession =>
  ({
    open: () => Promise.resolve({ ok: true }),
    probe: () => Promise.resolve('ok'),
    arm: () => undefined,
    record: (seconds: number) =>
      new Promise((resolve) => {
        const heard = takes.shift() ?? []
        setTimeout(() => resolve(heard), seconds * 1000)
      }),
    latest: () => null,
    latestSmoothed: () => null,
    level: () => 0,
    context: () => (sounds ? { state: 'running' } : null),
    isOpen: () => true,
    devices: () => Promise.resolve([]),
    useDevice: () => Promise.resolve('ok'),
    close: () => undefined,
  }) as unknown as VoiceSession

/** A singer one can hear, two octaves of them. Call it before each. */
export function begin(): void {
  vi.useFakeTimers()
  takes = [
    sung(110, 440, 8),
    sung(440, 110, 8),
    sung(220, 220, 6),
    ...Array.from({ length: 5 }, () => sung(220, 220, 3)),
  ]
  sounds = false
  // The demos and the live trace are canvases, which the test's page cannot
  // draw, and they ask it whether motion is welcome.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.stubGlobal(
    'Path2D',
    class {
      moveTo = (): void => undefined
      lineTo = (): void => undefined
    },
  )
  vi.spyOn(VoiceSessions, 'createVoiceSession').mockImplementation(session)
  // The microphone's watchdog runs on the same clock, and would close one that
  // has had no live track for six seconds.
  vi.spyOn(micManager, 'getStream').mockReturnValue({
    getTracks: () => [{ readyState: 'live' }],
  } as unknown as MediaStream)
  vi.spyOn(ReferenceTone, 'startReferenceTone').mockImplementation(
    (_context, _midi, seconds = 1) => {
      let stop = (): void => undefined
      const done = new Promise<void>((resolve) => {
        stop = resolve
        setTimeout(resolve, seconds * 1000)
      })
      return { stop, done }
    },
  )
  vi.spyOn(DemoAudio, 'playSirenSweep').mockReturnValue({
    stop: () => undefined,
  })
  vi.spyOn(DemoAudio, 'playHoldTone').mockReturnValue({ stop: () => undefined })
  // The five notes are drawn by lot from the range. Here the first of them is
  // always F3.
  vi.spyOn(Math, 'random').mockReturnValue(0)
}

/** Puts back what a screen left behind it. Call it after each. */
export function clearAway(): void {
  cleanup()
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
}

const run = (): HTMLElement =>
  render(() => (
    <BeatVoiceprint onComplete={() => undefined} onDenied={() => undefined} />
  )).container

/** The run, sung through until its heading says `title`, and until `there`
 *  holds for that screen. */
async function until(
  title: string,
  there: (root: HTMLElement) => boolean = () => true,
): Promise<HTMLElement> {
  const root = run()
  for (let tick = 0; tick < 2_000; tick++) {
    const here = root.querySelector('h1')?.textContent
    if (here === title && there(root)) return root
    if (here !== title) screen.queryByText("I'm ready")?.click()
    await vi.advanceTimersByTimeAsync(50)
  }
  throw new Error(`the run never came to ${title}`)
}

const counting = (root: HTMLElement): boolean =>
  root.textContent?.includes('Get ready') === true
const recording = (root: HTMLElement): boolean => !counting(root)

/** Each screen of the run, by what the singer does there. */
export const SCREENS = {
  'the microphone wakes': () => until('Getting ready'),
  'the slide up, explained': () => until('Slide from low to high'),
  'the slide up, counted in': () => until('Glide up', counting),
  'the slide up, taken': () => until('Glide up', recording),
  'after the slide up': () => until('Got it.'),
  'the slide down, explained': () => until('Now the same, downwards'),
  'the slide down, counted in': () => until('Glide down', counting),
  'after the slide down': () => until('Both directions in.'),
  'the held note, explained': () => until('Hold one note steady'),
  'the held note, with a note sounding': () => {
    sounds = true
    return until(
      'Hold one note steady',
      (root) => root.textContent?.includes('Playing') === true,
    )
  },
  'the held note, counted in': () => until('Hold one note', counting),
  'after the held note': () => until('Nice and steady.'),
  'the five notes, explained': () => until('Match five notes'),
  'a note to match, sounding': () => {
    sounds = true
    return until('Listen')
  },
  'a note to match, counted in': () => until('Match F3', counting),
  'nothing heard in the slides': () => {
    takes = []
    return until("Merc couldn't hear your slides")
  },
  'the voice, read': () => until('Reading your voice…'),
  'the voice, read without the five notes': () => {
    takes = []
    return until('Reading your voice…')
  },
} satisfies Record<string, () => Promise<HTMLElement>>

export type Screen = keyof typeof SCREENS
