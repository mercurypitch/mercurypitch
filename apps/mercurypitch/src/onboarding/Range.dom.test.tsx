// ============================================================
// The range, on screen: two slides, the pins, and the ways it does not
// go to plan
// ============================================================
//
// Driven through the stand-in capture and a hand-cranked screen frame
// (onboarding-capture.test-fixtures.ts), so each case says exactly which
// frames the mic gave each slide.

import type { JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MercView } from '@/components/room-kit/MercView'
import { CaptureError } from '@/components/room-kit/useExerciseCapture'
import type * as MicSentinel from '@/lib/mic-sentinel'
import type { RangeResult } from '@/lib/mirror/metrics'
import { singerForRange } from '@/lib/mirror/singer-match'
import { RESPONSE_GATE_SECONDS } from '@/lib/sequence/sequence-engine'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { keepableVoiceprint } from '../shell/settings/keep-voiceprint'
import { HINT_SEC, QUIET_SEC } from './first-note'
import { DEMO_LEAD_SEC, HUM_STOPPED_QUIET_MS, SLIDE_QUIET_MS, slideNotes, } from './merc-demos'
import { heardWords } from './merc-spoken.test-fixtures'
import { TAP_SETTLE_MS } from './moment'
import type { Stand } from './onboarding-capture.test-fixtures'
import { flushFrame, heardVoice, settle, stand, stillClock, stubFrames, tapMicAgain, tapMicFor, } from './onboarding-capture.test-fixtures'
import { ONBOARDING_COPY } from './onboarding-copy'
import { glide, heldWindow, noiseWindow, room, slideWindow, } from './range-frames.test-fixtures'
import { SLIDE_MAX_SEC, SLIDE_MIN_SEC } from './range-take'
import { rangeSays, RangeView } from './RangeView'
import type { RangeController, RangeOptions } from './useRange'
import { useRange } from './useRange'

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

const GRANT = 'pitchperfect_sing_mic_granted'

let view: RenderedShell | null = null
let controller: RangeController | null = null

interface Show {
  /** The note the first beat held, MIDI, as it stands when read. */
  anchor?: () => number | null
  onMeasured?: RangeOptions['onMeasured']
  /** Merc's voice: a stand-in that keeps what he was asked to sing. */
  voice?: RangeOptions['voice']
  /** What he says aloud: likewise. */
  words?: RangeOptions['words']
}

