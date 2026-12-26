// The drill room in English, word for word: its header and the run it names,
// the run's line, Merc's bubble and the line a screen reader hears, the pads
// after an answer, the pinned row, the word under a sung answer's mic, and
// the sheets that rise over the stage.

import { cleanup, fireEvent, screen } from '@solidjs/testing-library'
import { readFileSync } from 'fs'
import { join } from 'path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MicPad, PlayPad } from '@/features/ear-lab/EarStage'
import type { StageRoom, TracePoint } from '@/features/ear-lab/stage-room'
import { resetQuizOffer } from '@/lib/ear/quiz-offer'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { resetEarLabStore } from '@/stores/ear-lab-store'
import { setMicLatencyMs } from '@/stores/mic-latency-store'
import { wordsIn } from '@/tests/helpers/words-in'
import { openRoom } from './drill-room.fixture'
import { practicePlate, ratingPlate, readingPlate, sealPlate, slipOnItems, } from './plates.fixture'
import { spokenLabel } from './room-context'
import { setRoomOrigin } from './session'

vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))
vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => true,
}))

/** The third of the day's three drills goes by the date (sprint.ts). On this
 *  day it is not Leap, which the room opens on: when it is, the plate offers
 *  the next of the three. */
const NOW = Date.UTC(2026, 10, 4, 12)

