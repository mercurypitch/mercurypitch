// ============================================================
// A first visit leaves Merc's opening line the time it needs
// ============================================================
//
// The wait before a demo that starts by itself (useExerciseDemo's armAuto):
// the line's reading time, his voice and a breath after it, another line, a
// sheet over the room, and what the singer does first. The room is a stand-in
// that says what it is told, its clock runs at once, and every timer is fake.
// What the app going away does to the wait is the shell's test
// (apps/mercurypitch/src/shell/room-demo-away.test.ts), and each room's own
// demo is its own (src/features/<room>/demo).

import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DemoAutoStep } from './demo-auto'
import { onDemoAuto } from './demo-auto'
import type { DemoTakeShape } from './demo-plan'
import type { DemoScript, ExerciseDemo } from './useExerciseDemo'
import { openingMs, useExerciseDemo } from './useExerciseDemo'

/** Harmony's: 43 letters, 4 s. */
const SHORT = 'I sing my line. You sing it a third higher.'
/** First note's: 84 letters, 6.6 s. */
const LONG =
  "I'll play a song and stop the band where the singer comes in. Sing their first note."
/** Longer than any wait: nothing starts late either. */
const EVER = 60_000

/** A take with nothing in it: these tests watch the start, not the takes. */
function emptyTake(id: 'off' | 'on'): DemoTakeShape<'end'> {
  return {
    id,
    frames: [],
    events: [],
    fast: [],
    engineAt: (wall: number) => wall,
    wallAt: (engine: number) => engine,
  } as unknown as DemoTakeShape<'end'>
}

interface Room {
  readonly demo: ExerciseDemo<'cue', 'mic'>
  /** Merc's line in the bubble. */
  readonly say: (line: string) => void
  /** He is saying it aloud, or has stopped. */
  readonly speak: (aloud: boolean) => void
  /** The singer moves first: the mic, a new note. */
  readonly move: () => void
  /** How often a demo has started. */
  readonly starts: () => number
}

const leaves: (() => void)[] = []

function openRoom(line: string, firstVisit = true): Room {
  const [text, setText] = createSignal(line)
  const [moment, setMoment] = createSignal(0)
  const [active, setActive] = createSignal(false)
  let aloud = false
  let starts = 0
  const script: DemoScript<unknown> = {
    active,
    audio: () => Promise.resolve({ state: 'running' } as AudioContext),
    note: () => 57,
    enter: () => {
      starts += 1
      setActive(true)
      return true
    },
    play: () => undefined,
    rest: () => undefined,
    leave: () => setActive(false),
    playing: () => undefined,
  }
  const demo = createRoot((dispose) => {
    leaves.push(dispose)
    return useExerciseDemo<'cue', 'mic', 'end', DemoTakeShape<'end'>, unknown>({
      room: {
        script,
        phase: () => 'intro',
        noteName: () => 'A3',
        ownNote: () => false,
        moment: () => String(moment()),
        line: text,
        speaking: () => aloud,
      },
      plan: (note) => ({
        note,
        takes: { off: emptyTake('off'), on: emptyTake('on') },
        total: 20,
      }),
      cues: [],
      beats: { intro: 1, lead: 0.1, afterOff: 1, reset: 1, afterOn: 1 },
      cueText: () => '',
      copy: {
        watch: 'Watch me first.',
        off: 'Not like this',
        on: 'Like this',
        endTitle: 'Your turn',
        micHint: 'Tap the mic to start.',
      },
      micTarget: 'mic',
      endMark: 'end',
      clearTipOn: [],
      autoPlays: () => firstVisit,
      markSeen: () => undefined,
      sound: () => ({
        lead: 0.1,
        tone: () => undefined,
        sing: () => undefined,
        stop: () => undefined,
      }),
      take: () => null,
    })
  })
  return {
    demo,
    say: setText,
    speak: (next) => {
      aloud = next
    },
    move: () => setMoment((n) => n + 1),
    starts: () => starts,
  }
}

const run = async (ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms)
}

/** A sheet over the room, the focus in it (components/mobile/Sheet.tsx). */
function openSheet(): () => void {
  const sheet = document.createElement('div')
  sheet.setAttribute('role', 'dialog')
  sheet.setAttribute('aria-modal', 'true')
  sheet.tabIndex = -1
  const button = document.createElement('button')
  sheet.append(button)
  document.body.append(sheet)
  button.focus()
  return () => sheet.remove()
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  for (const leave of leaves.splice(0)) leave()
  document.body.replaceChildren()
  vi.useRealTimers()
})

describe('the time a line needs', () => {
  it('is a second to find it and one for every fifteen letters, in whole looks', () => {
    expect(openingMs(SHORT)).toBe(4000)
    expect(openingMs(LONG)).toBe(6600)
    // 60 letters: a second and four, no look more.
    expect(openingMs('x'.repeat(60))).toBe(5000)
    expect(openingMs('x'.repeat(61))).toBe(5200)
  })

  it('is never less than Merc takes to land, with a word or with none', () => {
    expect(openingMs('')).toBe(1200)
    expect(openingMs('x')).toBe(1200)
  })
})