function show(s: Stand, opts: Show = {}): void {
  const Harness = (): JSX.Element => {
    const range = useRange({
      capture: s.capture,
      still: () => false,
      anchor: opts.anchor,
      onMeasured: opts.onMeasured,
      voice: opts.voice,
      words: opts.words,
    })
    controller = range
    return (
      <RangeView
        controller={range}
        line={rangeSays(range)}
        skipped={false}
        merc={
          <MercView
            state={range.mercState}
            voice={range.mercVoice}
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
const micState = (): string | null =>
  q('onboarding-mic')?.getAttribute('data-state') ?? null
const midis = (selector: string): number[] =>
  [...(view?.container.querySelectorAll(selector) ?? [])].map((rung) =>
    Number(rung.getAttribute('data-midi')),
  )
/** Every rung, bottom to top, as the note it stands at. */
const rungs = (): number[] => midis('[data-midi]')
/** The rungs lit. */
const lit = (): number[] => midis('[data-midi][data-lit="on"]')

/** The mic tapped and open: the first slide is read. */
async function listen(): Promise<void> {
  q('onboarding-mic')?.click()
  await settle()
  expect(controller?.state().phase).toBe('down')
}

/** Both slides, E3 down to E2 and A2 up to G4. */
function slideBoth(s: Stand): void {
  s.frames = slideWindow(52, 40)
  flushFrame()
  s.frames = slideWindow(45, 67)
  flushFrame()
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
  })
  stubFrames()
  localStorage.clear()
})

afterEach(() => {
  view?.unmount()
  view = null
  controller = null
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
})

describe('the range', () => {
  it('asks for the slide down and waits for a tap, with nothing captured', () => {
    const s = stand()

    show(s)

    expect(line()).toBe(ONBOARDING_COPY.slideDown)
    expect(micState()).toBe('ready')
    expect(q('onboarding-mic')?.getAttribute('aria-label')).toBe(
      ONBOARDING_COPY.findRange,
    )
    expect(q('onboarding-priming')?.textContent).toBe(ONBOARDING_COPY.listens)
    // What it is for, over it.
    expect(q('onboarding-title')?.textContent).toBe(ONBOARDING_COPY.rangeOffer)
    expect(s.calls.acquire).toBe(0)
    expect(localStorage.getItem(GRANT)).toBeNull()
  })

  it('opens the mic inside start, and reads the slide down once it is open', async () => {
    const s = stand()
    show(s)

    controller?.start()
    // Inside the call itself, as Find my range again's tap makes it
    // (REQ-NFL-028).
    expect(s.calls.acquire).toBe(1)
    expect(micState()).toBe('wait')
    await settle()

    expect(micState()).toBe('sing')
    expect(s.calls.startWindow).toBe(1)
    expect(localStorage.getItem(GRANT)).toBe('true')
  })

  it("has Merc slide one 'ooo' down from the held note first, and listens only once it is over", async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    show(s, { anchor: () => 57, voice: merc.voice })

    q('onboarding-mic')?.click()
    await settle()

    // His turn: one slide, down from the note held, and nothing read yet.
    expect(controller?.state().phase).toBe('demo')
    expect(merc.calls).toHaveLength(1)
    const sung = merc.calls[0].notes.map((note) => note.midi)
    expect(sung).toEqual(slideNotes(57, 'down').map((note) => note.midi))
    expect(sung[0]).toBe(57)
    expect(sung[sung.length - 1]).toBeLessThan(57)
    expect(micState()).toBe('wait')
    expect(q('onboarding-mic')?.getAttribute('aria-label')).toBe(
      ONBOARDING_COPY.mercsTurn,
    )
    expect(q('onboarding-mic-caption')?.textContent).toBe(
      ONBOARDING_COPY.mercsTurn,
    )
    expect(q('onboarding-priming')?.textContent).toBe(
      ONBOARDING_COPY.listenFirst,
    )
    expect(line()).toBe(ONBOARDING_COPY.slideDown)
    expect(s.calls.startWindow).toBe(0)
    // His own slide, on the mic before the window opens, is never read.
    s.frames = slideWindow(52, 40)
    flushFrame()
    expect(controller?.state().phase).toBe('demo')

    vi.advanceTimersByTime(SLIDE_QUIET_MS - 1)
    expect(s.calls.startWindow).toBe(0)
    vi.advanceTimersByTime(1)

    expect(controller?.state().phase).toBe('down')
    expect(s.calls.startWindow).toBe(1)
    expect(micState()).toBe('sing')
    expect(controller?.mercState()).toBe('reach')
    expect(merc.calls[0].stopped).toBe(false)
  })

  it('has him say what to do before each slide, then do it, then it is the singer', async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    const words = heardWords()
    words.takes = 4
    show(s, { anchor: () => 57, voice: merc.voice, words: words.words })

    q('onboarding-mic')?.click()
    await settle()

    // The mic is open, the line is on screen, and he says it first.
    expect(words.before).toEqual(['slide-down'])
    expect(line()).toBe(ONBOARDING_COPY.slideDown)
    expect(controller?.state().phase).toBe('demo')
    expect(controller?.mercState()).toBe('idle')
    expect(merc.calls[0].startAt).toBeCloseTo(4 + DEMO_LEAD_SEC)
    // Not one frame of it is read as the singer's.
    vi.advanceTimersByTime(4000 + SLIDE_QUIET_MS - 1)
    expect(s.calls.startWindow).toBe(0)
    vi.advanceTimersByTime(1)
    expect(controller?.state().phase).toBe('down')
    expect(s.calls.startWindow).toBe(1)

    words.takes = 2
    s.frames = slideWindow(67, 53)
    flushFrame()

    expect(words.before).toEqual(['slide-down', 'slide-up'])
    expect(line()).toBe(ONBOARDING_COPY.slideUp)
    vi.advanceTimersByTime(2000 + SLIDE_QUIET_MS)
    expect(controller?.state().phase).toBe('up')
    expect(s.calls.startWindow).toBe(2)
  })

  it('has him tell a deep voice, and only a deep one, where to stop', async () => {
    const s = stand()
    s.clock = stillClock()
    const words = heardWords()
    show(s, { voice: heardVoice().voice, words: words.words })
    q('onboarding-mic')?.click()
    await settle()
    vi.advanceTimersByTime(SLIDE_QUIET_MS)

    s.frames = slideWindow(57, 45)
    flushFrame()

    expect(words.before).toEqual(['slide-down', 'slide-up-deep'])
  })

  it("takes My turn over his words: the singer's, with neither words nor slide to come", async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    const words = heardWords()
    words.takes = 4
    show(s, { voice: merc.voice, words: words.words })
    q('onboarding-mic')?.click()
    await settle()
    vi.advanceTimersByTime(1000)
    const hushed = words.hushed

    q('onboarding-my-turn')?.click()

    expect(words.hushed).toBe(hushed + 1)
    expect(merc.calls[0].stopped).toBe(true)
    vi.advanceTimersByTime(HUM_STOPPED_QUIET_MS)
    expect(controller?.state().phase).toBe('down')
    expect(s.calls.startWindow).toBe(1)
    vi.advanceTimersByTime(4000 + SLIDE_QUIET_MS)
    expect(s.calls.startWindow).toBe(1)
    expect(merc.calls).toHaveLength(1)
  })

  it('says nothing where no clock runs: the words are on screen, and it is the singer at once', async () => {
    const s = stand()
    const words = heardWords()
    words.takes = 4
    show(s, { words: words.words })

    await listen()

    expect(words.before).toEqual([])
    expect(line()).toBe(ONBOARDING_COPY.slideDown)
  })

  it('takes My turn while Merc slides: he stops, and it listens', async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    show(s, { voice: merc.voice })
    q('onboarding-mic')?.click()
    await settle()
    expect(controller?.state().phase).toBe('demo')
    expect(q('onboarding-my-turn')?.textContent).toBe(ONBOARDING_COPY.myTurn)

    q('onboarding-my-turn')?.click()

    expect(merc.calls[0].stopped).toBe(true)
    // Not before the last of his voice has left the speaker.
    expect(s.calls.startWindow).toBe(0)
    vi.advanceTimersByTime(HUM_STOPPED_QUIET_MS)
    expect(controller?.state().phase).toBe('down')
    expect(s.calls.startWindow).toBe(1)
    expect(s.calls.release).toBe(0)
    // Once: his whole slide's own timer opens no second window.
    vi.advanceTimersByTime(SLIDE_QUIET_MS)
    expect(s.calls.startWindow).toBe(1)
  })

  it('skips nothing of his for a tap on the mic, at any moment of either slide', async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    const words = heardWords()
    words.takes = 2
    show(s, { anchor: () => 57, voice: merc.voice, words: words.words })
    q('onboarding-mic')?.click()
    await settle()
    const hushed = words.hushed

    tapMicFor(2000 + SLIDE_QUIET_MS - 1)
    expect(controller?.state().phase).toBe('demo')
    expect(s.calls.startWindow).toBe(0)
    // And the singer's turn, as it comes, is not stopped by the next of them.
    tapMicFor(TAP_SETTLE_MS - 50)
    expect(controller?.state().phase).toBe('down')
    expect(merc.calls[0].stopped).toBe(false)

    s.frames = slideWindow(67, 53)
    flushFrame()
    tapMicFor(2000 + SLIDE_QUIET_MS - 1)
    expect(controller?.state().phase).toBe('demo-up')
    tapMicFor(TAP_SETTLE_MS - 50)
    expect(controller?.state().phase).toBe('up')
    expect(merc.calls[1].stopped).toBe(false)
    expect(s.calls).toMatchObject({ acquire: 1, startWindow: 2, release: 0 })
    expect(words.hushed - hushed).toBeLessThanOrEqual(1)
  })

  it('hears him out on a tap while he says what went short, then has him show it', async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    const words = heardWords()
    words.speaking = 3
    show(s, { voice: merc.voice, words: words.words })

    q('onboarding-mic')?.click()
    await settle()

    expect(words.finished).toBe(1)
    expect(controller?.state().phase).toBe('demo')
    expect(merc.calls).toHaveLength(0)
    words.speaking = 0
    vi.advanceTimersByTime((3 + RESPONSE_GATE_SECONDS) * 1000)
    expect(merc.calls).toHaveLength(1)
  })

  it('has Merc show the slide up as well, from the same note, and reads it once he is quiet', async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    show(s, { anchor: () => 57, voice: merc.voice })
    q('onboarding-mic')?.click()
    await settle()
    vi.advanceTimersByTime(SLIDE_QUIET_MS)

    s.frames = slideWindow(57, 45)
    flushFrame()

    expect(controller?.state().phase).toBe('demo-up')
    expect(merc.calls).toHaveLength(2)
    expect(merc.calls[1].notes).toEqual(slideNotes(57, 'up'))
    expect(line()).toBe(ONBOARDING_COPY.slideUpDeep)
    expect(micState()).toBe('wait')
    // What the first slide found stays up; the high pin is still to come.
    expect(q('onboarding-pin-low')?.textContent).toBe('A2')
    expect(q('onboarding-pin-high')).toBeNull()
    // His own slide up is never read as the singer's.
    s.frames = slideWindow(57, 70)
    flushFrame()
    expect(controller?.state().phase).toBe('demo-up')
    expect(s.calls.startWindow).toBe(1)

    vi.advanceTimersByTime(SLIDE_QUIET_MS)

    expect(controller?.state().phase).toBe('up')
    expect(s.calls.startWindow).toBe(2)
    expect(micState()).toBe('sing')
  })

  it('has Merc ride the ladder as he slides, then wait at the note to start on', async () => {
    const s = stand()
    s.clock = stillClock()
    show(s, { anchor: () => 57, voice: heardVoice().voice })
    const height = (): number =>
      Number(
        q('onboarding-merc')?.parentElement?.style.getPropertyValue('--at'),
      )
    // Two octaves round the note sung: it is half way up.
    expect(height()).toBeCloseTo(0.5, 3)
    q('onboarding-mic')?.click()
    await settle()

    // To the end of his last note, and no further.
    vi.advanceTimersByTime(SLIDE_QUIET_MS - 420)
    expect(height()).toBeCloseTo((57 - 9 - 45) / 24, 3)
    expect(controller?.mercVoice().cents).toBeLessThan(-200)
    vi.advanceTimersByTime(420)

    expect(controller?.state().phase).toBe('down')
    expect(height()).toBeCloseTo(0.5, 3)
  })

  it.each([
    ['a deep voice to stop before it turns thin', 57, 45, 'slideUpDeep'],
    ['a higher one only to keep it easy', 67, 53, 'slideUp'],
  ] as const)('tells %s, on the way up', async (_who, from, low, said) => {
    const s = stand()
    show(s)
    await listen()

    s.frames = slideWindow(from, low)
    flushFrame()

    expect(controller?.state().phase).toBe('up')
    expect(line()).toBe(ONBOARDING_COPY[said])
  })

  it('has Merc climb with the voice: his reach, high on the ladder for a high note, low for a low one', async () => {
    const s = stand()
    show(s)
    await listen()
    expect(controller?.mercState()).toBe('reach')

    s.frames = [...room(0, 1), ...glide(1, 64, 64, 1)]
    flushFrame()
    const high = controller?.mercVoice()
    s.frames = [...room(0, 1), ...glide(1, 47, 47, 1)]
    flushFrame()
    const low = controller?.mercVoice()

    expect(controller?.state().phase).toBe('down')
    expect(high?.voiced).toBe(true)
    expect(high?.cents ?? 0).toBeGreaterThan(200)
    expect(low?.voiced).toBe(true)
    expect(low?.cents ?? 0).toBeLessThan(-200)
  })

  it('measures the two slides: E2 to G4, the pins locked, and nothing to tap', async () => {
    const s = stand()
    show(s, { onMeasured: () => undefined })
    await listen()

    s.frames = slideWindow(52, 40)
    flushFrame()
    // The second slide in a window of its own, the low pin already down.
    expect(controller?.state().phase).toBe('up')
    expect(s.calls.startWindow).toBe(2)
    expect(line()).toBe(ONBOARDING_COPY.slideUpDeep)
    expect(q('onboarding-pin-low')?.textContent).toBe('E2')
    s.frames = slideWindow(45, 67)
    flushFrame()

    expect(controller?.state().phase).toBe('done')
    expect(line()).toBe("E2 to G4. That's your range today.")
    expect(q('onboarding-pin-low')?.textContent).toBe('E2')
    expect(q('onboarding-pin-high')?.textContent).toBe('G4')
    expect(q('onboarding-ladder')?.getAttribute('data-locked')).toBe('on')
    // Every rung from the low pin's to the high pin's, and no other.
    expect(lit()).toEqual(rungs().filter((midi) => midi >= 39 && midi <= 67))
    expect(q('onboarding-mic')).toBeNull()
    expect(q('onboarding-got-it')).not.toBeNull()
    expect(s.calls.release).toBeGreaterThan(0)
    // What the two pins mean, where the mic's own line was. The reveal comes
    // by itself.
    expect(q('onboarding-range-meaning')?.textContent).toBe(
      'Your lowest note to your highest: about two octaves.',
    )
    expect(view?.container.querySelectorAll('button')).toHaveLength(0)
    controller?.tapMic()
    expect(controller?.state().phase).toBe('done')
  })

  it('measures over again from a measured range: a clean ladder, and the mic opened in that call', async () => {
    const s = stand()
    show(s, { onMeasured: () => undefined })
    await listen()
    slideBoth(s)
    expect(controller?.state().phase).toBe('done')

    controller?.start()

    expect(s.calls.acquire).toBe(2)
    expect(controller?.state()).toMatchObject({
      phase: 'starting',
      range: null,
    })
    expect(q('onboarding-ladder')?.getAttribute('data-locked')).toBe('off')
    expect(q('onboarding-pin-low')).toBeNull()
    expect(lit()).toEqual([])
    await settle()
    s.frames = slideWindow(52, 38)
    flushFrame()
    s.frames = slideWindow(45, 69)
    flushFrame()
    expect(controller?.state().range).toMatchObject({
      lowMidi: 38,
      highMidi: 69,
    })
  })

  it('has the note sung on the first beat on its rung, to start from', () => {
    const s = stand()
    const [held, setHeld] = createSignal<number | null>(null)
    show(s, { anchor: held })
    expect(q('onboarding-pin-sung')).toBeNull()

    setHeld(54)
    controller?.arrive()

    expect(q('onboarding-pin-sung')?.textContent).toBe('F\u266f3')
    expect(rungs()[0]).toBe(42)
    expect(rungs().at(-1)).toBe(66)
  })

  it('keeps a measured range as the voiceprint Keep shows, twin and all', async () => {
    const s = stand()
    show(s)
    await listen()

    slideBoth(s)
    await settle()

    const range = controller?.state().range as RangeResult
    expect(keepableVoiceprint()).toEqual({
      lowMidi: 40,
      highMidi: 67,
      twin: singerForRange(range),
    })
  })

  it('calls one held note narrow: the mic shut, and a tap slides again', async () => {
    const s = stand()
    const onMeasured = vi.fn()
    show(s, { onMeasured })
    await listen()

    s.frames = heldWindow(57)
    flushFrame()
    s.frames = heldWindow(57)
    flushFrame()

    expect(controller?.state()).toMatchObject({
      phase: 'missed',
      miss: 'narrow',
    })
    expect(line()).toBe(ONBOARDING_COPY.narrow)
    expect(micState()).toBe('ready')
    expect(onMeasured).not.toHaveBeenCalled()
    tapMicAgain()
    expect(s.calls.acquire).toBe(2)
  })

  it('finds no range in two sounds the voice never dwelt in, and says it could not follow', async () => {
    const s = stand()
    show(s)
    await listen()

    // A siren: too quick through every note to have dwelt on one.
    const siren = [...room(0, 0.5), ...glide(0.5, 40, 76, 1.6), ...room(2.1, 1)]
    s.frames = siren
    flushFrame()
    expect(controller?.state().phase).toBe('up')
    s.frames = siren
    flushFrame()

    expect(controller?.state()).toMatchObject({
      phase: 'missed',
      miss: 'unheard',
    })
    expect(line()).toBe(ONBOARDING_COPY.unheard)
  })

  it('waits through noise with no pitch in it, and gives the mic back after a long quiet', async () => {
    const s = stand()
    show(s)
    await listen()

    s.frames = noiseWindow(SLIDE_MAX_SEC + 0.2)
    flushFrame()
    expect(controller?.state().phase).toBe('down')

    s.frames = room(0, QUIET_SEC + 0.1)
    flushFrame()
    expect(controller?.state().phase).toBe('ready')
    expect(s.calls.release).toBeGreaterThan(0)
  })

  it('nudges a slide that has waited a while for a voice', async () => {
    const s = stand()
    show(s)
    await listen()

    s.frames = room(0, HINT_SEC + 0.2)
    flushFrame()

    expect(line()).toBe(ONBOARDING_COPY.slideDownNudge)
  })

  it('centres the ladder on the note the first beat held, named after it was made', () => {
    const s = stand()
    const [held, setHeld] = createSignal<number | null>(null)
    show(s, { anchor: held })

    setHeld(40)
    controller?.start()

    expect(rungs()[0]).toBe(28)
    expect(rungs().at(-1)).toBe(52)
  })

  it('finishes a slide on a tap, once there is enough of it to read', async () => {
    // Tapped as they got there, as somebody does who takes the mic for a
    // button to finish with: it used to throw the slide away.
    const s = stand()
    show(s, { onMeasured: () => undefined })
    await listen()
    s.frames = [...room(0, 1), ...glide(1, 52, 40, SLIDE_MIN_SEC + 0.6)]
    flushFrame()
    expect(controller?.state().phase).toBe('down')

    tapMicAgain()

    expect(controller?.state().phase).toBe('up')
    expect(line()).toBe(ONBOARDING_COPY.slideUpDeep)
    expect(s.calls.startWindow).toBe(2)
    s.frames = [...room(0, 1), ...glide(1, 45, 67, SLIDE_MIN_SEC + 0.6)]
    flushFrame()
    tapMicAgain()
    expect(controller?.state().phase).toBe('done')
  })

  it('stops on a tap before that: back to ready, the mic shut, nothing lit', async () => {
    const s = stand()
    show(s)
    await listen()
    s.frames = [...room(0, 1), ...glide(1, 52, 47, SLIDE_MIN_SEC - 0.4)]
    flushFrame()
    // On the way down, only the low pin: the high one waits for the slide up.
    expect(q('onboarding-pin-low')).not.toBeNull()
    expect(q('onboarding-pin-high')).toBeNull()
    expect(lit().length).toBeGreaterThan(0)

    tapMicAgain()

    expect(controller?.state().phase).toBe('ready')
    expect(s.calls.release).toBeGreaterThan(0)
    expect(q('onboarding-pin-low')).toBeNull()
    expect(lit()).toEqual([])
  })

  it('goes back to ready when the page hides mid-slide', async () => {
    const s = stand()
    show(s)
    await listen()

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

    q('onboarding-mic')?.click()
    await settle()

    expect(controller?.state()).toMatchObject({
      phase: 'blocked',
      block: 'denied',
    })
    // Merc says why himself; the notice under him is only its ways back.
    expect(line()).toBe(ONBOARDING_COPY.micOff)
    expect(view?.container.querySelector('[role="alert"]')).toBeNull()
    expect(localStorage.getItem(GRANT)).toBe('false')
    s.answer = async () => Promise.resolve()
    q('onboarding-retry')?.click()
    expect(s.calls.acquire).toBe(2)
  })

  it('shuts the mic at once when the onboarding leaves', async () => {
    const s = stand()
    show(s)
    await listen()
    const released = s.calls.release

    controller?.leave()

    expect(s.calls.release).toBe(released + 1)
    expect(controller?.state().phase).toBe('ready')
  })

  it('drops a mic still opening when the onboarding leaves', async () => {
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
    await settle()

    expect(controller?.state().phase).toBe('ready')
    expect(s.calls.startWindow).toBe(0)
  })
})