beforeEach(() => {
  localStorage.clear()
  resetQuizOffer()
  resetEarLabStore()
  setMicLatencyMs(0)
  setRoomOrigin({ kind: 'bench' })
  vi.setSystemTime(NOW)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** A part of the room, a line a block. */
function said(testId: string): string[] {
  return wordsIn(screen.getByTestId(testId))
}

/** What the room says aloud once the sound is done. */
function heard(): string {
  return screen.getByTestId('ear-stage-status').textContent
}

/** What the run's line says, and names. */
function runLine(line: ReturnType<StageRoom['line']>): string[] {
  const room = openRoom({ line: () => line })
  room.setBeat('answer')
  const words = said('merc-run-line')
  cleanup()
  return words
}

/** A staircase's way so far, `turns` of its `answers` turned round. */
function trace(answers: number, turns: number): TracePoint[] {
  return Array.from({ length: answers }, (_, i) => ({
    level: 50 - i,
    turn: i < turns,
  }))
}

describe('the drill room in English', () => {
  it('at rest: its header, the task, the pads', () => {
    expect(wordsIn(openRoom().root)).toEqual([
      '[Leap]',
      '[Close]',
      'Leap',
      'practice run',
      '[About Leap, and its settings]',
      '[Answer]',
      'Two notes. Name the interval.',
      '[Which interval was that?]',
      '[Perfect fourth]',
      'P4',
      'Perfect 4th',
      '[Perfect fifth]',
      'P5',
      'Perfect 5th',
      'Two notes. Name the interval.',
    ])
  })

  it('on a miss: the verdict, the pick and the answer, and Compare', () => {
    const room = openRoom()
    room.setBeat('reveal')
    room.setTone('wrong')
    expect(wordsIn(room.root)).toEqual([
      '[Leap]',
      '[End the run]',
      'Leap',
      'practice run',
      '[About Leap, and its settings]',
      'Round 3 of 12',
      '[2 of 12 answered]',
      '[Answer]',
      'Which interval was that?',
      'Two semitones wider. Compare plays the two side by side.',
      '[Which interval was that?]',
      '[Perfect fourth. Your pick, not the answer]',
      'Your pick',
      'P4',
      'Perfect 4th',
      '[Perfect fifth. The answer]',
      'The answer',
      'P5',
      'Perfect 5th',
      'Hear it again',
      '[Compare: the fifth, then your fourth]',
      'Compare',
      'Next in a moment',
      'Which interval was that? Two semitones wider. Compare plays the two side by side.',
    ])
  })

  it('at the end: the plate, what Merc says of it, and what next', () => {
    const room = openRoom({ plate: () => ratingPlate({ outcomes: [] }) })
    room.setBeat('done')
    expect(wordsIn(room.root)).toEqual([
      '[Leap]',
      '[Reading]',
      'Reading',
      'Rated run',
      '1203',
      '+19',
      '1203',
      'Leap rating · higher is surer',
      'How surely you name the distance between two notes.',
      'Up 19 from 1184',
      '4 rounds · 2 named · no replays',
      'How sharp is your ear?',
      'Ear Quiz · about 3 min',
      '[Close the Ear Quiz offer]',
      '[Done, back to the bench]',
      'Leap',
      'practice run',
      '[About Leap, and its settings]',
      '[What next]',
      '1203, up 19.',
      'Run again',
      'Done',
      '1203, up 19.',
    ])
  })

  it.each([
    [
      'a reading',
      () => readingPlate(),
      '9.4\u00a0cents. Finer than last time.',
    ],
    [
      'no reading',
      () => readingPlate({ value: null }),
      'Nothing to read yet. Start again when you like.',
    ],
    ['a seal', () => sealPlate(), 'The glass is marked: 251.'],
    [
      'a rating',
      () => ratingPlate({ slips: [slipOnItems()] }),
      '1203, up 19. Minor 6th slipped to Perfect 5th twice.',
    ],
    [
      'a pair practice',
      () => practicePlate({ slips: [slipOnItems()] }),
      '2 of 4. Minor 6th slipped to Perfect 5th twice.',
    ],
  ])('says over the plate what the run came to: %s', (_, plate, line) => {
    const room = openRoom({ plate })
    room.setBeat('done')
    expect(heard()).toBe(line)
  })

  it('names the close by where it goes', () => {
    const close = (origin: Parameters<typeof setRoomOrigin>[0]): string => {
      setRoomOrigin(origin)
      const room = openRoom({ plate: () => ratingPlate() })
      room.setBeat('done')
      const name = screen.getByTestId('merc-close').getAttribute('aria-label')
      cleanup()
      return name ?? ''
    }
    expect(close({ kind: 'today' })).toBe('Done, back to Today')
    expect(close({ kind: 'station', faculty: 'shape' })).toBe(
      'Done, back to the station',
    )
    expect(close({ kind: 'bench' })).toBe('Done, back to the bench')
  })

  it("names its settings by the name on the drill's card, where it has one", () => {
    openRoom({}, { name: 'Home', cardName: 'Home, sung' })
    expect(screen.getByTestId('merc-help-open')).toHaveAccessibleName(
      'About Home, sung, and its settings',
    )
  })
})

describe("the line under the drill's name", () => {
  const mode = (own: Partial<StageRoom> | null, done = false): string[] => {
    const room = openRoom(own)
    if (done) room.setBeat('done')
    const words = said('merc-mode')
    cleanup()
    return words
  }

  it('says the run, and what the drill adds to it', () => {
    expect(mode({ run: () => 'practice' })).toEqual(['practice run'])
    expect(mode({ run: () => 'rated' })).toEqual(['rated run'])
    expect(mode({ run: () => 'rated', short: () => true })).toEqual([
      "today's short run",
    ])
    expect(mode({ run: () => 'sealed' })).toEqual(['sealed calibration'])
    expect(
      mode({ run: () => 'rated', modeNote: () => 'sung answers' }),
    ).toEqual(['rated run · sung answers'])
  })

  it('says a marked seal is sealed, and nothing else is', () => {
    const sealed = { run: () => 'sealed' as const }
    expect(mode({ ...sealed, plate: () => sealPlate() }, true)).toEqual([
      'Sealed',
    ])
    expect(
      mode(
        { ...sealed, plate: () => sealPlate({ markedIndex: undefined }) },
        true,
      ),
    ).toEqual(['sealed calibration'])
  })

  it("takes the drill's own word where the drill has no room of its own", () => {
    expect(mode(null)).toEqual(['practice'])
  })
})

describe("the run's line in English", () => {
  it('a staircase: its level, about how many are left, the way it came', () => {
    const line = { kind: 'threshold' as const, level: 'Gap 12.0¢', left: 8 }
    expect(runLine({ ...line, trace: trace(1, 0), turns: 0 })).toEqual([
      'Gap 12.0¢',
      'about 8 left',
    ])
    expect(runLine({ ...line, trace: trace(6, 1), turns: 1 })).toEqual([
      'Gap 12.0¢',
      'about 8 left',
      '[The staircase so far: 6 answers, 1 turn]',
    ])
    expect(runLine({ ...line, trace: trace(14, 0), turns: 0 })[2]).toBe(
      '[The staircase so far: 14 answers, 0 turns]',
    )
    expect(runLine({ ...line, trace: trace(14, 5), turns: 5 })[2]).toBe(
      '[The staircase so far: 14 answers, 5 turns]',
    )
  })

  it('a calibration: its track, and about how many are left', () => {
    expect(
      runLine({
        kind: 'calibration',
        track: 2,
        tracks: 3,
        left: 28,
        answered: 20,
      }),
    ).toEqual(['Track 2 of 3', 'about 28 left'])
  })

  it('a rated run: the round, the call or the chart, and the dots', () => {
    const line = { kind: 'rounds' as const, round: 3, total: 12, answered: 2 }
    expect(runLine(line)).toEqual(['Round 3 of 12', '[2 of 12 answered]'])
    expect(runLine({ ...line, noun: 'Call', extra: '100 BPM' })).toEqual([
      'Call 3 of 12',
      '[2 of 12 answered]',
      '100 BPM',
    ])
    expect(runLine({ ...line, noun: 'Chart' })[0]).toBe('Chart 3 of 12')
  })
})

describe('the pads in English', () => {
  it('say the pick and the answer once it is in', () => {
    const room = openRoom()
    room.setBeat('reveal')
    room.setTone('right')
    // The fifth lit alone: the pick, and the answer.
    expect(said('ear-stage-pads')).toEqual([
      '[Which interval was that?]',
      '[Perfect fourth]',
      'P4',
      'Perfect 4th',
      '[Perfect fifth. Your pick, and the answer]',
      'Your pick',
      'P5',
      'Perfect 5th',
    ])
  })

  it('are said by name: an ordinal in letters, a sign in words', () => {
    expect(spokenLabel('m2', 'Minor 2nd')).toBe('Minor second')
    expect(spokenLabel('P4')).toBe('P4')
    expect(spokenLabel('♭3', 'Me')).toBe('flat 3, Me')
    expect(spokenLabel('♯4', 'Fi')).toBe('sharp 4, Fi')
    expect(spokenLabel('V♭VII', '')).toBe('Vflat VII')
    expect(spokenLabel('Fa♯')).toBe('Fasharp')
    expect(spokenLabel('7', 'Dominant 7th')).toBe('Dominant seventh')
  })

  it("say under a sung answer's mic where the answer is", () => {
    const under = (
      mic: 'ready' | 'wait' | 'sing' | 'done',
      sub?: string,
    ): string[] => {
      openRoom(
        {},
        {
          console: () => (
            <MicPad
              mic={mic}
              level={() => 0}
              label="Done"
              sub={sub}
              onClick={() => undefined}
            />
          ),
        },
      )
      const words = wordsIn(
        screen.getByTestId('merc-mic').parentElement as HTMLElement,
      )
      cleanup()
      return words
    }
    expect(under('sing', 'or wait for silence to close it')).toEqual([
      '[Done, or wait for silence to close it]',
      'Your turn',
    ])
    expect(under('done')).toEqual(['[Done]', 'Closed'])
    expect(under('wait')).toEqual(['[Done]', 'Listen first'])
    expect(under('ready')).toEqual(['[Done]', 'Ready'])
  })
})

describe('the strip of a tapped or sung phrase', () => {
  /** What stands in a phrase's strip before its first note. The strip is the
   *  drill's; the room writes this in it, from its style or its stylesheet. */
  function emptyStrip(drillId: string): string {
    openRoom({}, { drillId })
    const controls = screen.getByTestId('ear-stage-pads')
      .parentElement as HTMLElement
    const inline = controls.style.getPropertyValue('--strip-empty')
    cleanup()
    if (inline !== '') return JSON.parse(inline) as string
    const css = readFileSync(
      join(process.cwd(), 'src/features/ear-lab/merc/room.module.css'),
      'utf8',
    )
    const words = [...css.matchAll(/content: '(Your [a-z]+)';/gu)].map(
      (match) => match[1],
    )
    return words[drillId.endsWith('bassline') ? 1 : 0]
  }

  it('says whose it is before the first note', () => {
    expect(emptyStrip('echo')).toBe('Your phrase')
    expect(emptyStrip('wild-echo')).toBe('Your phrase')
    expect(emptyStrip('bassline')).toBe('Your roots')
    expect(emptyStrip('wild-bassline')).toBe('Your roots')
  })
})

describe('the pinned row in English', () => {
  /** The row at a beat: its buttons, then what it says. */
  function row(
    beat: 'listen' | 'answer' | 'reveal',
    own: Partial<StageRoom> = {},
  ): string[] {
    const room = openRoom(own)
    room.setBeat(beat)
    const words = said('merc-pinned')
    cleanup()
    return words
  }

  it('says what is due, beat by beat', () => {
    expect(row('listen')).toEqual(['Hear it again', 'Listening'])
    expect(row('answer')).toEqual(['Hear it again', 'Your call'])
    expect(row('reveal')).toEqual(['Hear it again', 'Next in a moment'])
    expect(row('reveal', { parked: () => true })).toEqual([
      'Hear it again',
      'Next',
    ])
    expect(row('listen', { pinned: () => 'Playing 2 of 2' })).toEqual([
      'Hear it again',
      'Playing 2 of 2',
    ])
  })

  it('counts the replays still open, until the reveal', () => {
    const replay = { allowed: () => true, play: () => undefined, left: () => 1 }
    expect(row('answer', { replay })[0]).toBe('Hear it again · 1 left')
    expect(row('answer', { replay: { ...replay, left: () => 2 } })[0]).toBe(
      'Hear it again · 2 left',
    )
    expect(row('reveal', { replay })[0]).toBe('Hear it again')
  })

  it('says why a rated question and a sealed one play once', () => {
    const why = (run: 'rated' | 'sealed'): (string | null)[] => {
      openRoom({ run: () => run }).setBeat('answer')
      const lines = [...screen.getByTestId('merc-status').childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent)
      cleanup()
      return lines
    }
    expect(why('rated')).toEqual([
      'Rated runs play once.',
      'Replays open after you answer.',
    ])
    expect(why('sealed')).toEqual([
      'Calibration plays once.',
      'Replays open after you answer.',
    ])
  })

  it('names Compare by itself where the drill has no names for the two', () => {
    const room = openRoom({
      compare: {
        offered: () => true,
        allowed: () => true,
        play: () => undefined,
        names: () => null,
      },
    })
    room.setBeat('reveal')
    expect(screen.getByTestId('merc-compare')).toHaveAccessibleName('Compare')
    expect(heard()).toBe(
      'Which interval was that? Compare plays the two side by side.',
    )
  })
})

describe('the sheets over the room in English', () => {
  /** The "?" sheet of a drill, but for the latency check's own words, which
   *  are the microphone's. */
  function help(drillId: string): string[] {
    openRoom({}, { drillId, measures: 'Time, in clicks', description: 'Why.' })
    fireEvent.click(screen.getByTestId('merc-help-open'))
    const sheet = screen.getByTestId('merc-help').cloneNode(true) as HTMLElement
    sheet
      .querySelector('[aria-label="Microphone latency calibration"]')
      ?.remove()
    const words = wordsIn(sheet)
    cleanup()
    return words
  }

  it('"?": the instrument, the sound, and why there is no percent', () => {
    const sheet = help('leap')
    expect(sheet.slice(0, 8)).toEqual([
      'Leap',
      '[Close]',
      'The instrument',
      'Time, in clicks',
      'Why.',
      'Sound',
      '[Stage volume]',
      '70%',
    ])
    expect(sheet[8]).toBe('Why no percent')
    expect(sheet).toHaveLength(11)
  })

  it('"?" of a rhythm drill: the click, and the round trip of a tap', () => {
    const click = [
      'The click',
      'Wood',
      'a round woodblock, kind to earbuds',
      'Tick',
      'bright and sharp',
      'Soft',
      'low and gentle',
    ]
    expect(help('the-grid').slice(8, 16)).toEqual([...click, 'Why no percent'])
    expect(help('pulse').slice(8, 18)).toEqual([
      ...click,
      'Round trip',
      'Not measured yet: taps are taken raw.',
      'Why no percent',
    ])
    setMicLatencyMs(47.6)
    expect(help('chart').slice(15, 17)).toEqual([
      'Round trip',
      'Round trip 48 ms comes off every tap.',
    ])
  })

  it('Close mid-run: the question, and its two answers', () => {
    const room = openRoom()
    room.setBeat('answer')
    fireEvent.click(screen.getByTestId('merc-close'))
    expect(said('merc-exit')).toEqual([
      'End the run?',
      'You are two rounds in. Nothing from this run is kept, and Today stays as it was.',
      'End the run',
      'Keep going',
    ])
  })

  it('Close names what each run counts', () => {
    const asked = (line: ReturnType<StageRoom['line']>): string => {
      const room = openRoom({ line: () => line })
      room.setBeat('answer')
      fireEvent.click(screen.getByTestId('merc-close'))
      const body = said('merc-exit')[1].split('. ')[0]
      cleanup()
      return body
    }
    const rounds = { kind: 'rounds' as const, round: 7, total: 12, answered: 6 }
    expect(asked(rounds)).toBe('You are six rounds in')
    expect(asked({ ...rounds, noun: 'Call' })).toBe('You are six calls in')
    expect(asked({ ...rounds, noun: 'Chart' })).toBe('You are six charts in')
    expect(
      asked({ kind: 'threshold', level: '', left: 1, trace: [], turns: 4 }),
    ).toBe('You are four turns in')
    expect(
      asked({
        kind: 'calibration',
        track: 1,
        tracks: 3,
        left: 40,
        answered: 5,
      }),
    ).toBe('You are five questions in')
  })

  it('the sound taken away: what happened, and its two buttons', () => {
    const room = openRoom({ held: () => true })
    room.setBeat('listen')
    room.setSounding(true)
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'hidden',
    })
    fireEvent(document, new Event('visibilitychange'))
    Reflect.deleteProperty(document, 'visibilityState')
    const sheet = said('merc-sound-stopped')
    expect(sheet[0]).toBe('The sound stopped')
    expect(sheet.slice(-2)).toEqual(['End the run', 'Resume'])
  })

  it('a calibration, before it starts: its names to a screen reader', () => {
    openRoom(
      { ritual: true, run: () => 'sealed' },
      {
        drillId: 'hairline',
        console: () => (
          <PlayPad label="Begin" amber onClick={() => undefined} />
        ),
      },
    )
    const names = said('merc-calibration-before').filter((line) =>
      line.startsWith('['),
    )
    expect(names).toEqual(['[Close]', '[How calibration works]'])
  })
})
