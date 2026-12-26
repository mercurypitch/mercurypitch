// The Ear Report in English, word for word: the page before anything is
// measured and with everything on it, each card's words and what a screen
// reader says of its chart and its map, a count said in words at every count
// it has a word for and past the last, and the rows of drills with nothing to
// show, for one drill, for two and for three.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bankMix, contour, DAY, daysAgo, home, NOW, reading, seal, } from '@/features/ear-lab/ear-record.fixture'
import { dateLabel } from '@/features/ear-lab/instruments'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { resetEarLabStore } from '@/stores/ear-lab-store'
import { wordsIn } from '@/tests/helpers/words-in'
import { HistoryChart } from './HistoryChart'
import { MercReport } from './MercReport'
import { sealsCaption, timesWord } from './report-lines'

// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** The day `days` days before the report is read: "Oct 4". */
const on = (days: number): string => dateLabel(NOW - days * DAY)

function open(): void {
  render(() => (
    <MercReport
      onBack={() => undefined}
      onNavigate={() => undefined}
      now={() => NOW}
    />
  ))
}

function plate(id: string): HTMLElement {
  const el = screen
    .getByTestId('merc-report-screen')
    .querySelector<HTMLElement>(`[data-plate="${id}"]`)
  if (el === null) throw new Error(`no plate ${id} on the report`)
  return el
}

/** What a map's cells say, in their order, left without their numbers. */
const cells = (id: string): (string | null)[] =>
  [...plate(id).querySelectorAll('[role="cell"]')].map((cell) =>
    cell.getAttribute('aria-label'),
  )

/** The words of a row in bold: the names in it. */
const bold = (el: Element): (string | null)[] =>
  [...el.querySelectorAll('b')].map((name) => name.textContent)

const quiet = (which: 'moved' | 'mixups'): HTMLElement =>
  screen.getByTestId(`merc-report-quiet-${which}`)

describe('the Ear Report before anything is measured', () => {
  it('says what each part will hold, and how to start', () => {
    open()
    expect(wordsIn(screen.getByTestId('merc-report-screen'))).toEqual([
      '[Back to the Ear Lab]',
      'Ear Report',
      'What moved, and what your ear mixes up',
      'Nothing sealed yet. One calibration and this page starts to draw.',
      '[Range of the traces]',
      '4 weeks',
      '12 weeks',
      'All',
      'Mercury Index',
      'Not sealed',
      'No seal yet',
      'The mercury moves only when a calibration says so: about 50 questions, about three minutes.',
      'Calibrate',
      'What moved',
      "Each instrument's threshold over the range.",
      'Hairline and The Grid have no readings yet. Their first run draws the first mark.',
      'What your ear mixes up',
      'Down the side what played, across the top what you answered.',
      'No mix-ups yet. Play Home, Leap, Stack or Contour and their maps fill in.',
      'Bright marks are sealed calibrations; the dashed line is practice. The range moves the traces. Mix-ups count for all time.',
    ])
    expect(bold(quiet('moved'))).toEqual(['Hairline', 'The Grid'])
    expect(bold(quiet('mixups'))).toEqual([])
  })
})

