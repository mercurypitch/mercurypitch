// ============================================================
// The sung line, on screen: Merc's call, the singer's turn, the score
// ============================================================
//
// Driven through the stand-in capture and a hand-cranked screen frame
// (onboarding-capture.test-fixtures.ts), with a clock that stands still at
// zero and a voice for Merc that only says when his notes fall: the line
// moves on by the frames each case hands the mic. Where Merc sings with the
// mic shut there are no frames, and a case moves the clock itself.

import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MercView } from '@/components/room-kit/MercView'
import { CaptureError } from '@/components/room-kit/useExerciseCapture'
import type { CallVoice } from '@/features/echo/merc-call'
import { callTimes } from '@/features/echo/merc-call'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as MicSentinel from '@/lib/mic-sentinel'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { RESPONSE_GATE_SECONDS } from '@/lib/sequence/sequence-engine'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { COUNT_IN_SEC, COUNT_LEAD_SEC } from './line-count'
import { EARLY_SEC } from './line-trace'
import { lineSaysText, LineView } from './LineView'
import { heardWords } from './merc-spoken.test-fixtures'
import { TAP_SETTLE_MS } from './moment'
import type { Stand } from './onboarding-capture.test-fixtures'
import { flushFrame, settle, stand, stubFrames, tapMicAgain, tapMicFor, } from './onboarding-capture.test-fixtures'
import { ONBOARDING_COPY } from './onboarding-copy'
import type { TimedNote } from './sung-line'
import { LINE, lineNotes, THREE } from './sung-line'
import type { LineController, LineOptions } from './useLine'
import { ARRIVE_MS, LATE_FRAMES_SEC, TURN_TAIL_SEC, useLine, VOICE_WAIT_MS, } from './useLine'

vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: () => ({
    ok: false,
    setState: () => undefined,
    setVoice: () => undefined,
    setPaused: () => undefined,
    setStill: () => undefined,
    destroy: () => undefined,
  }),
}))

// The app's mic watchdog compares the icon with a real stream, and a
// stand-in has none.
vi.mock('@/lib/mic-sentinel', async (importOriginal) => ({
  ...(await importOriginal<typeof MicSentinel>()),
  registerMicIndicator: () => () => undefined,
}))

/** The count-in's tones, minus the sound: each one's note and time. */
const count = vi.hoisted(() => ({
  tones: [] as { midi: number; at: number }[],
  stopped: 0,
}))

vi.mock('@/components/room-kit/room-tones', () => ({
  createRoomTones: () => ({
    play: (_ctx: unknown, midi: number, _seconds: number, at: number) => {
      count.tones.push({ midi, at })
    },
    stop: () => {
      count.stopped += 1
    },
  }),
}))

const GRANT = 'pitchperfect_sing_mic_granted'
/** Merc's call starts this far in: Echo's lead. */
const LEAD = 0.35

/** A clock that stands at zero, with no output latency. */
const CLOCK = {
  currentTime: 0,
  outputLatency: 0,
  baseLatency: 0,
} as unknown as AudioContext

/** Merc's voice, minus the sound: what was sung, and when it falls. */
const sung: number[][] = []
/** When each of them starts, audio clock s. */
const starts: number[] = []
let stopped = 0
const VOICE: CallVoice = {
  sing: (_ctx, notes, startAt) => {
    sung.push(notes.map((note) => note.midi))
    starts.push(startAt)
    return {
      ...callTimes(notes, startAt),
      stop: () => {
        stopped += 1
      },
    }
  },
}

let view: RenderedShell | null = null
let controller: LineController | null = null

function show(
  s: Stand,
  tonic: () => number = () => 60,
  preload: () => Promise<unknown> = async () => Promise.resolve(null),
  words: LineOptions['words'] = undefined,
): void {
  s.capture.audio = async () => Promise.resolve(s.clock ?? CLOCK)
  const Harness = (): JSX.Element => {
    const line = useLine({
      capture: s.capture,
      tonic,
      still: () => false,
      voice: VOICE,
      preload,
      words,
    })
    controller = line
    return (
      <LineView
        controller={line}
        line={lineSaysText(line)}
        onContinue={() => undefined}
        continuing={false}
        merc={
          <MercView
            state={line.mercState}
            voice={line.mercVoice}
            testId="onboarding-merc"
          />
        }
      />
    )
  }
  view = renderShell(() => <Harness />)
}

const q = (id: string): HTMLElement | null =>
  view?.container.querySelector(`[data-testid="${id}"]`) ?? null
const line = (): string | null => q('onboarding-line')?.textContent ?? null
/** What the layer reads out to a screen reader. */
const said = (): string | null =>
  controller === null ? null : lineSaysText(controller)
const micState = (): string | null =>
  q('onboarding-mic')?.getAttribute('data-state') ?? null
/** The words under the mic: drawn, and hidden from a screen reader. */
const caption = (): string | null =>
  q('onboarding-mic-caption')?.textContent ?? null
const bars = (attribute: string): (string | null)[] =>
  [...(view?.container.querySelectorAll('[data-note]') ?? [])].map((bar) =>
    bar.getAttribute(attribute),
  )

