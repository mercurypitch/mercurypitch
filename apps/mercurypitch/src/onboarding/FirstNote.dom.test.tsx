// ============================================================
// The first note, on screen: hello, one take, a named note, and the ways
// it does not go to plan
// ============================================================
//
// Driven through a stand-in for the room kit's capture and a hand-cranked
// screen frame, so each case says exactly which frames the mic gave.

import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MercView } from '@/components/room-kit/MercView'
import { CaptureError } from '@/components/room-kit/useExerciseCapture'
import type * as MicSentinel from '@/lib/mic-sentinel'
import { RESPONSE_GATE_SECONDS } from '@/lib/sequence/sequence-engine'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import type { FirstNoteViewProps } from './FirstNoteView'
import { FirstNoteView, noteSays } from './FirstNoteView'
import { HUM_QUIET_MS } from './merc-demos'
import { heardWords } from './merc-spoken.test-fixtures'
import styles from './NativeOnboarding.module.css'
import { DEMO_MIDI } from './note-lane'
import type { Stand } from './onboarding-capture.test-fixtures'
import { flushFrame, frameSpan, heardVoice, noteTake, quietTake, settle, stand, stillClock, stubFrames, tapMicAgain, tapMicFor, } from './onboarding-capture.test-fixtures'
import { ONBOARDING_COPY, voicePromise } from './onboarding-copy'
import type { FirstNoteController, FirstNoteOptions } from './useFirstNote'
import { GREET_MS, KEPT_MS, useFirstNote } from './useFirstNote'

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
let controller: FirstNoteController | null = null

type Ways = Pick<FirstNoteViewProps, 'saved' | 'onWithoutMic'>