describe("the report's cards", () => {
  it('the Index says its seal, and the one before it', () => {
    daysAgo(30, () => seal(20))
    open()
    expect(wordsIn(plate('index'))).toEqual([
      'Mercury Index',
      'Sealed',
      '268',
      `Sealed ${on(30)}.`,
      `[The Mercury Index: 268 on ${on(30)}, 1 sealed; higher is better.]`,
      '400',
      '200',
      on(84),
      on(42),
      on(0),
      'One seal in twelve weeks. Only a calibration moves it.',
    ])
    cleanup()

    daysAgo(2, () => seal(12))
    open()
    expect(wordsIn(plate('index'))).toEqual([
      'Mercury Index',
      'Sealed',
      '465',
      '+197',
      `Sealed ${on(2)}. On ${on(30)} it was 268.`,
      `[The Mercury Index: from 268 on ${on(30)} to 465 on ${on(2)}, 2 sealed; higher is better.]`,
      '500',
      '200',
      on(84),
      on(42),
      on(0),
      'Two seals in twelve weeks. Only a calibration moves it.',
    ])
  })

  it('a trace says its reading, its best and which way is finer', () => {
    daysAgo(100, () => reading('the-grid', 31))
    daysAgo(20, () => reading('hairline', 9.4))
    daysAgo(4, () => reading('hairline', 16))
    open()
    expect(wordsIn(plate('trace-hairline'))).toEqual([
      '[Hairline]',
      'Hairline',
      'Resolution',
      '16.0',
      '¢',
      'best 9.4 ¢',
      `[Hairline: from 9.4\u00a0¢ on ${on(20)} to 16.0\u00a0¢ on ${on(4)}; drawn so rising means finer.]`,
      '8 ¢',
      '17 ¢',
      on(84),
      on(42),
      on(0),
      'Lower is finer, so the line climbs as you sharpen.',
    ])
    expect(wordsIn(plate('trace-the-grid'))).toEqual([
      '[The Grid]',
      'The Grid',
      'Time',
      '31',
      'ms',
      'best 31 ms',
      'Nothing in this range.',
      'Lower is finer, so the line climbs as you sharpen.',
    ])
  })

  it('a small map says every cell, and what slips most', () => {
    contour('same', 'up')
    contour('up', 'down')
    contour('up', 'down')
    open()
    expect(wordsIn(plate('confusion-contour'))).toEqual([
      '[Contour]',
      'Contour',
      'Shape · which way it went',
      '[Contour: down the side what played, across the top what you answered]',
      'What played',
      '[Up]',
      'Up',
      '[Down]',
      'Down',
      '[Same]',
      'Same',
      '[Up]',
      'Up',
      '[Up answered as Up: never]',
      '[Up answered as Down: twice]',
      '2',
      '[Up answered as Same: never]',
      '[Down]',
      'Down',
      '[Down answered as Up: never]',
      '[Down answered as Down: never]',
      '[Down answered as Same: never]',
      '[Same]',
      'Same',
      '[Same answered as Up: once]',
      '1',
      '[Same answered as Down: never]',
      '[Same answered as Same: never]',
      '[Contour: what slips most]',
      'You answer Up as Down',
      'twice',
      'You answer Same as Up',
      'once',
    ])
    expect(bold(plate('confusion-contour'))).toEqual([
      'Up',
      'Down',
      'Same',
      'Up',
    ])
  })

  it('a map of items names the right answers, and a wide bank only its mix-ups', () => {
    for (let i = 0; i < 3; i += 1) home(4, 3)
    bankMix('leap', 'leap:m3', 'leap:M3')
    bankMix('stack', 'stack:sus4', 'stack:dom7')
    open()
    expect(wordsIn(plate('confusion-home')).slice(0, 5)).toEqual([
      '[Home]',
      'Home',
      'Function · what you answer as what',
      '[Home: down the side what played, across the top what you answered]',
      'What played',
    ])
    expect(cells('confusion-home').slice(21, 28)).toEqual([
      'Fa answered as Do: never',
      'Fa answered as Re: never',
      'Fa answered as Mi: 3 times',
      'Fa: the right answer',
      'Fa answered as Sol: never',
      'Fa answered as La: never',
      'Fa answered as Ti: never',
    ])
    expect(wordsIn(plate('confusion-leap'))).toEqual([
      '[Leap]',
      'Leap',
      'Shape · what you answer as what',
      'Only the ones with a mix-up.',
      '[Leap: down the side what played, across the top what you answered]',
      'What played',
      '[Minor 3rd]',
      'm3',
      '[Major 3rd]',
      'M3',
      '[Minor 3rd]',
      'm3',
      '[Minor 3rd: the right answer]',
      '[Minor 3rd answered as Major 3rd: once]',
      '1',
      '[Major 3rd]',
      'M3',
      '[Major 3rd answered as Minor 3rd: never]',
      '[Major 3rd: the right answer]',
      '[Leap: what slips most]',
      'You answer Minor 3rd as Major 3rd',
      'once',
    ])
    expect(cells('confusion-stack').at(-7)).toBe(
      'Suspended 4th answered as Dominant 7th: once',
    )
  })
})

describe('a count in the report', () => {
  const COUNTED = [
    'No seals',
    'One seal',
    'Two seals',
    'Three seals',
    'Four seals',
    'Five seals',
    'Six seals',
    'Seven seals',
    'Eight seals',
    'Nine seals',
    'Ten seals',
    'Eleven seals',
    'Twelve seals',
    '13 seals',
    '14 seals',
  ]

  it.each([
    ['4w', 'in four weeks', 'in the last four weeks'],
    ['12w', 'in twelve weeks', 'in the last twelve weeks'],
    ['all', 'so far', 'yet'],
  ] as const)(
    'the seals over %s are words to twelve, then digits',
    (range, some, none) => {
      expect(COUNTED.map((_, count) => sealsCaption(count, range))).toEqual(
        COUNTED.map(
          (seals, count) =>
            `${seals} ${count === 0 ? none : some}. Only a calibration moves it.`,
        ),
      )
    },
  )

  it('a slip is once, twice, then a number of times', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 31].map(timesWord)).toEqual([
      'once',
      'twice',
      '3 times',
      '4 times',
      '11 times',
      '12 times',
      '13 times',
      '31 times',
    ])
  })
})