/** When the call ends and the turn's notes fall, from C4. */
const CALL_END = LEAD + LINE.seconds
/** From the start of a turn to its first note: the count, and its lead. */
const COUNTED = COUNT_LEAD_SEC + COUNT_IN_SEC
const TURN = lineNotes(60, CALL_END + RESPONSE_GATE_SECONDS + COUNTED)
const TURN_END = TURN[TURN.length - 1].to + TURN_TAIL_SEC

const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

/**
 * The mic's frames to `until`, 100 a second: the turn's notes sung, cents
 * off by index (null leaves one unsung); quiet around them.
 */
function take(
  until: number,
  notes: readonly TimedNote[] = TURN,
  off: Readonly<Record<number, number | null>> = {},
): PitchFrame[] {
  const frames: PitchFrame[] = []
  for (let i = 0; i / 100 <= until; i++) {
    const t = i / 100
    const on = notes.find((note) => t >= note.from && t < note.to)
    const cents = on === undefined ? null : on.index in off ? off[on.index] : 0
    frames.push(
      on === undefined || cents === null
        ? { t, f0: 0, conf: 0, rms: 0.002 }
        : { t, f0: hz(on.midi + cents / 100), conf: 0.95, rms: 0.1 },
    )
  }
  return frames
}

/** The mic's answer, then the clock's: twice the hops of the mic alone. */
async function opened(): Promise<void> {
  await settle()
  await settle()
}

/** The mic tapped, open, and Merc's call scheduled. */
async function tap(): Promise<void> {
  q('onboarding-mic')?.click()
  await opened()
}

/** The words in the slot under that. */
const slot = (): string | null =>
  q('onboarding-mic-caption')?.parentElement?.nextElementSibling?.textContent ??
  null
const counted = (): string | null => q('onboarding-count')?.textContent ?? null

/** An audio clock running at zero, moved on by hand (`clockTo`). */
function runningClock(s: Stand): { currentTime: number } {
  const clock = { currentTime: 0, outputLatency: 0, baseLatency: 0 }
  s.clock = clock as unknown as AudioContext
  return clock
}

/** The singer comes to the line: Merc is asked, and his first note is due. */
async function arrive(): Promise<void> {
  controller?.arrive()
  await vi.advanceTimersByTimeAsync(ARRIVE_MS)
  await settle()
}

/** Merc has sung it with the mic shut, from the clock's zero to his end. */
async function hearIt(
  clock: { currentTime: number },
  seconds = LINE.seconds,
): Promise<void> {
  await arrive()
  clock.currentTime += LEAD + seconds
  flushFrame()
}

/** The frames to `until` handed to the mic, and a screen frame drawn. */
function to(s: Stand, until: number, frames = take(until)): void {
  s.frames = frames.filter((frame) => frame.t <= until)
  flushFrame()
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
  })
  stubFrames()
  localStorage.clear()
  sung.length = 0
  starts.length = 0
  stopped = 0
  count.tones.length = 0
  count.stopped = 0
})

afterEach(() => {
  view?.unmount()
  view = null
  controller = null
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
})