function show(
  s: Stand,
  ways: Ways = {},
  greeted = false,
  voice: FirstNoteOptions['voice'] = undefined,
  goesOn = false,
  words: FirstNoteOptions['words'] = undefined,
): void {
  const Harness = (): JSX.Element => {
    const note = useFirstNote({
      capture: s.capture,
      still: () => false,
      greeted,
      voice,
      goesOn,
      words,
      preload: async () => Promise.resolve(null),
    })
    controller = note
    return (
      <FirstNoteView
        controller={note}
        line={noteSays(note)}
        saved={ways.saved}
        onWithoutMic={ways.onWithoutMic}
        merc={
          <MercView
            state={note.mercState}
            voice={note.mercVoice}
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
/** How much of the ring round the mic is lit, 0..1. */
const filled = (): number =>
  Number(
    q('onboarding-mic')
      ?.querySelector('[data-filled]')
      ?.getAttribute('data-filled') ?? Number.NaN,
  )

async function listen(): Promise<void> {
  q('onboarding-mic')?.click()
  await settle()
  expect(controller?.state().phase).toBe('listen')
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

describe('the first note', () => {
  it("asks at once after Merc's hello in the alley: no second drop, no second hello", () => {
    const s = stand()
    show(s, undefined, true)

    expect(line()).toBe(ONBOARDING_COPY.ask)
    expect(controller?.mercState()).toBe('idle')
    vi.advanceTimersByTime(GREET_MS)
    expect(line()).toBe(ONBOARDING_COPY.ask)
    expect(s.calls.acquire).toBe(0)
  })

  it('says hello, then asks, with the example labelled and nothing captured', () => {
    const s = stand()
    show(s)
    expect(line()).toBe(ONBOARDING_COPY.hello)
    expect(q('onboarding-example')?.textContent).toBe(ONBOARDING_COPY.example)
    expect(q('onboarding-priming')?.textContent).toBe(ONBOARDING_COPY.listens)
    expect(micState()).toBe('ready')
    expect(q('onboarding-mic')?.getAttribute('aria-label')).toBe(
      ONBOARDING_COPY.sing,
    )
    vi.advanceTimersByTime(GREET_MS)
    expect(line()).toBe(ONBOARDING_COPY.ask)
    // No mic and no prompt before the tap (REQ-NFL-020).
    expect(s.calls.acquire).toBe(0)
    expect(localStorage.getItem(GRANT)).toBeNull()
  })

  it("hums the example's note on a tap of the Example, Merc singing it, with no mic opened", async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    show(s, undefined, true, merc.voice)
    const example = q('onboarding-example')
    // A button, named for what a tap does, the label still on it.
    expect(example?.tagName).toBe('BUTTON')
    expect(example?.getAttribute('aria-label')).toBe(
      ONBOARDING_COPY.hearExample,
    )
    expect(example?.textContent).toBe(ONBOARDING_COPY.example)

    example?.click()
    await settle()

    expect(merc.calls).toHaveLength(1)
    expect(merc.calls[0].notes.map((n) => n.midi)).toEqual([DEMO_MIDI])
    vi.advanceTimersByTime(150)
    expect(controller?.mercState()).toBe('sing')
    expect(controller?.mercVoice().midi).toBe(DEMO_MIDI)
    // A demo, not a take: no mic, no window, no grant.
    expect(s.calls.acquire).toBe(0)
    expect(s.calls.startWindow).toBe(0)
    expect(localStorage.getItem(GRANT)).toBeNull()
    vi.advanceTimersByTime(HUM_QUIET_MS)
    expect(controller?.mercState()).toBe('idle')
    expect(controller?.mercVoice().voiced).toBe(false)
  })

  it('hears the hum out on a tap of the mic, however often, and opens the window only then', async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    show(s, undefined, true, merc.voice)
    q('onboarding-example')?.click()
    await settle()

    q('onboarding-mic')?.click()
    await settle()

    expect(merc.calls[0].stopped).toBe(false)
    expect(controller?.state().phase).toBe('listen')
    // Open, and his still: it looks as if it is not the singer's turn yet.
    expect(micState()).toBe('wait')
    // The hum on the mic is not the singer: nothing is read of it.
    expect(s.calls.startWindow).toBe(0)
    s.frames = noteTake(220)
    flushFrame()
    expect(controller?.state().phase).toBe('listen')

    tapMicFor(HUM_QUIET_MS - 1)
    expect(s.calls.startWindow).toBe(0)
    expect(controller?.state().phase).toBe('listen')
    vi.advanceTimersByTime(1)

    expect(s.calls.startWindow).toBe(1)
    expect(micState()).toBe('sing')
    s.frames = noteTake(220)
    flushFrame()
    expect(controller?.state().phase).toBe('heard')
  })

  it('hears his hello out before it asks, when the sound was slow to start', () => {
    const s = stand()
    const merc = heardWords()
    merc.speaking = 1.2
    show(s, {}, false, undefined, false, merc.words)

    vi.advanceTimersByTime(GREET_MS)
    expect(line()).toBe(ONBOARDING_COPY.hello)
    vi.advanceTimersByTime(1200)

    expect(line()).toBe(ONBOARDING_COPY.ask)
  })

  it('is quiet for its own hum: a tap of the Example over his hello hushes him, and asks at once', async () => {
    const s = stand()
    s.clock = stillClock()
    const merc = heardVoice()
    const words = heardWords()
    show(s, {}, false, merc.voice, false, words.words)
    expect(line()).toBe(ONBOARDING_COPY.hello)

    q('onboarding-example')?.click()

    expect(words.hushed).toBeGreaterThan(0)
    expect(line()).toBe(ONBOARDING_COPY.ask)
    await settle()
    // The hum's own start, and nothing said before it.
    expect(merc.calls).toHaveLength(1)
    expect(words.before).toEqual([])
  })

  it('opens the window only once his last word has left the speaker', async () => {
    const s = stand()
    const words = heardWords()
    words.speaking = 0.1
    show(s, {}, true, undefined, false, words.words)

    q('onboarding-mic')?.click()
    // A tap skips nothing of his: he says it to its end.
    expect(words.finished).toBe(1)
    expect(words.hushed).toBe(0)
    await settle()

    // Open, and listening on the screen: what it hears of him is not read.
    expect(controller?.state().phase).toBe('listen')
    expect(s.calls.startWindow).toBe(0)
    vi.advanceTimersByTime((0.1 + RESPONSE_GATE_SECONDS) * 1000)

    expect(s.calls.startWindow).toBe(1)
    s.frames = noteTake(220)
    flushFrame()
    expect(controller?.state().phase).toBe('heard')
  })

  it('tapped over his hello, says his ask aloud too before it listens', async () => {
    const s = stand()
    s.clock = stillClock()
    const words = heardWords()
    words.speaking = 1
    words.takes = 1.5
    show(s, {}, false, undefined, false, words.words)

    q('onboarding-mic')?.click()
    await settle()
    expect(words.before).toEqual([])
    words.speaking = 1.5
    vi.advanceTimersByTime((1 + RESPONSE_GATE_SECONDS) * 1000)

    expect(words.before).toEqual(['ask'])
    expect(s.calls.startWindow).toBe(0)
    expect(q('onboarding-my-turn')).not.toBeNull()
    words.speaking = 0
    vi.advanceTimersByTime((1.5 + RESPONSE_GATE_SECONDS) * 1000)

    expect(words.before).toEqual(['ask'])
    expect(s.calls.startWindow).toBe(1)
    expect(q('onboarding-my-turn')).toBeNull()
  })

  it('gives the mic the focus My turn had, as Merc is done', async () => {
    const s = stand()
    const words = heardWords()
    words.speaking = 2
    show(s, {}, true, undefined, false, words.words)
    q('onboarding-mic')?.click()
    await settle()
    q('onboarding-my-turn')?.focus()

    words.speaking = 0
    vi.advanceTimersByTime((2 + RESPONSE_GATE_SECONDS) * 1000)

    expect(q('onboarding-my-turn')).toBeNull()
    expect(document.activeElement).toBe(q('onboarding-mic'))
  })

  it('has My turn at the edge while he is heard out: the singer at once, his words gone', async () => {
    const s = stand()
    const words = heardWords()
    words.speaking = 2
    show(s, {}, true, undefined, false, words.words)
    expect(q('onboarding-my-turn')).toBeNull()

    q('onboarding-mic')?.click()
    await settle()

    expect(q('onboarding-my-turn')?.textContent).toBe(ONBOARDING_COPY.myTurn)
    expect(q('onboarding-mic-caption')?.textContent).toBe(
      ONBOARDING_COPY.mercsTurn,
    )
    expect(q('onboarding-mic')?.getAttribute('aria-disabled')).toBe('true')
    tapMicFor(1000)
    expect(words.hushed).toBe(0)
    expect(s.calls.startWindow).toBe(0)

    words.speaking = 0
    q('onboarding-my-turn')?.click()

    expect(words.hushed).toBe(1)
    expect(s.calls.startWindow).toBe(1)
    expect(micState()).toBe('sing')
    expect(q('onboarding-my-turn')).toBeNull()
    expect(q('onboarding-mic')?.getAttribute('aria-disabled')).toBeNull()
    // His words' own timer opens no second window.
    vi.advanceTimersByTime(3000)
    expect(s.calls.startWindow).toBe(1)
  })

  it("says the mic's promise once, by the first ask, and not under a refusal", async () => {
    const s = stand()
    s.answer = async () => Promise.reject(new CaptureError('denied'))
    show(s)
    const promise = (): HTMLElement | null => q('onboarding-promise')

    expect(promise()?.textContent?.trim()).toBe(voicePromise())
    expect(promise()?.classList.contains(styles.away)).toBe(false)

    q('onboarding-mic')?.click()
    await settle()

    // Refused: the mic's ways back, and no promise under them.
    expect(controller?.state().phase).toBe('blocked')
    expect(promise()).toBeNull()
  })

  it('opens the mic inside the tap, and remembers the grant', async () => {
    const s = stand()
    show(s)
    q('onboarding-mic')?.click()
    // Inside the tap itself, before anything else runs (REQ-NFL-028).
    expect(s.calls.acquire).toBe(1)
    expect(micState()).toBe('wait')
    await settle()
    expect(micState()).toBe('sing')
    expect(s.calls.startWindow).toBe(1)
    expect(localStorage.getItem(GRANT)).toBe('true')
    // The example gives the lane to the voice.
    expect(q('onboarding-example')).toBeNull()
  })

  it('names the note it heard settle: a check where the mic was, what the name means, and nothing to tap', async () => {
    const s = stand()
    show(s)
    await listen()

    s.frames = noteTake(220)
    flushFrame()

    expect(controller?.state().phase).toBe('heard')
    expect(q('onboarding-note')?.textContent).toBe('A3')
    expect(line()).toBe("That's an A3.")
    expect(q('onboarding-got-it')).not.toBeNull()
    expect(q('onboarding-mic')).toBeNull()
    expect(q('onboarding-mic-caption')?.textContent).toBe(ONBOARDING_COPY.gotIt)
    expect(q('onboarding-note-meaning')?.textContent).toBe(
      'A3 is the name of the note you sang. Higher notes get higher numbers.',
    )
    // The range comes by itself: a button here would ask for what is coming.
    expect(view?.container.querySelectorAll('button')).toHaveLength(0)
    // On its own, the beat shuts its mic with the note.
    expect(s.calls.release).toBeGreaterThan(0)
    expect(controller?.handOn()).toBe(false)
  })

  it('has two ways on from the named note on a phone that keeps a range', async () => {
    const s = stand()
    const saved = { onSee: vi.fn(), onFindAgain: vi.fn() }
    show(s, { saved })
    await listen()
    s.frames = noteTake(220)
    flushFrame()

    expect(q('onboarding-see-saved')?.textContent).toBe(
      ONBOARDING_COPY.seeVoice,
    )
    expect(q('onboarding-find-range')?.textContent).toBe(
      ONBOARDING_COPY.findRangeAgain,
    )
    expect(q('onboarding-note-meaning')).not.toBeNull()
    q('onboarding-see-saved')?.click()
    q('onboarding-find-range')?.click()

    expect(saved.onSee).toHaveBeenCalledTimes(1)
    expect(saved.onFindAgain).toHaveBeenCalledTimes(1)
  })

  describe('with the range to follow by itself', () => {
    const nameIt = async (s: Stand): Promise<void> => {
      show(s, {}, false, undefined, true)
      await listen()
      s.frames = noteTake(220)
      flushFrame()
      expect(controller?.state().phase).toBe('heard')
    }

    it('keeps the mic open past the named note, and hands it on once', async () => {
      const s = stand()

      await nameIt(s)

      expect(s.calls.release).toBe(0)
      expect(s.capture.held()).toBe(true)
      expect(controller?.handOn()).toBe(true)
      // The range's to close from here.
      expect(controller?.handOn()).toBe(false)
      expect(s.capture.held()).toBe(true)
    })

    it('shuts the kept mic when the page hides, the note still named, and has none to hand on', async () => {
      const s = stand()
      await nameIt(s)

      const visibility = vi
        .spyOn(document, 'visibilityState', 'get')
        .mockReturnValue('hidden')
      document.dispatchEvent(new Event('visibilitychange'))
      visibility.mockRestore()

      expect(s.capture.held()).toBe(false)
      expect(controller?.state().phase).toBe('heard')
      expect(q('onboarding-note')?.textContent).toBe('A3')
      expect(controller?.handOn()).toBe(false)
    })

    it('gives the kept mic back when nothing takes it over', async () => {
      const s = stand()
      await nameIt(s)

      vi.advanceTimersByTime(KEPT_MS - 1)
      expect(s.capture.held()).toBe(true)
      vi.advanceTimersByTime(1)

      expect(s.capture.held()).toBe(false)
      expect(controller?.state().phase).toBe('heard')
      expect(controller?.handOn()).toBe(false)
    })

    it('leaves a mic handed on to the beat that has it', async () => {
      const s = stand()
      await nameIt(s)
      controller?.handOn()

      vi.advanceTimersByTime(KEPT_MS)

      expect(s.capture.held()).toBe(true)
    })

    it('shuts the kept mic when the onboarding leaves', async () => {
      const s = stand()
      await nameIt(s)

      controller?.leave()

      expect(s.capture.held()).toBe(false)
    })
  })

  it('hears somebody already singing softly as the mic opens', async () => {
    // As it went on a phone: the line drew for as long as they sang, the
    // take never began, and only a stop and a fresh start caught the note.
    const s = stand()
    show(s)
    await listen()

    s.frames = frameSpan(0, 0.6, 220, 0.02)
    flushFrame()
    expect(line()).toBe(ONBOARDING_COPY.hold)
    expect(filled()).toBeGreaterThan(0.5)
    s.frames = frameSpan(0, 1.1, 220, 0.02)
    flushFrame()

    expect(controller?.state().phase).toBe('heard')
    expect(q('onboarding-note')?.textContent).toBe('A3')
  })

  it('says it is listening and stops by itself, never that it needs a tap', async () => {
    const s = stand()
    show(s)

    await listen()

    expect(q('onboarding-mic-caption')?.textContent).toBe(
      ONBOARDING_COPY.micListening,
    )
    expect(q('onboarding-stops-itself')?.textContent).toBe(
      ONBOARDING_COPY.stopsItself,
    )
    // What a tap does is still the button's name to a screen reader.
    expect(q('onboarding-mic')?.getAttribute('aria-label')).toBe(
      ONBOARDING_COPY.listening,
    )
    expect(filled()).toBe(0)
  })

  it('finishes the note on a tap, when there is enough of it to name', async () => {
    const s = stand()
    show(s)
    await listen()
    s.frames = frameSpan(0, 0.8, 220, 0.05)
    flushFrame()
    expect(controller?.state().phase).toBe('listen')

    tapMicAgain()

    expect(controller?.state().phase).toBe('heard')
    expect(q('onboarding-note')?.textContent).toBe('A3')
    expect(s.calls.release).toBeGreaterThan(0)
  })

  it('asks for a longer note after a short one, still listening, in the same window', async () => {
    const s = stand()
    show(s)
    await listen()

    s.frames = [...frameSpan(0, 0.3, 220, 0.05), ...frameSpan(0.3, 1, 0, 0.002)]
    flushFrame()

    expect(line()).toBe(ONBOARDING_COPY.holdLonger)
    expect(controller?.state().phase).toBe('listen')
    expect(micState()).toBe('sing')
    expect(s.calls.startWindow).toBe(1)
  })

  it('gives the mic back after a long quiet, with a way on that needs none', async () => {
    const s = stand()
    const withoutMic = vi.fn()
    show(s, { onWithoutMic: withoutMic })
    await listen()

    s.frames = quietTake()
    flushFrame()

    expect(controller?.state().phase).toBe('missed')
    expect(line()).toBe(ONBOARDING_COPY.missed)
    expect(micState()).toBe('ready')
    expect(s.calls.release).toBeGreaterThan(0)
    // A mic that opens and cannot hear the singer is no dead end: on
    // without it, as a refused mic goes, and only while the mic is down.
    expect(q('onboarding-without-mic')?.textContent).toBe(
      ONBOARDING_COPY.withoutMic,
    )
    q('onboarding-without-mic')?.click()
    expect(withoutMic).toHaveBeenCalledTimes(1)
    // The tap tries again, and the way on without the mic stands aside.
    tapMicAgain()
    expect(s.calls.acquire).toBe(2)
    expect(q('onboarding-without-mic')).toBeNull()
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
    // The example line is back, labelled (REQ-NFL-042).
    expect(q('onboarding-example')).not.toBeNull()
    s.answer = async () => Promise.resolve()
    q('onboarding-retry')?.click()
    expect(s.calls.acquire).toBe(2)
    await settle()
    expect(controller?.state().phase).toBe('listen')
  })

  it('stops on a second tap with nothing sung, and goes back to hello', async () => {
    const s = stand()
    show(s)
    await listen()
    // Not the other half of a double tap.
    q('onboarding-mic')?.click()
    expect(controller?.state().phase).toBe('listen')
    tapMicAgain()
    expect(controller?.state().phase).toBe('hello')
    expect(s.calls.release).toBeGreaterThan(0)
    expect(micState()).toBe('ready')
    expect(q('onboarding-example')).not.toBeNull()
  })

  it('goes back to hello when the page hides mid-take', async () => {
    const s = stand()
    show(s)
    await listen()
    const visibility = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    visibility.mockRestore()
    expect(controller?.state().phase).toBe('hello')
    expect(s.calls.release).toBeGreaterThan(0)
  })

  it('shuts the mic at once when the onboarding leaves', async () => {
    const s = stand()
    show(s)
    await listen()
    const released = s.calls.release
    controller?.leave()
    expect(s.calls.release).toBe(released + 1)
    expect(controller?.state().phase).toBe('hello')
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
    expect(controller?.state().phase).toBe('hello')
    open()
    await settle()

    expect(controller?.state().phase).toBe('hello')
    expect(s.calls.startWindow).toBe(0)
  })
})
