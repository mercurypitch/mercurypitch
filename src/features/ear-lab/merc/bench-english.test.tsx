// The bench in English, word for word: before anything is measured, on a day
// that has begun and on one that is done, with the card of every station; the
// two ways the Ear Path can stand; and what the glass says to a screen reader
// for each mark that can be on it.

import { cleanup, render, screen, within } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { daysAgo, NOW, rated, reading, seal, } from '@/features/ear-lab/ear-record.fixture'
import type * as EarPathModule from '@/features/ear-lab/EarPath'
import type { FacultyId } from '@/lib/ear/drills'
import type { PathMilestone } from '@/lib/ear/path'
import { resetQuizOffer } from '@/lib/ear/quiz-offer'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { markSprintSegmentDone, resetEarLabStore, todaysSprint, } from '@/stores/ear-lab-store'
import { saidIn } from '@/tests/helpers/said-in'
import { wordsIn } from '@/tests/helpers/words-in'
import type { GlassProps } from './Glass'
import { Glass } from './Glass'
import { MercBench } from './MercBench'

const kept = vi.hoisted(() => ({ songs: 0, pathDone: false }))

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

beforeEach(() => {
  localStorage.clear()
  resetQuizOffer()
  resetEarLabStore()
  kept.songs = 0
  kept.pathDone = false
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function open(): HTMLElement {
  render(() => <MercBench onNavigate={() => undefined} />)
  return screen.getByTestId('merc-bench')
}

const today = (): string[] => wordsIn(screen.getByTestId('merc-today'))

function card(faculty: FacultyId): string[] {
  const found = screen
    .getAllByTestId('merc-station')
    .find((entry) => entry.dataset.faculty === faculty)
  if (found === undefined) throw new Error(`no ${faculty} card on the bench`)
  return wordsIn(found)
}

/** Two seals a month apart, and practice on every station but Wild. */
function measured(): void {
  daysAgo(30, () => seal(20))
  daysAgo(2, () => seal(12))
  reading('hairline', 9.4)
  reading('the-grid', 34.2)
  rated('home', 3)
  rated('leap', 14)
  rated('echo', 14)
  rated('stack', 14)
}

describe('the bench, in English', () => {
  it('keeps the length of a drill of the day on one line', () => {
    open()
    const rows = screen.getAllByTestId('merc-today-row')
    expect(rows.map((row) => row.lastElementChild?.textContent)).toEqual([
      'Which tone is higher · 4\u00a0turns',
      'Name the degree · 8\u00a0rounds',
      'Name the interval · 8\u00a0rounds',
    ])
  })

  it('keeps a reading on one line with its unit, in today and on its card', () => {
    // A first day begins with Hairline.
    markSprintSegmentDone(todaysSprint()[0].drillId)
    reading('hairline', 9.4)
    expect(saidIn(open()).filter((line) => line.includes('¢'))).toEqual([
      '9.4\u00a0¢',
      'name: Resolution: Hairline, Beat Hunt. 9.4\u00a0¢, practice. lower is finer.',
      '9.4\u00a0¢',
    ])
  })

  it('names the drill on its start button, and beside or under it how long', () => {
    open()
    const start = screen.getByTestId('merc-today-start')
    // The dot between the two is the stylesheet's (room-look.test.ts).
    expect([...start.children].slice(1).map((p) => p.textContent)).toEqual([
      'Start with Hairline',
      'about a minute',
    ])
  })

  it('before anything is measured', () => {
    expect(wordsIn(open())).toEqual([
      'Ear Lab',
      '[About the bench, and why there is no percent]',
      "New here? Start with today's three.",
      'Mercury Index',
      'Not sealed',
      'No readings yet.',
      "Today's three make the first.",
      '[The glass, unmarked: no Mercury Index yet]',
      'Unmarked',
      '200',
      '250',
      '300',
      'Calibrate',
      'A sealed calibration marks the glass: your Mercury Index.',
      'Today',
      '0 of 3 · about 3 min',
      '1st day at the bench',
      'Hairline',
      'Which tone is higher · 4 turns',
      'Home',
      'Name the degree · 8 rounds',
      'Leap',
      'Name the interval · 8 rounds',
      'Start with Hairline',
      'about a minute',
      'How sharp is your ear?',
      'Ear Quiz · about 3 min',
      '[Close the Ear Quiz offer]',
      'Stations',
      '19 instruments',
      '[Resolution: Hairline, Beat Hunt. Unmeasured.]',
      'Resolution',
      'Hairline + 1',
      'Unmeasured',
      'lower is finer',
      '[Function: Home, Gravity, The Pull. Unmeasured.]',
      'Function',
      'Home + 2',
      'Unmeasured',
      'higher is stronger',
      '[Shape: Leap, Contour, Echo, Span. Unmeasured.]',
      'Shape',
      'Leap + 3',
      'Unmeasured',
      'higher is stronger',
      '[Color: Stack, Cadence, Bassline, The desk. Unmeasured.]',
      'Color',
      'Stack + 3',
      'Unmeasured',
      'higher is stronger',
      '[Time: The Grid, Drift, Pulse, The Chart, Subdivide. Unmeasured.]',
      'Time',
      'The Grid + 4',
      'Unmeasured',
      'lower is finer',
      '[Wild: the Field Book. No songs yet.]',
      'Wild',
      'The Field Book',
      'No songs yet',
      'rated per song',
      'The Ear Path',
      '0 of 11 lit',
      'Next milestone: First reading. Any instrument, any run.',
      'Ear Report',
      'Which sounds your ear mixes up, and how each faculty has moved.',
    ])
    expect(
      screen.getByAltText('Merc on the desk, pointing down at Today'),
    ).toHaveAttribute('src')
  })

  it('on a day that has begun, with every station measured', () => {
    measured()
    markSprintSegmentDone(todaysSprint()[0].drillId)
    kept.songs = 3
    expect(wordsIn(open())).toEqual([
      'Ear Lab',
      '[About the bench, and why there is no percent]',
      'Two left. Contour next?',
      'Mercury Index',
      'Sealed',
      'Index 465.',
      '465',
      '+197',
      'In October it was 268.',
      '[The glass: sealed index 465 on Nov 1, practice estimate 497, on a scale from 450 to 550]',
      '450',
      '500',
      '550',
      'Calibrate',
      'Sealed Nov 1 · practice estimate 497, not marked',
      'Today',
      '1 of 3 done',
      '1st day at the bench',
      'Done:',
      'Home',
      '1277 · settling',
      'Contour',
      'Up, down or level · 8 rounds',
      'Leap',
      'Name the interval · 8 rounds',
      'Start Contour',
      'short run',
      'Stations',
      '19 instruments',
      '[Resolution: Hairline, Beat Hunt. 9.4\u00a0¢, practice. lower is finer.]',
      'Resolution',
      'Hairline + 1',
      '9.4 ¢',
      'practice',
      'lower is finer',
      '[Function: Home, Gravity, The Pull. 1277, settling. higher is stronger.]',
      'Function',
      'Home + 2',
      '1277',
      'settling',
      'higher is stronger',
      '[Shape: Leap, Contour, Echo, Span. 1477, from 2 drills. higher is stronger.]',
      'Shape',
      'Leap + 3',
      '1477',
      'from 2 drills',
      'higher is stronger',
      '[Color: Stack, Cadence, Bassline, The desk. 1477, from Stack. higher is stronger.]',
      'Color',
      'Stack + 3',
      '1477',
      'from Stack',
      'higher is stronger',
      '[Time: The Grid, Drift, Pulse, The Chart, Subdivide. 34\u00a0ms, practice. lower is finer.]',
      'Time',
      'The Grid + 4',
      '34 ms',
      'practice',
      'lower is finer',
      '[Wild: the Field Book. 3 songs read.]',
      'Wild',
      'The Field Book',
      '3 songs read',
      'rated per song',
      'The Ear Path',
      '4 of 11 lit',
      'Next milestone: Function sealed. A seal carrying a Function reading.',
      'Ear Report',
      'Which sounds your ear mixes up, and how each faculty has moved.',
    ])
  })

  it("Today counts the runs done, and what each one's row reads after it", () => {
    const [first, second, third] = todaysSprint().map((run) => run.drillId)
    expect([first, second, third]).toEqual(['hairline', 'home', 'leap'])
    reading('hairline', 9.4)
    rated('home', 14)
    markSprintSegmentDone(first)
    markSprintSegmentDone(second)
    open()
    expect(today()).toEqual([
      'Today',
      '2 of 3 done',
      '1st day at the bench',
      'Done:',
      'Hairline',
      '9.4 ¢',
      'Done:',
      'Home',
      '1477',
      'Leap',
      'Name the interval · 8 rounds',
      'Start Leap',
      'short run',
    ])
    cleanup()

    markSprintSegmentDone(third)
    open()
    expect(today()).toEqual([
      'Today',
      '3 of 3 done',
      '1st day at the bench',
      'Done:',
      'Hairline',
      '9.4 ¢',
      'Done:',
      'Home',
      '1477',
      'Done:',
      'Leap',
      // Marked done and never answered: the row still says its task.
      'Name the interval · 8 rounds',
      'All three done. See the day',
    ])
  })

  it('says what was sealed, or that nothing is, beside its first reading', () => {
    daysAgo(2, () => seal(12))
    open()
    expect(screen.getByTestId('merc-index-badge').textContent).toBe('Sealed')
    expect(screen.getByTestId('ear-bench-title').textContent).toBe(
      'Index 465.465',
    )
    expect(screen.getByText('Sealed Nov 1.').tagName).toBe('P')
    cleanup()

    resetEarLabStore()
    reading('hairline', 9.4)
    open()
    expect(screen.getByTestId('merc-index-badge').textContent).toBe(
      'Not sealed',
    )
    expect(screen.getByTestId('ear-bench-title').textContent).toBe('9 cents.')
    expect(
      screen.getByText('Run a calibration to mark the glass.').tagName,
    ).toBe('P')
  })

  it('names the next milestone, and says when there is none left', () => {
    kept.pathDone = true
    const path = within(open())
      .getByRole('heading', { name: 'The Ear Path' })
      .closest('section')
    if (path === null) throw new Error('the Ear Path has no section')
    expect(wordsIn(path)).toEqual([
      'The Ear Path',
      '11 of 11 lit',
      'Every orb on the path is lit.',
    ])
  })

  it('reads a station measured by a seal, and one song read', () => {
    daysAgo(2, () => seal(12))
    daysAgo(2, () => reading('hairline', 12, 'calibration'))
    kept.songs = 1
    open()
    expect(card('resolution')).toEqual([
      '[Resolution: Hairline, Beat Hunt. 12.0\u00a0¢, sealed. lower is finer.]',
      'Resolution',
      'Hairline + 1',
      '12.0 ¢',
      'sealed',
      'lower is finer',
    ])
    expect(card('wild')[0]).toBe('[Wild: the Field Book. 1 song read.]')
  })
})

describe('the glass, to a screen reader', () => {
  function said(marks: Partial<GlassProps>): string | null {
    render(() => (
      <Glass
        sealed={marks.sealed ?? null}
        sealedOn={marks.sealedOn}
        estimate={marks.estimate ?? null}
        previous={marks.previous}
      />
    ))
    const name = screen.getByRole('img').getAttribute('aria-label')
    cleanup()
    return name
  }

  it('says that nothing marks it', () => {
    expect(said({})).toBe('The glass, unmarked: no Mercury Index yet')
  })

  it('says each mark on it and the ends of its scale', () => {
    expect(said({ sealed: 243, sealedOn: 'Oct 21' })).toBe(
      'The glass: sealed index 243 on Oct 21, on a scale from 200 to 300',
    )
    expect(said({ sealed: 243, sealedOn: null })).toBe(
      'The glass: sealed index 243, on a scale from 200 to 300',
    )
    expect(said({ estimate: 251 })).toBe(
      'The glass: not yet sealed, practice estimate 251, on a scale from 200 to 300',
    )
    expect(said({ sealed: 243, sealedOn: 'Oct 21', estimate: 251 })).toBe(
      'The glass: sealed index 243 on Oct 21, practice estimate 251, on a scale from 200 to 300',
    )
    expect(said({ sealed: 243, previous: 212 })).toBe(
      'The glass: sealed index 243, the old mark at 212 left faint, on a scale from 200 to 300',
    )
    expect(
      said({
        sealed: 243,
        sealedOn: 'Oct 21',
        previous: 212,
        estimate: 251,
      }),
    ).toBe(
      'The glass: sealed index 243 on Oct 21, the old mark at 212 left faint, practice estimate 251, on a scale from 200 to 300',
    )
  })
})