describe('the sung line', () => {
  it('asks, shows the words, and waits for a tap with nothing captured', () => {
    const s = stand()
    show(s)

    expect(line()).toBe(ONBOARDING_COPY.lineAsk)
    expect(q('onboarding-sung-words')?.textContent?.trim()).toBe(
      'Open the window, let the morning in',
    )
    expect(micState()).toBe('ready')
    expect(q('onboarding-mic')?.getAttribute('aria-label')).toBe(
      ONBOARDING_COPY.singLine,
    )
    expect(bars('data-pass').every((pass) => pass === null)).toBe(true)
    expect(s.calls.acquire).toBe(0)
  })

  it('opens the mic in the tap, and Merc sings the line first', async () => {
    const s = stand()
    show(s)

    q('onboarding-mic')?.click()
    expect(s.calls.acquire).toBe(1)
    await opened()

    expect(controller?.state().phase).toBe('call')
    expect(sung).toEqual([[60, 62, 64, 67, 65, 64, 62, 64, 62, 60]])
    expect(micState()).toBe('wait')
    // Whose turn it is, in a word, under the mic, and what comes next.
    expect(caption()).toBe(ONBOARDING_COPY.mercsTurn)
    expect(slot()).toBe(ONBOARDING_COPY.turnNext)
    expect(q('onboarding-mic')?.getAttribute('aria-label')).toBe(
      ONBOARDING_COPY.mercsTurn,
    )
    expect(localStorage.getItem(GRANT)).toBe('true')
    // Two seconds in: his first four notes lit, in his colour.
    to(s, LEAD + 1.6)
    expect(bars('data-pass')).toEqual([
      'call',
      'call',
      'call',
      'call',
      null,
      null,
      null,
      null,
      null,
      null,
    ])
    expect(line()).toBe(ONBOARDING_COPY.lineAsk)
  })

  it('hands the turn over once his call has ended, without saying sing during the count', async () => {
    const s = stand()
    show(s)
    await tap()

    to(s, CALL_END + RESPONSE_GATE_SECONDS - 0.05)
    expect(controller?.state().phase).toBe('call')
    to(s, CALL_END + RESPONSE_GATE_SECONDS)

    expect(controller?.state().phase).toBe('turn')
    // Merc is quiet through the turn; the words under the mic say it, once.
    expect(line()).toBeNull()
    expect(said()).toBe(ONBOARDING_COPY.getReady)
    // The count is not the singer's yet: nothing says it is listening.
    expect(micState()).toBe('wait')
    expect(caption()).toBe(ONBOARDING_COPY.getReady)
    expect(bars('data-pass').every((pass) => pass === null)).toBe(true)
  })

  it('counts four beats in, seen and heard, then listens on the same lane', async () => {
    const s = stand()
    show(s)
    await tap()
    const turnAt = CALL_END + RESPONSE_GATE_SECONDS
    const laneBefore = q('onboarding-sung-lane')

    to(s, turnAt)
    // Not yet: the first beat sounds a moment on.
    expect(counted()).toBeNull()
    expect(count.tones.map((tone) => tone.midi)).toEqual([60, 60, 60, 60])
    const beats = [0.1, 1.1, 2.1, 3.1].map((into) => {
      to(s, turnAt + COUNT_LEAD_SEC + into)
      expect(line()).toBeNull()
      return counted()
    })
    expect(beats).toEqual(['4', '3', '2', '1'])

    to(s, TURN[0].from + 0.02)
    expect(counted()).toBeNull()
    expect(q('onboarding-sung-lane')).toBe(laneBefore)
    // Nothing new is read out as the tune begins: it would be sung over.
    expect(line()).toBeNull()
    expect(said()).toBe(ONBOARDING_COPY.getReady)
    expect(micState()).toBe('sing')
    expect(caption()).toBe(ONBOARDING_COPY.micListening)
    expect(slot()).toBe(ONBOARDING_COPY.stopsItself)
  })

  it.each([
    ['en', 'Get ready'],
    ['de', 'Mach dich bereit'],
    ['es', 'Prepárate'],
    ['fr', 'Prépare-toi'],
  ] as const)(
    'says one thing while counting in %s, and never sing',
    async (locale, readyWord) => {
      await loadLocale(locale)
      setAppLocale(locale)
      const s = stand()
      const clock = runningClock(s)
      show(s)
      await hearIt(clock)
      await tap()

      to(s, COUNT_LEAD_SEC + 0.1)
      expect(counted()).toBe('4')
      expect(line()).toBeNull()
      expect(said()).toBe(readyWord)
      expect(caption()).toBe(readyWord)
      expect(view?.container.textContent).not.toMatch(/\bsing\b|canta|chante/iu)

      to(s, COUNTED + 0.02)
      expect(counted()).toBeNull()
      expect(micState()).toBe('sing')
    },
  )

  it('never starts counting while a slow microphone opens, then counts 4, 3, 2, 1', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await hearIt(clock)

    let openMic = (): void => undefined
    s.answer = async () =>
      new Promise<void>((resolve) => {
        openMic = resolve
      })

    q('onboarding-mic')?.click()
    await settle()
    expect(controller?.state().phase).toBe('starting')
    expect(counted()).toBeNull()
    expect(count.tones).toHaveLength(0)

    // Five seconds pass while permission is pending.
    clock.currentTime += 5
    flushFrame()
    expect(counted()).toBeNull()
    expect(count.tones).toHaveLength(0)

    // Mic opens: count starts from now with all four full-second beats.
    openMic()
    await opened()
    expect(controller?.state().phase).toBe('turn')
    expect(count.tones).toHaveLength(4)
    expect(count.tones[0].at).toBeCloseTo(clock.currentTime + COUNT_LEAD_SEC)
    const beats = [0.1, 1.1, 2.1, 3.1].map((into) => {
      to(s, COUNT_LEAD_SEC + into)
      return counted()
    })
    expect(beats).toEqual(['4', '3', '2', '1'])
  })

  it('scores a line sung on pitch: all ten, the mic shut', async () => {
    const s = stand()
    show(s)
    await tap()

    to(s, CALL_END + RESPONSE_GATE_SECONDS)
    to(s, TURN[4].to)
    expect(bars('data-pass').slice(0, 5)).toEqual([
      'turn',
      'turn',
      'turn',
      'turn',
      'turn',
    ])
    expect(view?.container.querySelectorAll('polyline').length).toBe(1)
    to(s, TURN_END)

    expect(controller?.state().phase).toBe('done')
    expect(q('onboarding-sung-score')?.textContent).toBe(
      '10 of 10 notes on pitch',
    )
    expect(line()).toBe('All ten. Clean.')
    expect(bars('data-hit').every((hit) => hit === 'on')).toBe(true)
    expect(s.calls.release).toBeGreaterThan(0)
    expect(q('onboarding-mic')).toBeNull()
    expect(q('onboarding-continue')?.textContent).toBe(ONBOARDING_COPY.continue)
    expect(q('onboarding-sung-again')?.textContent).toBe(ONBOARDING_COPY.again)
    // Continue leads: the big button, first.
    const ways = q('onboarding-continue')?.parentElement
    expect(ways?.getAttribute('data-lead')).toBe('continue')
    expect(ways?.firstElementChild).toBe(q('onboarding-continue'))
    // A line this good is not sent back to three notes.
    expect(q('onboarding-try-three')).toBeNull()
    expect(q('onboarding-other-tune')).toBeNull()
  })

  it('leads with three notes under four in ten, and ends on a statement', async () => {
    const s = stand()
    show(s)
    await tap()

    // A voice on every note, each three semitones off: none hit.
    to(s, CALL_END + RESPONSE_GATE_SECONDS)
    const off = Object.fromEntries(TURN.map((note) => [note.index, 300]))
    to(s, TURN_END, take(TURN_END, TURN, off))

    expect(controller?.state().phase).toBe('done')
    expect(controller?.state().score?.hit ?? 0).toBeLessThan(4)
    expect(line()).toBe(
      'Your voice is still warming up. Try three notes first.',
    )
    const ways = q('onboarding-try-three')?.parentElement
    expect(ways?.getAttribute('data-lead')).toBe('three')
    expect(ways?.firstElementChild).toBe(q('onboarding-try-three'))
    // Once more and Continue are there too, small.
    expect(q('onboarding-sung-again')?.textContent).toBe(ONBOARDING_COPY.again)
    expect(q('onboarding-continue')?.textContent).toBe(ONBOARDING_COPY.continue)
  })

  it('draws the voice on the lane only: none of the count, its tail kept inside', async () => {
    const s = stand()
    show(s)
    await tap()

    // A voice through the whole count-in and on past the line's last note.
    const turnAt = CALL_END + RESPONSE_GATE_SECONDS
    const last = TURN[TURN.length - 1]
    const frames = take(TURN_END).map((frame) =>
      frame.t >= turnAt && (frame.t < TURN[0].from || frame.t >= last.to)
        ? {
            t: frame.t,
            f0: hz(frame.t < TURN[0].from ? TURN[0].midi : last.midi),
            conf: 0.95,
            rms: 0.1,
          }
        : frame,
    )
    to(s, turnAt, frames)
    to(s, TURN[0].from, frames)
    to(s, TURN_END, frames)
    expect(controller?.state().phase).toBe('done')

    const svg = view?.container.querySelector(
      '[data-testid="onboarding-sung-lane"] svg',
    )
    const [minX, minY, width, height] = (svg?.getAttribute('viewBox') ?? '')
      .split(' ')
      .map(Number)
    const points = [...(view?.container.querySelectorAll('polyline') ?? [])]
      .flatMap((stroke) => (stroke.getAttribute('points') ?? '').split(' '))
      .map((point) => point.split(',').map(Number))
    const xs = points.map(([x]) => x)
    expect(points.length).toBeGreaterThan(0)
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(minX)
    expect(Math.max(...xs)).toBeLessThanOrEqual(minX + width)
    expect(points.every(([, y]) => y >= minY && y <= minY + height)).toBe(true)
    // A moment before the first note, for a singer who comes in early, and
    // nothing before that, where the mic hears the count; the tail its end.
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(-EARLY_SEC)
    expect(Math.min(...xs)).toBeLessThan(0)
    expect(Math.max(...xs)).toBeGreaterThan(LINE.seconds)
  })

  it('says how the notes missed went, from what was sung', async () => {
    const s = stand()
    show(s)
    await tap()
    const frames = take(TURN_END, TURN, { 8: -80, 9: -80 })

    to(s, CALL_END + RESPONSE_GATE_SECONDS, frames)
    to(s, TURN_END, frames)

    expect(q('onboarding-sung-score')?.textContent).toBe(
      '8 of 10 notes on pitch',
    )
    expect(line()).toBe('Nearly all. The rest sat a hair flat.')
    expect(bars('data-hit').slice(7)).toEqual(['on', 'off', 'off'])
  })

  it('asks again when the turn heard no voice, the mic shut', async () => {
    const s = stand()
    show(s)
    await tap()
    const silent = take(
      TURN_END,
      TURN,
      Object.fromEntries(TURN.map((note) => [note.index, null])),
    )

    to(s, CALL_END + RESPONSE_GATE_SECONDS, silent)
    to(s, TURN_END, silent)

    expect(controller?.state().phase).toBe('missed')
    expect(line()).toBe(ONBOARDING_COPY.lineUnheard)
    expect(micState()).toBe('ready')
    // No score shown: it comes with the ways on, once scored.
    expect(q('onboarding-sung-score')).toBeNull()
    expect(s.calls.release).toBeGreaterThan(0)
  })

  it('ends a turn whose frames stopped coming on the wall clock, the mic shut', async () => {
    const s = stand()
    show(s)
    let wall = performance.now()
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => wall)
    await tap()
    to(s, CALL_END + RESPONSE_GATE_SECONDS)
    expect(controller?.state().phase).toBe('turn')

    // The mic goes quiet under the page: no frame after the gate. Within
    // the grace the frames' clock still rules, past it the wall clock.
    wall += TURN_END * 1000
    flushFrame()
    const withinGrace = controller?.state().phase
    wall += (LATE_FRAMES_SEC + 0.1) * 1000
    flushFrame()
    clock.mockRestore()

    expect(withinGrace).toBe('turn')
    expect(controller?.state().phase).toBe('missed')
    expect(micState()).toBe('ready')
    expect(s.calls.release).toBeGreaterThan(0)
  })

  it('sings it again on Once more, from his call, the mic opened in that tap', async () => {
    const s = stand()
    show(s)
    await tap()
    to(s, CALL_END + RESPONSE_GATE_SECONDS)
    to(s, TURN_END)

    q('onboarding-sung-again')?.click()
    expect(s.calls.acquire).toBe(2)
    await opened()

    expect(controller?.state().phase).toBe('call')
    expect(sung).toHaveLength(2)
    // No score shown: it comes with the ways on, once scored.
    expect(q('onboarding-sung-score')).toBeNull()
    expect(bars('data-hit').every((hit) => hit === null)).toBe(true)
  })

  it('takes My turn while he sings as the singer going ahead', async () => {
    const s = stand()
    show(s)
    await tap()
    to(s, 2)

    // The mic is his: a tap on it changes nothing.
    tapMicAgain()
    expect(stopped).toBe(0)
    q('onboarding-my-turn')?.click()
    expect(stopped).toBe(1)
    expect(controller?.state().phase).toBe('call')
    // The last of him has to leave the speaker before the count.
    to(s, 2.1)
    expect(controller?.state().phase).toBe('call')
    to(s, 2 + RESPONSE_GATE_SECONDS + 0.01)

    expect(controller?.state().phase).toBe('turn')
    expect(count.tones).toHaveLength(4)
    expect(s.calls.acquire).toBe(1)
  })

  it("stops on a tap in the singer's turn: back to ready, the mic shut", async () => {
    const s = stand()
    show(s)
    await tap()
    to(s, CALL_END + RESPONSE_GATE_SECONDS)
    to(s, CALL_END + RESPONSE_GATE_SECONDS + 1)
    const stops = count.stopped

    // A tap meant for Merc's turn, as it ends, does not stop theirs.
    q('onboarding-mic')?.click()
    expect(controller?.state().phase).toBe('turn')
    tapMicAgain()

    expect(controller?.state().phase).toBe('ready')
    expect(s.calls.release).toBeGreaterThan(0)
    // The count put down ahead goes with it.
    expect(count.stopped).toBeGreaterThan(stops)
    expect(line()).toBe(ONBOARDING_COPY.lineGo)
  })

  it('drops a mic still opening when the onboarding leaves: no call plays', async () => {
    const s = stand()
    let open = (): void => undefined
    s.answer = async () =>
      new Promise<void>((resolve) => {
        open = resolve
      })
    show(s)
    q('onboarding-mic')?.click()
    await settle()
    expect(controller?.state().phase).toBe('starting')

    controller?.leave()
    open()
    await opened()

    expect(controller?.state().phase).toBe('ready')
    expect(sung).toHaveLength(0)
    expect(s.calls.startWindow).toBe(0)
  })

  it('goes back to ready when the page hides in the turn', async () => {
    const s = stand()
    show(s)
    await tap()
    to(s, CALL_END + RESPONSE_GATE_SECONDS)

    const visibility = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    visibility.mockRestore()

    expect(controller?.state().phase).toBe('ready')
    expect(s.calls.release).toBeGreaterThan(0)
  })

  it('says why a refused mic did not open, takes the grant back, and tries again', async () => {
    const s = stand()
    localStorage.setItem(GRANT, 'true')
    s.answer = async () => Promise.reject(new CaptureError('denied'))
    show(s)

    await tap()

    expect(controller?.state()).toMatchObject({
      phase: 'blocked',
      block: 'denied',
    })
    expect(localStorage.getItem(GRANT)).toBe('false')
    // Merc says why himself, over the mic's ways back.
    expect(line()).toBe(ONBOARDING_COPY.micOff)
    s.answer = async () => Promise.resolve()
    q('onboarding-retry')?.click()
    expect(s.calls.acquire).toBe(2)
  })

  it('gives the mic back when it opened and there is no clock to sing on', async () => {
    const s = stand()
    show(s)
    s.capture.audio = async () => Promise.resolve(null)

    await tap()

    expect(controller?.state()).toMatchObject({
      phase: 'blocked',
      block: 'unavailable',
    })
    expect(s.capture.held()).toBe(false)
  })

  it('sings from the tonic it is given, read as each start begins', async () => {
    const s = stand()
    let tonic = 60
    show(s, () => tonic)
    tonic = 52
    await tap()

    expect(controller?.tonic()).toBe(52)
    expect(sung[0][0]).toBe(52)
    const notes = lineNotes(52, CALL_END + RESPONSE_GATE_SECONDS + COUNTED)
    const frames = take(TURN_END, notes)
    to(s, CALL_END + RESPONSE_GATE_SECONDS, frames)
    to(s, TURN_END, frames)
    expect(controller?.state().score?.hit).toBe(10)
  })
})

