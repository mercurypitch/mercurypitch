// ============================================================
// Merc's bench in the pseudo-language
// ============================================================
//
// Every word of the Ear Lab's first screen comes through the language layer:
// its own (bench.messages.ts, mercury-index.messages.ts,
// ear-headline.messages.ts), and those it draws from the other modules of the
// Ear Lab. The bench is opened in English in every state it has, and the app
// turns to the pseudo-language with it open: a word read once, as it opened,
// would stay in English. What stays plain is the dates, which the
// pseudo-language writes as English does.
//
// The walk is held to the three modules: it has to come to each message of
// theirs, and to each case of the ones that choose.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { DAY, daysAgo, home, NOW, rated, reading, seal, } from '@/features/ear-lab/ear-record.fixture'
import type * as EarPathModule from '@/features/ear-lab/EarPath'
import { dateLabel } from '@/features/ear-lab/instruments'
import type { PathMilestone } from '@/lib/ear/path'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { markSprintSegmentDone, resetEarLabStore, todaysSprint, } from '@/stores/ear-lab-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { outsideMessages } from '@/tests/helpers/pseudo-sweep'
import { saidIn } from '@/tests/helpers/said-in'
import { Glass } from './Glass'
import { MercBench } from './MercBench'

const kept = vi.hoisted(() => ({ songs: 0, pathDone: false }))

vi.mock('./bench.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ EAR_BENCH: object }>()
  return { EAR_BENCH: noteAsked('i18n:ear-bench', module.EAR_BENCH) }
})
vi.mock('./mercury-index.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ MERCURY_INDEX: object }>()
  return {
    MERCURY_INDEX: noteAsked('i18n:ear-mercury-index', module.MERCURY_INDEX),
  }
})
vi.mock('@/features/ear-lab/ear-headline.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ EAR_HEADLINE: object }>()
  return { EAR_HEADLINE: noteAsked('i18n:ear-headline', module.EAR_HEADLINE) }
})
vi.mock('@/features/ear-lab/wild-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  fieldBookSessions: () =>
    Array.from({ length: kept.songs }, (_, i) => ({
      sessionId: `song-${i}`,
      title: String(i + 1),
    })),
}))
vi.mock('@/features/ear-lab/EarPath', async (importOriginal) => {
  const module = await importOriginal<typeof EarPathModule>()
  return {
    ...module,
    currentEarPath: (): PathMilestone[] =>
      module
        .currentEarPath()
        .map((milestone) =>
          kept.pathDone ? { ...milestone, lit: true } : milestone,
        ),
  }
})
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

/** The days and the month these records say. */
const DATES = [...[2, 30].map((days) => dateLabel(NOW - days * DAY)), 'October']

const bench = (): JSX.Element => <MercBench onNavigate={() => undefined} />

/** The first `runs` of today's three done. */
function doneToday(runs: number): void {
  for (const segment of todaysSprint().slice(0, runs)) {
    markSprintSegmentDone(segment.drillId)
  }
}

/** Each state of the bench: what the record holds, and what is on screen. */
const SCENES: Record<
  string,
  { record?: () => void; draw?: () => JSX.Element; then?: () => void }
> = {
  'nothing measured': {},
  'one drill answered, and no reading': {
    record: () => home(4, 4),
  },
  'a first reading, in cents': {
    record: () => reading('hairline', 9.4),
  },
  'a reading that has moved since October': {
    record: () => {
      daysAgo(30, () => reading('hairline', 22))
      reading('hairline', 1)
    },
  },
  'one seal': {
    record: () => daysAgo(2, () => seal(12)),
  },
  'two seals, every station measured, and a day that has begun': {
    record: () => {
      daysAgo(30, () => seal(20))
      daysAgo(2, () => seal(12))
      reading('hairline', 9.4)
      reading('the-grid', 34.2)
      rated('home', 3)
      for (const drill of ['leap', 'echo', 'stack']) rated(drill, 14)
      kept.songs = 3
      doneToday(1)
    },
  },
  'two of three done, and one song read': {
    record: () => {
      kept.songs = 1
      doneToday(2)
    },
  },
  'a day that is done': {
    record: () => doneToday(3),
  },
  'every orb of the path lit': {
    record: () => {
      kept.pathDone = true
    },
  },
  "the bench's own sheet": {
    then: () => fireEvent.click(screen.getByTestId('merc-bench-help')),
  },
  // Two marks the bench's glass never has together, or never without a day.
  'a glass with the seal before left faint': {
    draw: () => (
      <Glass
        sealed={251}
        sealedOn={dateLabel(NOW - 2 * DAY)}
        previous={243}
        estimate={260}
      />
    ),
  },
  'a glass whose seal has no day': {
    draw: () => <Glass sealed={251} estimate={null} />,
  },
}

/** What each scene left in English, how many lines it had, and what its six
 *  cards are called. */
const walked = new Map<
  string,
  { left: string[]; lines: number[]; cards: string[] }
>()

beforeAll(() => {
  vi.useFakeTimers()
  for (const [scene, { record, draw = bench, then }] of Object.entries(
    SCENES,
  )) {
    localStorage.clear()
    resetEarLabStore()
    Object.assign(kept, { songs: 0, pathDone: false })
    vi.setSystemTime(NOW)
    setAppLocale('en')
    record?.()
    render(draw)
    then?.()
    // The page and not the bench alone: its sheets stand beside it.
    const page = document.body
    const english = saidIn(page).length
    setAppLocale('en-XA')
    walked.set(scene, {
      left: plainIn(page, DATES),
      lines: [english, saidIn(page).length],
      cards: screen
        .queryAllByTestId('merc-station')
        .map((card) => card.getAttribute('aria-label') ?? ''),
    })
    cleanup()
  }
})

afterAll(() => {
  setAppLocale('en')
  vi.useRealTimers()
})

describe('the bench in the pseudo-language', () => {
  it.each(Object.keys(SCENES))('leaves nothing in English: %s', (scene) => {
    const { left, lines } = walked.get(scene) ?? { left: [scene], lines: [] }
    expect(left).toEqual([])
    // As many lines as in English, and some.
    expect(lines[0]).toBeGreaterThan(0)
    expect(lines[1]).toBe(lines[0])
  })

  // The line of a measured station is marks around the card's own words: with
  // no letter in it to find, it is held by its brackets.
  it('says a station in one message, measured or not', () => {
    const cards = [
      'nothing measured',
      'two seals, every station measured, and a day that has begun',
    ].flatMap((scene) => walked.get(scene)?.cards ?? [])
    expect(cards.map((name) => outsideMessages(name).trim())).toEqual(
      Array.from({ length: 12 }, () => ''),
    )
  })

  it.each(['i18n:ear-bench', 'i18n:ear-mercury-index', 'i18n:ear-headline'])(
    'draws every message of %s',
    (id) => {
      expect(neverAsked(id)).toEqual([])
    },
  )
})