describe('a chart, to a screen reader', () => {
  /** The summary of a chart of these readings: its days ago, its value and
   *  whether it was sealed. */
  function summary(
    points: readonly (readonly [number, number, boolean])[],
    finer: boolean,
  ): string | null {
    render(() => (
      <HistoryChart
        label="Hairline"
        points={points.map(([days, value, sealed]) => ({
          at: NOW - days * DAY,
          value,
          sealed,
        }))}
        from={NOW - 84 * DAY}
        to={NOW}
        format={(value) => `${value}\u00a0¢`}
        invert={finer}
      />
    ))
    const said = screen.getByTestId('report-trace').getAttribute('aria-label')
    cleanup()
    return said
  }

  it('says when it holds nothing', () => {
    expect(summary([], true)).toBe('Hairline: nothing in this range.')
    expect(summary([], false)).toBe('Hairline: nothing in this range.')
  })

  it.each([
    [true, 'drawn so rising means finer'],
    [false, 'higher is better'],
  ])('says its ends and its seals, and which way is up (%s)', (finer, how) => {
    expect(summary([[9, 16, false]], finer)).toBe(
      `Hairline: 16\u00a0¢ on ${on(9)}; ${how}.`,
    )
    expect(summary([[9, 16, true]], finer)).toBe(
      `Hairline: 16\u00a0¢ on ${on(9)}, 1 sealed; ${how}.`,
    )
    expect(
      summary(
        [
          [2, 12, false],
          [30, 20, false],
        ],
        finer,
      ),
    ).toBe(
      `Hairline: from 20\u00a0¢ on ${on(30)} to 12\u00a0¢ on ${on(2)}; ${how}.`,
    )
    expect(
      summary(
        [
          [2, 12, true],
          [9, 14, false],
          [30, 20, false],
        ],
        finer,
      ),
    ).toBe(
      `Hairline: from 20\u00a0¢ on ${on(30)} to 12\u00a0¢ on ${on(2)}, 1 sealed; ${how}.`,
    )
    expect(
      summary(
        [
          [2, 12, true],
          [9, 14, true],
          [30, 20, true],
        ],
        finer,
      ),
    ).toBe(
      `Hairline: from 20\u00a0¢ on ${on(30)} to 12\u00a0¢ on ${on(2)}, 3 sealed; ${how}.`,
    )
  })
})

describe('the drills with nothing to show', () => {
  it('are named together, two and then one', () => {
    home(4, 3)
    bankMix('leap', 'leap:m3', 'leap:M3')
    reading('the-grid', 34)
    open()
    expect(quiet('mixups').textContent).toBe(
      'Stack and Contour have no mix-ups yet. Their maps fill in at the first one.',
    )
    expect(bold(quiet('mixups'))).toEqual(['Stack', 'Contour'])
    expect(quiet('moved').textContent).toBe(
      'Hairline has no readings yet. Its first run draws the first mark.',
    )
    expect(bold(quiet('moved'))).toEqual(['Hairline'])
    cleanup()

    bankMix('stack', 'stack:maj', 'stack:min')
    open()
    expect(quiet('mixups').textContent).toBe(
      'Contour has no mix-ups yet. Its map fills in at the first one.',
    )
    expect(bold(quiet('mixups'))).toEqual(['Contour'])
  })

  it('are three, joined as a list', () => {
    home(4, 3)
    open()
    expect(quiet('mixups').textContent).toBe(
      'Leap, Stack and Contour have no mix-ups yet. Their maps fill in at the first one.',
    )
    expect(bold(quiet('mixups'))).toEqual(['Leap', 'Stack', 'Contour'])
  })
})

describe('the range of the report', () => {
  it('moves the caption under the Index', () => {
    daysAgo(120, () => seal(30))
    daysAgo(30, () => seal(20))
    open()
    const caption = (name: string): string | null => {
      fireEvent.click(screen.getByRole('button', { name }))
      return screen.getByTestId('merc-report-seals').textContent
    }
    expect(caption('4 weeks')).toBe(
      'No seals in the last four weeks. Only a calibration moves it.',
    )
    expect(caption('12 weeks')).toBe(
      'One seal in twelve weeks. Only a calibration moves it.',
    )
    expect(caption('All')).toBe(
      'Two seals so far. Only a calibration moves it.',
    )
  })
})