describe('hearing it first, with the mic shut', () => {
  it('sings it as the singer comes to it, and opens no mic', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    controller?.arrive()
    expect(controller?.state().phase).toBe('listen')
    // The screen settles first.
    await vi.advanceTimersByTimeAsync(ARRIVE_MS - 50)
    expect(sung).toHaveLength(0)
    await vi.advanceTimersByTimeAsync(50)
    await settle()

    expect(sung).toEqual([[60, 62, 64, 67, 65, 64, 62, 64, 62, 60]])
    expect(s.calls.acquire).toBe(0)
    expect(line()).toBe(ONBOARDING_COPY.lineAsk)
    expect(micState()).toBe('wait')
    expect(caption()).toBe(ONBOARDING_COPY.mercsTurn)
    expect(slot()).toBe(ONBOARDING_COPY.humAlong)
    // The words and the bars light with him, by the clock.
    clock.currentTime = LEAD + 1.6
    flushFrame()
    expect(bars('data-pass').filter((pass) => pass === 'call')).toHaveLength(4)
  })

  it('then hands over: sing it back, hear it again, or three notes', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await hearIt(clock)

    expect(controller?.state()).toMatchObject({ phase: 'ready', heard: true })
    expect(line()).toBe(
      'New to singing? Hear it a few times, or start with three notes.',
    )
    expect(micState()).toBe('ready')
    expect(caption()).toBe('Sing it back')
    expect(q('onboarding-hear-again')?.textContent).toBe('Hear it again')
    expect(q('onboarding-other-tune')?.textContent).toBe('Three notes')
    // His last note is left to ring out, and nothing of him comes after it.
    expect(stopped).toBe(0)
  })

  it("then the mic is the singer's: the count at once, and no second call", async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await hearIt(clock)
    await tap()

    expect(controller?.state().phase).toBe('turn')
    expect(sung).toHaveLength(1)
    // The count is on the clock as it stands, from the lead on.
    expect(count.tones[0].at).toBeCloseTo(clock.currentTime + COUNT_LEAD_SEC)
    const notes = lineNotes(60, COUNTED)
    const end = notes[notes.length - 1].to + TURN_TAIL_SEC + 0.02
    to(s, end, take(end, notes))
    expect(line()).toBe('All ten. Clean.')
  })

  it('sings it again as often as it is asked to', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await hearIt(clock)

    for (const times of [2, 3]) {
      q('onboarding-hear-again')?.click()
      expect(controller?.state().phase).toBe('listen')
      expect(line()).toBe(ONBOARDING_COPY.lineAskAgain)
      expect(sung).toHaveLength(times)
      clock.currentTime += LEAD + LINE.seconds
      flushFrame()
      expect(controller?.state().phase).toBe('ready')
    }
    expect(s.calls.acquire).toBe(0)
  })

  it('gives way to My turn while he sings, not to the mic, and counts the singer in', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await arrive()
    clock.currentTime = LEAD + 2
    flushFrame()

    tapMicFor(1000)
    expect(stopped).toBe(0)
    expect(controller?.state().phase).toBe('listen')
    q('onboarding-my-turn')?.click()
    await opened()

    expect(stopped).toBe(1)
    expect(sung).toHaveLength(1)
    expect(controller?.state().phase).toBe('turn')
  })

  it('keeps a tap while he sings for when he is done, and counts the singer in', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await arrive()
    clock.currentTime = LEAD + 2
    flushFrame()

    tapMicFor(1000)
    expect(controller?.state().phase).toBe('listen')
    clock.currentTime = LEAD + LINE.seconds
    flushFrame()
    await opened()

    expect(stopped).toBe(0)
    expect(sung).toHaveLength(1)
    expect(s.calls.acquire).toBe(1)
    expect(controller?.state().phase).toBe('turn')
  })

  it('keeps the mic his in every hearing, not the first alone', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await hearIt(clock)
    vi.advanceTimersByTime(TAP_SETTLE_MS)
    q('onboarding-hear-again')?.click()
    clock.currentTime += LEAD + 2
    flushFrame()

    tapMicFor(1000)

    expect(controller?.state().phase).toBe('listen')
    expect(stopped).toBe(0)
    expect(s.calls.acquire).toBe(0)
    expect(micState()).toBe('wait')
    expect(slot()).toBe(ONBOARDING_COPY.humAlong)
    q('onboarding-my-turn')?.click()
    await opened()
    expect(controller?.state().phase).toBe('turn')
  })

  it('hears him out on a tap while he says a line at rest, then counts in; My turn is there', async () => {
    const s = stand()
    const clock = runningClock(s)
    const words = heardWords()
    show(
      s,
      () => 60,
      async () => Promise.resolve(null),
      words.words,
    )
    await hearIt(clock)
    words.speaking = 3
    const hushed = words.hushed

    await tap()

    expect(words.finished).toBe(1)
    expect(words.hushed).toBe(hushed)
    expect(s.calls.startWindow).toBe(0)
    expect(caption()).toBe(ONBOARDING_COPY.mercsTurn)
    expect(q('onboarding-my-turn')).not.toBeNull()
    tapMicFor(1000)
    expect(s.calls.startWindow).toBe(0)
    words.speaking = 0
    vi.advanceTimersByTime((3 + RESPONSE_GATE_SECONDS) * 1000 - 1000)

    expect(s.calls.startWindow).toBe(1)
    expect(count.tones).toHaveLength(4)
    expect(caption()).toBe(ONBOARDING_COPY.getReady)
    expect(q('onboarding-my-turn')).toBeNull()
  })

  it('counts in at once for My turn while he says a line at rest', async () => {
    const s = stand()
    const clock = runningClock(s)
    const words = heardWords()
    show(
      s,
      () => 60,
      async () => Promise.resolve(null),
      words.words,
    )
    await hearIt(clock)
    words.speaking = 3
    await tap()
    const hushed = words.hushed

    words.speaking = 0
    q('onboarding-my-turn')?.click()

    expect(words.hushed).toBe(hushed + 1)
    expect(s.calls.startWindow).toBe(1)
    vi.advanceTimersByTime(4000)
    expect(s.calls.startWindow).toBe(1)
    expect(controller?.state().phase).toBe('turn')
  })

  it('sings it first, once, whatever is tapped before his first note', async () => {
    const s = stand()
    runningClock(s)
    show(s)
    controller?.arrive()
    await tap()
    await vi.advanceTimersByTimeAsync(VOICE_WAIT_MS)
    await settle()

    expect(controller?.state().phase).toBe('listen')
    expect(s.calls.acquire).toBe(0)
    expect(sung).toHaveLength(1)
  })

  it('waits for a tap where no clock runs, and has him sing it then', async () => {
    const s = stand()
    show(s)
    await arrive()

    expect(controller?.state().phase).toBe('ready')
    expect(sung).toHaveLength(0)
    expect(slot()).toBe(ONBOARDING_COPY.lineHow)
    await tap()
    expect(controller?.state().phase).toBe('call')
    expect(sung).toHaveLength(1)
  })

  it('waits for his voice to load, but not for ever', async () => {
    const s = stand()
    runningClock(s)
    show(
      s,
      () => 60,
      async () => new Promise(() => undefined),
    )
    await arrive()
    expect(sung).toHaveLength(0)

    await vi.advanceTimersByTimeAsync(VOICE_WAIT_MS - ARRIVE_MS)
    await settle()
    expect(sung).toHaveLength(1)
  })

  it('has him say what to do as the singer comes to it, and sing once he has said it', async () => {
    const s = stand()
    const clock = runningClock(s)
    const words = heardWords()
    words.takes = 2.75
    show(
      s,
      () => 60,
      async () => Promise.resolve(null),
      words.words,
    )
    controller?.arrive()

    // At once: the screen settles while he talks.
    expect(words.before).toEqual(['line-ask'])
    expect(line()).toBe(ONBOARDING_COPY.lineAsk)
    await vi.advanceTimersByTimeAsync(ARRIVE_MS)
    await settle()
    expect(sung).toHaveLength(1)
    expect(starts[0]).toBeCloseTo(2.75)
    // Nothing lights while he talks: the line starts with his first note.
    clock.currentTime = 2.7
    flushFrame()
    expect(bars('data-pass').every((pass) => pass === null)).toBe(true)
    clock.currentTime = 2.75 + LINE.seconds
    flushFrame()

    expect(controller?.state()).toMatchObject({ phase: 'ready', heard: true })
  })

  it('sings no later for words he has said by the time his voice has loaded', async () => {
    const s = stand()
    const clock = runningClock(s)
    const words = heardWords()
    words.takes = 1
    let loaded: (value: unknown) => void = () => undefined
    show(
      s,
      () => 60,
      async () =>
        new Promise((resolve) => {
          loaded = resolve
        }),
      words.words,
    )
    await arrive()
    clock.currentTime = 1.4
    loaded(null)
    await opened()

    expect(starts[0]).toBeCloseTo(1.4 + LEAD)
  })

  it('takes My turn over his words as having read them: the count, and he sings nothing', async () => {
    const s = stand()
    const clock = runningClock(s)
    const words = heardWords()
    words.takes = 2.75
    show(
      s,
      () => 60,
      async () => Promise.resolve(null),
      words.words,
    )
    controller?.arrive()
    clock.currentTime = 0.5
    const hushed = words.hushed
    await tap()
    expect(words.hushed).toBe(hushed)
    expect(controller?.state().phase).toBe('listen')

    q('onboarding-my-turn')?.click()
    await opened()
    expect(words.hushed).toBeGreaterThan(hushed)
    expect(controller?.state().phase).toBe('turn')
    await vi.advanceTimersByTimeAsync(VOICE_WAIT_MS)
    expect(sung).toHaveLength(0)
  })

  it('has him say it before a first hearing asked for, with the mic open', async () => {
    const s = stand()
    const words = heardWords()
    words.takes = 2.75
    show(
      s,
      () => 60,
      async () => Promise.resolve(null),
      words.words,
    )
    await tap()

    expect(words.before).toEqual(['line-ask'])
    expect(controller?.state().phase).toBe('call')
    expect(starts[0]).toBeCloseTo(2.75)
    // The turn waits for the end of his singing, wherever that falls.
    to(s, 2.75 + LINE.seconds - 0.01)
    expect(controller?.state().phase).toBe('call')
    to(s, 2.75 + LINE.seconds + RESPONSE_GATE_SECONDS + 0.01)
    expect(controller?.state().phase).toBe('turn')
  })

  it('says nothing over a hearing asked for again, nor the three notes picked', async () => {
    const s = stand()
    const clock = runningClock(s)
    const words = heardWords()
    show(
      s,
      () => 60,
      async () => Promise.resolve(null),
      words.words,
    )
    await hearIt(clock)
    words.before.length = 0

    q('onboarding-hear-again')?.click()
    expect(starts[1]).toBeCloseTo(clock.currentTime + LEAD)
    clock.currentTime += LEAD + LINE.seconds
    flushFrame()
    q('onboarding-other-tune')?.click()

    expect(starts[2]).toBeCloseTo(clock.currentTime + LEAD)
    expect(words.before).toEqual([])
  })

  it('stops him when the onboarding goes on, or has not begun yet', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await arrive()
    clock.currentTime = LEAD + 1
    flushFrame()
    controller?.leave()
    expect(stopped).toBe(1)
    expect(controller?.state().phase).toBe('ready')

    controller?.arrive()
    controller?.leave()
    await vi.advanceTimersByTimeAsync(VOICE_WAIT_MS)
    await settle()
    expect(sung).toHaveLength(1)
  })
})