describe("a first visit's wait", () => {
  it('leaves the line up for as long as it takes to read, then starts the demo', async () => {
    const { demo, starts } = openRoom(SHORT)
    expect(demo.due()).toBe(true)

    await run(3999)
    expect([demo.mode(), demo.due(), starts()]).toEqual(['idle', true, 0])
    await run(1)
    expect([demo.mode(), demo.due(), starts()]).toEqual(['playing', false, 1])
  })

  it('gives a longer line longer', async () => {
    const { demo } = openRoom(LONG)

    await run(6599)
    expect(demo.mode()).toBe('idle')
    await run(1)
    expect(demo.mode()).toBe('playing')
  })

  it('lets Merc say his line to the end, and takes a breath', async () => {
    const { demo, speak } = openRoom(SHORT)
    speak(true)
    await run(5100)
    speak(false)

    // His last word was at 5.1 s, heard at the look of 5 s.
    await run(400)
    expect(demo.mode()).toBe('idle')
    await run(100)
    expect(demo.mode()).toBe('playing')
  })

  it('does not count a line he has not begun to say yet as said', async () => {
    const { demo, speak } = openRoom(SHORT)
    // His recording came late: he starts just before the demo would.
    await run(3900)
    speak(true)
    await run(1500)
    expect(demo.mode()).toBe('idle')
    speak(false)
    await run(800)
    expect(demo.mode()).toBe('playing')
  })

  it('waits three seconds past the reading for a voice that never ends, no more', async () => {
    const { demo, speak } = openRoom(SHORT)
    speak(true)

    await run(6999)
    expect(demo.mode()).toBe('idle')
    await run(1)
    expect(demo.mode()).toBe('playing')
  })

  it('gives another line its own time: a level picked at rest', async () => {
    const { demo, say, speak } = openRoom(LONG)
    // He was five seconds into the line before, and stops for this one.
    speak(true)
    await run(5000)
    speak(false)
    say(SHORT)

    // Seen at the next look, 5.2 s, and read from there.
    await run(200 + 3999)
    expect(demo.mode()).toBe('idle')
    await run(1)
    expect(demo.mode()).toBe('playing')
  })

  it('never starts under a sheet, and leaves the line its time once it is closed', async () => {
    const { demo, starts } = openRoom(SHORT)
    await run(1000)
    const close = openSheet()

    await run(EVER)
    expect([demo.mode(), demo.due(), starts()]).toEqual(['idle', true, 0])

    close()
    await run(3999)
    expect(demo.mode()).toBe('idle')
    await run(200)
    expect(demo.mode()).toBe('playing')
  })

  it('counts a sheet that is only in the page, without the focus, as closed', async () => {
    const close = openSheet()
    ;(document.activeElement as HTMLElement).blur()
    const { demo } = openRoom(SHORT)

    await run(4000)
    expect(demo.mode()).toBe('playing')
    close()
  })

  it('ends when the singer moves first', async () => {
    const { demo, move, starts } = openRoom(SHORT)
    await run(1000)
    move()
    expect(demo.due()).toBe(false)

    await run(EVER)
    expect([demo.mode(), starts()]).toEqual(['idle', 0])
  })

  it('hands the demo to a tap on "?", and starts none of its own after it', async () => {
    const { demo, starts } = openRoom(SHORT)
    await run(1000)
    demo.ask()
    await run(0)
    expect([demo.mode(), demo.due(), starts()]).toEqual(['playing', false, 1])

    demo.skip()
    await run(0)
    demo.tryIt()
    expect(demo.mode()).toBe('idle')
    await run(EVER)
    expect([demo.mode(), starts()]).toEqual(['idle', 1])
  })

  it('ends with the room', async () => {
    const { starts } = openRoom(SHORT)
    await run(1000)
    for (const leave of leaves.splice(0)) leave()

    await run(EVER)
    expect(starts()).toBe(0)
  })

  it('is no wait on a later visit', async () => {
    const { demo, starts } = openRoom(SHORT, false)
    expect(demo.due()).toBe(false)

    await run(EVER)
    expect([demo.mode(), starts()]).toEqual(['idle', 0])
  })

  it("tells a test build's audio record how long at the soonest, then that it starts", async () => {
    const steps: DemoAutoStep[] = []
    leaves.push(onDemoAuto((step) => steps.push(step)))
    openRoom(LONG)
    expect(steps).toEqual([{ step: 'waiting', ms: 6600 }])

    await run(6600)
    expect(steps).toEqual([{ step: 'waiting', ms: 6600 }, { step: 'starting' }])
  })
})
