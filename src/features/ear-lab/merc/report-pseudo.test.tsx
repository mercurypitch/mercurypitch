// ============================================================
// The Ear Report in another language
// ============================================================
//
// The page is opened in English in every state it has and turned to another
// language as it stands, so that a word read once, as it opened, would stay
// in English. The two languages ask two things.
//
//   - The pseudo-language accents and brackets what comes through the language
//     layer: a plain letter on the page is English left in the code, or a word
//     handed to a message as a value. None is left but the dates, which it
//     writes as English does, and a degree's syllable, which is data.
//   - Spanish calls the notes themselves Do, Re, Mi, so there a degree is its
//     number (src/lib/ear/degree-words.ts), on the map and in Merc's line. No
//     catalog is loaded here, so the sentences around it are as their messages
//     have them.
//
// The walk is held to the report's messages and to the directions' it draws
// on Contour's map: it has to come to each, and to each case of the ones that
// choose.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { bankMix, contour, DAY, daysAgo, home, NOW, reading, seal, } from '@/features/ear-lab/ear-record.fixture'
import { dateLabel } from '@/features/ear-lab/instruments'
import { REPORT_RANGES } from '@/features/ear-lab/report-data'
import { setAppLocale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { resetEarLabStore } from '@/stores/ear-lab-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import { HistoryChart } from './HistoryChart'
import { MercReport } from './MercReport'
import { sealsCaption } from './report-lines'

vi.mock('./report.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ EAR_REPORT: object }>()
  return {
    ...module,
    EAR_REPORT: noteAsked('i18n:ear-report', module.EAR_REPORT),
  }
})
vi.mock(
  '@/features/ear-lab/contour-directions.messages',
  async (importOriginal) => {
    const { noteAsked } = await import('@/tests/helpers/messages-asked')
    const module = await importOriginal<{ CONTOUR_DIRECTIONS: object }>()
    return {
      CONTOUR_DIRECTIONS: noteAsked(
        'i18n:ear-contour-directions',
        module.CONTOUR_DIRECTIONS,
      ),
    }
  },
)
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

const SYLLABLES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti']

/** What the pseudo-language leaves plain on this page. */
const PLAIN = [
  // The days of the records, the ends of the charts and their middles.
  ...Array.from({ length: 121 }, (_, days) => dateLabel(NOW - days * DAY)),
  ...SYLLABLES,
]

const report = (): JSX.Element => (
  <MercReport
    onBack={() => undefined}
    onNavigate={() => undefined}
    now={() => NOW}
  />
)

/** Each state of the page: what the record holds, and how far back. */
const SCENES: Record<string, { record?: () => void; range?: string }> = {
  'before anything is measured': {},
  'with mix-ups and no seal, two drills quiet': {
    record: () => {
      home(4, 3)
      bankMix('leap', 'leap:m3', 'leap:M3')
      reading('the-grid', 34)
    },
  },
  'after one seal, over four weeks that hold none': {
    record: () => daysAgo(40, () => seal(20)),
    range: '4w',
  },
  'with the Index up, both traces and all four maps': {
    record: () => {
      daysAgo(30, () => seal(20))
      daysAgo(2, () => seal(12))
      daysAgo(100, () => reading('the-grid', 31))
      daysAgo(20, () => reading('hairline', 9.4))
      daysAgo(4, () => reading('hairline', 16, 'calibration'))
      for (let i = 0; i < 3; i += 1) home(4, 3)
      bankMix('leap', 'leap:m3', 'leap:M3')
      bankMix('leap', 'leap:m3', 'leap:M3')
      bankMix('stack', 'stack:maj', 'stack:min')
      contour('same', 'up')
      contour('up', 'down')
    },
  },
  'with the Index down, one drill quiet': {
    record: () => {
      daysAgo(30, () => seal(12))
      daysAgo(2, () => seal(20))
      home(4, 3)
      bankMix('leap', 'leap:m3', 'leap:M3')
      bankMix('stack', 'stack:maj', 'stack:min')
    },
    range: 'all',
  },
  'with the Index level': {
    record: () => {
      daysAgo(30, () => seal(12))
      daysAgo(2, () => seal(12))
    },
  },
  // So near each other that the trace's axis ends at tenths of a cent.
  'with two readings of Hairline under a cent apart': {
    record: () => {
      daysAgo(9, () => reading('hairline', 9.4))
      reading('hairline', 8.8)
    },
  },
}

/** The charts the page has no record for, whole. */
const CHARTS: Record<string, readonly (readonly [number, number, boolean])[]> =
  {
    'one reading': [[9, 16, false]],
    'one seal': [[9, 16, true]],
    'two readings': [
      [2, 12, false],
      [30, 20, false],
    ],
    'two readings, one of them a seal': [
      [2, 12, true],
      [30, 20, false],
    ],
  }