describe('three notes', () => {
  /** The line heard, then the three notes picked and heard. */
  async function pickThree(s: Stand): Promise<{ currentTime: number }> {
    const clock = runningClock(s)
    show(s)
    await hearIt(clock)
    q('onboarding-other-tune')?.click()
    clock.currentTime += LEAD + THREE.seconds
    flushFrame()
    return clock
  }

  /** Sung back, cents off by note, to the result. */
  async function singThree(
    s: Stand,
    off: Readonly<Record<number, number | null>> = {},
  ): Promise<void> {
    await tap()
    const notes = lineNotes(60, COUNTED, THREE)
    const end = notes[2].to + TURN_TAIL_SEC + 0.02
    to(s, end, take(end, notes, off))
  }

  it('are sung to the singer as soon as they are picked', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await hearIt(clock)
    q('onboarding-other-tune')?.click()

    expect(controller?.state()).toMatchObject({ phase: 'listen', heard: false })
    expect(sung.at(-1)).toEqual([64, 62, 60])
    expect(q('onboarding-sung-words')?.textContent?.trim()).toBe('Come on in')
    expect(bars('data-note')).toHaveLength(3)
    expect(line()).toBe(ONBOARDING_COPY.lineAsk)

    clock.currentTime += LEAD + THREE.seconds
    flushFrame()
    expect(line()).toBe(
      'Three notes, each a step lower. Hear them as often as you like.',
    )
    // And the way back to the whole line.
    expect(q('onboarding-other-tune')?.textContent).toBe('The whole line')
  })

  it('are counted in on their own first note, and scored out of three', async () => {
    const s = stand()
    await pickThree(s)
    await singThree(s)

    expect(count.tones.map((tone) => tone.midi)).toEqual([64, 64, 64, 64])
    expect(q('onboarding-sung-score')?.textContent).toBe(
      '3 of 3 notes on pitch',
    )
    expect(line()).toBe('All three. Clean.')
    const ways = q('onboarding-continue')?.parentElement
    expect(ways?.getAttribute('data-lead')).toBe('continue')
    // Sung, the whole line is the next thing to try.
    q('onboarding-other-tune')?.click()
    expect(controller?.tune()).toBe(LINE)
    expect(sung.at(-1)).toHaveLength(10)
  })

  it('come straight from a line that few notes of landed', async () => {
    const s = stand()
    const clock = runningClock(s)
    show(s)
    await hearIt(clock)
    await tap()
    const notes = lineNotes(60, COUNTED)
    const end = notes[notes.length - 1].to + TURN_TAIL_SEC + 0.02
    const off = Object.fromEntries(notes.map((note) => [note.index, 300]))
    to(s, end, take(end, notes, off))
    expect(controller?.state().phase).toBe('done')

    q('onboarding-try-three')?.click()

    expect(controller?.state()).toMatchObject({
      phase: 'listen',
      tune: 'three',
      score: null,
    })
    expect(sung.at(-1)).toEqual([64, 62, 60])
    expect(line()).toBe(ONBOARDING_COPY.lineAsk)
    expect(bars('data-hit')).toEqual([null, null, null])
    clock.currentTime += LEAD + THREE.seconds
    flushFrame()
    expect(controller?.state().phase).toBe('ready')
  })

  it('say one note was missed as one', async () => {
    const s = stand()
    await pickThree(s)
    await singThree(s, { 1: -80 })

    expect(q('onboarding-sung-score')?.textContent).toBe(
      '2 of 3 notes on pitch',
    )
    expect(line()).toBe(
      'Good start. One note sat flat. Sing it a little higher.',
    )
  })

  it('lead with Once more when few of them landed', async () => {
    const s = stand()
    await pickThree(s)
    await singThree(s, { 0: 300, 1: 300, 2: 300 })

    expect(line()).toBe('Your voice is still warming up. Try it once more.')
    const ways = q('onboarding-sung-again')?.parentElement
    expect(ways?.getAttribute('data-lead')).toBe('again')
    expect(ways?.firstElementChild).toBe(q('onboarding-sung-again'))
    // Once more is a whole round: Merc, the count, the singer.
    q('onboarding-sung-again')?.click()
    await opened()
    expect(controller?.state().phase).toBe('call')
    expect(line()).toBe(ONBOARDING_COPY.lineAskAgain)
    expect(sung.at(-1)).toEqual([64, 62, 60])
  })
})
