// The day's close in English, word for word: the head, what each of
// today's three moved in every way it can have, the Ear Path's count and
// its line, on a phone the reminder, and the ways out.

import { cleanup, render, screen, within } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PathMilestone, PathSnapshot } from '@/lib/ear/path'
import { earPath } from '@/lib/ear/path'
import type { SprintSegment } from '@/lib/ear/sprint'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import type { NativeDeviceApi, NativeReminders, } from '@/stores/native-shell-store'
import { registerNativeDevice } from '@/stores/native-shell-store'
import type { TodayMove } from './session'
import { recordTodayMove } from './session'
import { TodayDone } from './TodayDone'

const kept = vi.hoisted(() => ({ days: 1, day: 0 }))

vi.mock('@/stores/ear-lab-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  earToday: (): string => `day ${kept.day}`,
  todaysSprint: (): SprintSegment[] => [
    {
      kind: 'threshold',
      drillId: 'hairline',
      reason: 'weakest',
      reversals: 4,
    },
    {
      kind: 'identification',
      drillId: 'home',
      reason: 'unmeasured',
      rounds: 8,
    },
    {
      kind: 'identification',
      drillId: 'stack',
      reason: 'rotation',
      rounds: 8,
    },
  ],
  sprintHistory: (): string[] =>
    Array.from({ length: kept.days }, (_, i) => String(i)),
}))
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

const releases: Array<() => void> = []

// The moves are kept by the day: each test has a day of its own.
beforeEach(() => {
  kept.day += 1
  kept.days = 1
})

afterEach(() => {
  cleanup()
  for (const release of releases.splice(0)) release()
})

const DARK: PathSnapshot = {
  attempted: new Set<string>(),
  seals: [],
  regulationDays: 0,
}

function close(
  milestones: readonly PathMilestone[] = earPath(DARK),
  litAtOpen: readonly string[] = [],
): HTMLElement {
  render(() => (
    <TodayDone
      milestones={milestones}
      litAtOpen={litAtOpen}
      onReport={() => undefined}
      onClose={() => undefined}
    />
  ))
  return screen.getByTestId('merc-today-done')
}

/** The day's three rows, each as one line. */
function rows(root: HTMLElement): Array<string | null> {
  const card = within(root).getByRole('region', { name: 'What moved today' })
  return [...card.children].map((row) => row.textContent)
}

/** What the close says under the orbs. */
function pathLine(root: HTMLElement): string | null | undefined {
  return within(root).getByRole('region', { name: 'The Ear Path' })
    .lastElementChild?.textContent
}

/** What a run moved today. */
function moved(
  drillId: string,
  before: string | null,
  after: string,
  caption: TodayMove['caption'],
): void {
  const move: TodayMove = { drillId, before, after, caption }
  recordTodayMove(`day ${kept.day}`, move)
}

describe("the day's close, in English", () => {
  it('says the day is done, whole', () => {
    moved('hairline', '11.2 ¢', '9.4 ¢', 'provisional')
    moved('home', null, '1184', 'rating, settling')
    moved('stack', '1190', '1203', 'rating')
    kept.days = 6
    const root = close()

    expect(root.textContent).toBe(
      [
        'Three readings in. Same time tomorrow?',
        'All three done.',
        '6th day at the bench',
        'HairlineResolution · provisional11.2\u00a0¢ to 9.4\u00a0¢',
        'HomeFunction · first reading1184',
        'StackColor · rating1190 to 1203',
        'The Ear Path0 of 11 lit',
        'Next on the path: First reading.',
        'Ear Report',
        'Which sounds your ear mixes up, and how each faculty has moved.',
        'Done',
      ].join(''),
    )
    expect(root).toHaveAccessibleName('All three done.')
    expect(
      within(root)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Close, back to the Ear Lab', null, null])
    expect(
      within(root)
        .getAllByRole('button')
        .slice(1)
        .map((button) => button.textContent),
    ).toEqual(['Ear Report', 'Done'])
    expect(
      within(root)
        .getAllByRole('region')
        .map((region) => region.getAttribute('aria-label')),
    ).toEqual(['What moved today', 'The Ear Path'])
  })

  it('says each row that moved nothing it noted is done', () => {
    expect(rows(close())).toEqual([
      'HairlineResolutiondone',
      'HomeFunctiondone',
      'StackColordone',
    ])
  })

  it('says a move in each of its four captions', () => {
    for (const caption of [
      'practice',
      'provisional',
      'rating',
      'rating, settling',
    ] as const) {
      moved('hairline', '11.2 ¢', '9.4 ¢', caption)
      expect(rows(close())[0]).toBe(
        `HairlineResolution · ${caption}11.2\u00a0¢ to 9.4\u00a0¢`,
      )
      cleanup()
    }
  })

  it('counts its days from the first', () => {
    kept.days = 0
    expect(close().textContent).toContain('1st day at the bench')
  })

  it('names the orb the day lit, at each place on the path', () => {
    const lines = earPath(DARK).map((_, i, all) => {
      const milestones = all.map((milestone, at) => ({
        ...milestone,
        lit: at <= i,
      }))
      const before = all.slice(0, i).map((milestone) => milestone.id)
      const root = close(milestones, before)
      const said = [
        root.querySelector('h2')?.nextElementSibling?.textContent,
        pathLine(root),
      ]
      cleanup()
      return said
    })
    expect(lines).toEqual([
      ['1 of 11 lit', 'First orb lit: First reading.'],
      ['2 of 11 lit', 'Second orb lit: First seal.'],
      ['3 of 11 lit', 'Third orb lit: Resolution sealed.'],
      ['4 of 11 lit', 'Fourth orb lit: Function sealed.'],
      ['5 of 11 lit', 'Fifth orb lit: Shape sealed.'],
      ['6 of 11 lit', 'Sixth orb lit: Color sealed.'],
      ['7 of 11 lit', 'Seventh orb lit: Time sealed.'],
      ['8 of 11 lit', 'Eighth orb lit: First rhythm take.'],
      ['9 of 11 lit', 'Ninth orb lit: First page of the Field Book.'],
      ['10 of 11 lit', 'Tenth orb lit: First desk reading.'],
      ['11 of 11 lit', 'Eleventh orb lit: Thirty days of regulation.'],
    ])
  })

  it('names the next orb when the day lit none, and says so once all are', () => {
    const all = earPath(DARK)
    const first = all.map((milestone, at) => ({ ...milestone, lit: at === 0 }))
    expect(pathLine(close(first, ['first-reading']))).toBe(
      'Next on the path: First seal.',
    )
    cleanup()
    const lit = all.map((milestone) => ({ ...milestone, lit: true }))
    const ids = all.map((milestone) => milestone.id)
    expect(pathLine(close(lit, ids))).toBe('Every orb on the path is lit.')
  })

  it('offers the reminder on a phone that can set one', () => {
    const reminders = {
      permission: vi.fn(async () => 'granted' as const),
      ask: vi.fn(async () => 'granted' as const),
      schedule: vi.fn(async () => true),
      cancel: vi.fn(async () => true),
    } satisfies NativeReminders
    releases.push(
      registerNativeDevice({ reminders } as unknown as NativeDeviceApi),
    )
    const toggle = within(close()).getByRole('switch')
    expect(toggle.textContent).toBe('Remind me tomorrow at 8:30')
    expect(toggle.getAttribute('aria-label')).toBe('Remind me tomorrow at 8:30')
  })
})