const chart = (
  points: readonly (readonly [number, number, boolean])[],
  finer: boolean,
): JSX.Element => (
  <HistoryChart
    label={pseudoLocalize('Hairline')}
    points={points.map(([days, value, sealed]) => ({
      at: NOW - days * DAY,
      value,
      sealed,
    }))}
    from={NOW - 84 * DAY}
    to={NOW}
    format={(value) => `${value} ¢`}
    invert={finer}
  />
)

/** What each scene left in English, and how many lines it had. */
const walked = new Map<string, { left: string[]; lines: number[] }>()

/** Draw in English, turn to the pseudo-language, and read both. */
function walk(scene: string, draw: () => JSX.Element, then?: () => void): void {
  setAppLocale('en')
  const { container } = render(draw)
  then?.()
  const english = saidIn(container).length
  setAppLocale('en-XA')
  walked.set(scene, {
    left: plainIn(container, PLAIN),
    lines: [english, saidIn(container).length],
  })
  cleanup()
}

beforeAll(() => {
  vi.useFakeTimers()
  for (const [scene, { record, range }] of Object.entries(SCENES)) {
    localStorage.clear()
    resetEarLabStore()
    vi.setSystemTime(NOW)
    record?.()
    walk(scene, report, () => {
      if (range === undefined) return
      const button = document.querySelector(`[data-range="${range}"]`)
      fireEvent.click(button as Element)
    })
  }
  for (const [kind, points] of Object.entries(CHARTS)) {
    walk(`a chart that rises, ${kind}`, () => chart(points, false))
    walk(`a chart turned over, ${kind}`, () => chart(points, true))
  }
})

afterAll(() => {
  setAppLocale('en')
  vi.useRealTimers()
})

const NAMES = [
  ...Object.keys(SCENES),
  ...Object.keys(CHARTS).flatMap((kind) => [
    `a chart that rises, ${kind}`,
    `a chart turned over, ${kind}`,
  ]),
]

describe('the Ear Report in the pseudo-language', () => {
  it.each(NAMES)('leaves nothing in English: %s', (scene) => {
    const { left, lines } = walked.get(scene) ?? { left: [scene], lines: [] }
    expect(left).toEqual([])
    // As many lines as in English, and some.
    expect(lines[0]).toBeGreaterThan(3)
    expect(lines[1]).toBe(lines[0])
  })

  it.each(REPORT_RANGES.map((range) => range.id))(
    'says how many seals a range of %s holds, at every count',
    (range) => {
      setAppLocale('en-XA')
      const captions = Array.from({ length: 15 }, (_, count) =>
        sealsCaption(count, range),
      )
      expect(captions.filter((caption) => holdsPlain(caption))).toEqual([])
      expect(new Set(captions).size).toBe(15)
      // Digits past twelve only, where the count is handed to its sentence.
      expect(captions.map((caption) => /\d+/u.exec(caption)?.[0])).toEqual([
        ...Array.from({ length: 13 }, () => undefined),
        '13',
        '14',
      ])
    },
  )

  it('draws every message of the page but the one no screen shows', () => {
    // A range with nothing in it says so in the chart's place.
    expect(neverAsked('i18n:ear-report')).toEqual(['chartNothing'])
    expect(neverAsked('i18n:ear-contour-directions')).toEqual([])
  })
})

describe('the Ear Report where Do Re Mi name the notes', () => {
  it('writes a degree as its number, on the map and in what Merc says', () => {
    localStorage.clear()
    resetEarLabStore()
    vi.setSystemTime(NOW)
    for (let i = 0; i < 3; i += 1) home(4, 3)
    setAppLocale('en')
    const { container } = render(report)
    const map = container.querySelector('[data-plate="confusion-home"]')
    const line = screen.getByTestId('merc-report-line')
    const syllable = new RegExp(
      `(?<!\\p{L})(?:${SYLLABLES.join('|')})(?!\\p{L})`,
      'u',
    )
    expect(saidIn(map as Element).some((said) => syllable.test(said))).toBe(
      true,
    )

    setAppLocale('es')
    expect(saidIn(container).filter((said) => syllable.test(said))).toEqual([])
    const heads = map?.querySelectorAll('[role="columnheader"][aria-label]')
    expect([...(heads ?? [])].map((head) => head.textContent)).toEqual([
      ...['1', '2', '3', '4', '5', '6', '7'],
    ])
    expect(line.textContent).toMatch(/(?<!\d)4(?!\d).*(?<!\d)3(?!\d)/u)
    cleanup()
  })
})
