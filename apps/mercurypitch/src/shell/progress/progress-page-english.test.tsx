// ============================================================
// The phone's Progress page in English, word for word
// ============================================================
//
// The page read from the top over the record both pages are tested with
// (progress-snapshot.fixture.ts), then each sheet it opens, each card with
// nothing to show, and the page before there is a record and without one.
// What the record says is the fixture's; everything around it is the page's
// own. The names a screen reader says are in brackets. A week's bar is read
// with every part its name can have. Written before the page's English moved
// into messages, and left as it was by the move, so a word that read
// differently after it fails here.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { snapshot } from '@/features/progress/progress-snapshot.fixture'
import type { ProgressPageSnapshot, ProgressWeekView, } from '@/features/progress/ProgressPage'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { wordsIn } from '../words-for-test'
import { weekLabel, weekOrdinal } from './progress-lines'
import type { ProgressViewProps } from './ProgressView'
import { ProgressView } from './ProgressView'

let view: RenderedShell | null = null

afterEach(() => {
  view?.unmount()
  view = null
  document.body.innerHTML = ''
})

/** The page with a record, every button it can have on it. */
function open(
  over: Partial<ProgressPageSnapshot> = {},
  props: Partial<ProgressViewProps> = {},
): HTMLElement {
  view = renderShell(() => (
    <ProgressView
      status="ready"
      snapshot={{ ...snapshot(), ...over }}
      onShareMoment={vi.fn()}
      onRetry={vi.fn()}
      {...props}
    />
  ))
  return view.container
}

/** The page with no record. */
function openBare(
  props: Partial<ProgressViewProps> & Pick<ProgressViewProps, 'status'>,
): HTMLElement {
  view = renderShell(() => <ProgressView {...props} />)
  return view.container
}

function at(root: ParentNode, selector: string): HTMLElement {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing at ${selector}`)
  return found
}

const card = (root: ParentNode, name: string): string[] =>
  wordsIn(at(root, `[data-testid="progress-${name}"]`))

/** The dates of the record's two weeks and its range, as the fixture writes them. */
const [MAY_18, MAY_25] = snapshot().weeks.map(({ rangeLabel }) => rangeLabel)
const RANGE = snapshot().voice?.metrics[0].value

/** The sheet over the page, its own name first. */
const sheet = (): string[] => wordsIn(at(document, '[role="dialog"]'))

const WHAT_COUNTS = [
  'What counts where',
  'Everything you sing that gets scored is a run. There are four kinds, they are counted together, and the color tells you which is which wherever you see it.',
  'Practice',
  'Not ranked',
  'Free singing over a melody you picked yourself. Scored for you, never ranked against anyone: the difficulty was your choice.',
  'Exercise',
  'Not ranked',
  'A drill from the exercise library. Fixed material, so your own runs are comparable with each other over time.',
  'Challenge',
  'Ranked',
  'A set task with a fixed target. Everyone sings the same thing, so these are ranked.',
  'Weekly',
  'Ranked',
  'Sing the Legend, the week’s shared take. Ranked, and the board resets when the week does.',
  'Why some runs are not ranked',
  'A leaderboard only means something when everybody sang the same thing. Practice is a melody you chose yourself and an exercise is one you repeated as often as you liked, so neither is comparable between people. They are scored for you, and they still count toward your streak, your badges and your totals.',
  'Where your runs are counted',
  'Signed in, your runs are counted across your whole account, on every device you sign in on. Signed out, they are counted on the device you did them on, and that is per site address, so runs done on the dev site are not the same pile as runs done on the main one. Signing in is what joins them up.',
  'Publishing does not add a run',
  'Community results are copies of completed runs, and melodies are tunes you shared. Publishing or viewing a result does not add a run to anyone’s practice history. Published results and melodies are counted separately from your run totals.',
  'When the score trend stays empty',
  'The trend line is drawn only from runs that kept note-by-note pitch detail, so it can need a few more runs than the count does. The count is never held back by that: if a run happened, it is in the number.',
]

describe('the Progress page, word for word', () => {
  it('reads from its title down to where the record is kept', () => {
    expect(wordsIn(open())).toEqual([
      'Progress',
      '[Share your progress]',
      'Progress',
      '[What counts]',
      '[Share your progress]',
      '[Progress period]',
      '7 days',
      '13 weeks',
      '[Moments]',
      'Consistency',
      'Last 13 weeks',
      'You returned four weeks in a row.',
      'Last 13 weeks · all recorded voice practice',
      'A fourth active week made this the clearest recent pattern.',
      'Active weeks',
      '4',
      'Active days',
      '8',
      'Derived from completed sessions.',
      'Repeat Long Note',
      '[Share this moment]',
      'Challenge',
      'Last 13 weeks',
      'You finished this week’s Legend.',
      '[Choose a moment]',
      '[Moment 1 of 2: You returned four weeks in a row.]',
      '[Moment 2 of 2: You finished this week’s Legend.]',
      'Rhythm',
      'Tap a week',
      'Four active weeks, held together.',
      '[Latest supported challenge contour. Eight active days across four recorded practice weeks.]',
      `[Week 1 of 2, ${MAY_18}. Two active days across practice and exercise. Practice, Exercise.]`,
      `[Week 2 of 2, ${MAY_25}. Three active days including a Legend Attempt. Legend Attempt, Practice. Milestone: Four active weeks.]`,
      'May 18',
      'May 25',
      'Milestone earned that week',
      'Eight active days across four recorded practice weeks.',
      'Current streak',
      '4 weeks',
      'Longest',
      '6 weeks',
      'Skill threads',
      'Like compared with like',
      'Long Note',
      'Same exercise · version 2',
      '78%',
      'Steadiness',
      '[Long Note, Steadiness]',
      'Earlier: 72%',
      'Middle: 75%',
      'Latest: 78%',
      'Earlier 72%',
      'Middle 75%',
      'Latest 78%',
      'Three comparable readings.',
      'Your voice',
      'Mapped August 8',
      'Your voice, in its latest measured shape.',
      '[Measured range C3 to A4, on a keyboard from C2 to C6.]',
      'C2',
      'C3 to A4',
      'C6',
      'Latest supported voiceprint contour',
      'Measured range',
      RANGE,
      'Steadiness',
      '78%',
      'Range and steadiness are shown without turning them into one score.',
      'Explore constellation',
      'Practice paths',
      'Exercises and challenges form the strongest recent route.',
      'Long Note',
      'Exercise',
      'Three comparable attempts',
      'Legend Attempt',
      'Most recent.',
      'Completed this week',
      'Return to Long Note',
      'It is your clearest comparable thread.',
      'Milestones',
      'Earned, not estimated',
      '[Earned milestones]',
      'Steady Return',
      'Badge',
      'Practiced in four consecutive weeks.',
      'Earned August 7',
      'Badges and achievements',
      '1 of 2 badges and 1 of 2 achievements earned, 1 under way.',
      'Silver League',
      'Rank 7 · Holding zone · This week',
      'History',
      'Every row states what was recorded and where it lives.',
      '[Filter history]',
      'All',
      'Exercises',
      'August 8',
      'Long Note completed',
      'Exercise: 78% steadiness',
      'On this device · Version 2',
      ', Open',
      'On this device · All recorded voice practice',
      'Detailed timing is available for recent recorded practice.',
      'Detailed timing available from August 1.',
    ])
  })

  it('calls the moments a carousel of slides, and one moment neither', () => {
    const roles = (page: HTMLElement): (string | null)[] =>
      [
        at(page, '[data-testid="progress-moments"]'),
        ...page.querySelectorAll('.mp-prog-moment'),
      ].map((element) => element.getAttribute('aria-roledescription'))
    expect(roles(open())).toEqual(['carousel', 'slide', 'slide'])
    view?.unmount()

    const alone = open({ alternateMoments: [] })
    expect(roles(alone)).toEqual([null, null])
    expect(card(alone, 'moments')[0]).toBe('Consistency')
  })

  it("names the twin's voice under the way to the constellation", () => {
    const voice = snapshot().voice
    if (voice === undefined) throw new Error('the fixture has a voice')
    const page = open({
      voice: {
        ...voice,
        actions: [
          { id: 'voice-constellation', label: 'Explore constellation' },
        ],
      },
    })
    expect(wordsIn(at(page, '[data-action="voice-constellation"]'))).toEqual([
      'Explore constellation',
      'Closest voice: Freddie Mercury',
    ])
  })
})

describe('the sheets, word for word', () => {
  it("opens a week's, with its kinds of run and its milestone", () => {
    const page = open()
    at(page, '[data-week="week-two"]').click()
    expect(sheet()).toEqual([
      `[Week of ${MAY_25}]`,
      'Week 2 of 2',
      MAY_25,
      '[Close]',
      'Three active days including a Legend Attempt.',
      '3',
      'active days',
      '5',
      'attempts',
      '[Kinds of run this week]',
      'Legend Attempt',
      'Practice',
      'Milestone: Four active weeks',
    ])
  })

  it('says a week was read from part of the history', () => {
    const [first, second] = snapshot().weeks
    const page = open({
      weeks: [{ ...first, coverage: 'partial', sources: [] }, second],
    })
    at(page, '[data-week="week-one"]').click()
    expect(sheet()).toEqual([
      `[Week of ${MAY_18}]`,
      'Week 1 of 2',
      MAY_18,
      '[Close]',
      'Two active days across practice and exercise.',
      '2',
      'active days',
      '3',
      'attempts',
      'This week is read from the loaded history only.',
    ])
  })

  it('opens the badges and achievements', () => {
    const page = open()
    at(page, '[data-testid="progress-cabinet"]').click()
    expect(sheet()).toEqual([
      '[Badges and achievements]',
      '1 of 2 badges and 1 of 2 achievements earned, 1 under way.',
      'Badges and achievements',
      '[Close]',
      'Badges 1 / 2',
      'Steady Return',
      'silver',
      'Earned August 7',
      'First Legend',
      'gold',
      'Finish a Legend.',
      'Achievements 1 / 2',
      'Beginnings 1 / 2',
      'First times. Most of these fall in your first week.',
      'First Run',
      '+10 pts',
      'Finish one scored run.',
      '[First Run: 1 / 1]',
      '1 / 1',
      'Ten Runs',
      'Finish ten scored runs.',
      '[Ten Runs: 3 / 10]',
      '3 / 10',
    ])
  })

  it('says why there are no badges to open, and that an undated one is earned', () => {
    const cabinet = snapshot().cabinet
    if (cabinet === undefined) throw new Error('the fixture has a cabinet')
    const away = open({ cabinet: { ...cabinet, available: false } })
    at(away, '[data-testid="progress-cabinet"]').click()
    expect(sheet().slice(4)).toEqual([
      'Reconnect to load your badges and achievements. Nothing has been removed.',
    ])
    view?.unmount()

    const [{ earnedAtLabel: _date, ...undated }] = cabinet.badges
    const page = open({ cabinet: { ...cabinet, badges: [undated] } })
    at(page, '[data-testid="progress-cabinet"]').click()
    expect(wordsIn(at(document, '[data-badge="steady-return"]'))).toEqual([
      'Steady Return',
      'silver',
      'Earned',
    ])
  })

  it('opens What counts where', () => {
    const page = open()
    at(page, '[data-testid="progress-what-counts"]').click()
    expect(sheet()).toEqual(['[What counts where]', '[Close]', ...WHAT_COUNTS])
  })
})

describe('a card with nothing to show, word for word', () => {
  it('has no thread, no voice and no milestone yet', () => {
    const page = open({
      skillThreads: [],
      voice: undefined,
      milestones: [],
    })
    expect(card(page, 'threads')).toEqual([
      'Skill threads',
      'Like compared with like',
      'No comparable thread yet.',
      'Repeat the same exercise to begin an earlier and later view.',
    ])
    expect(card(page, 'voice')).toEqual([
      'Your voice',
      'Not mapped yet',
      'Your voice begins with a voiceprint.',
      'Map your range once to place your voice beside your practice record.',
    ])
    expect(card(page, 'milestones').slice(0, 3)).toEqual([
      'Milestones',
      'Earned, not estimated',
      'Your first earned mark will rest here. Milestones appear only after their real requirement is met.',
    ])
  })

  it('says why the milestones cannot be read', () => {
    expect(
      card(open({ milestonesAvailable: false }), 'milestones').slice(0, 3),
    ).toEqual([
      'Milestones',
      'Earned, not estimated',
      'Earned marks are unavailable. Reconnect to load your saved badges and achievements. Nothing has been removed.',
    ])
  })

  it('names the weeks where the record does not say what the bars draw', () => {
    expect(card(open({ atlasTrace: undefined }), 'rhythm')).toContain(
      '[Practice by week. Eight active days across four recorded practice weeks.]',
    )
  })

  it('has no run a filter keeps', () => {
    const history = snapshot().history
    expect(
      card(open({ history: { ...history, items: [] } }), 'history'),
    ).toEqual([
      'History',
      'Every row states what was recorded and where it lives.',
      '[Filter history]',
      'All',
      'Exercises',
      'No recorded practice matches this filter.',
    ])
  })
})

describe('before there is a record and without one, word for word', () => {
  const TOP = ['Progress', 'Progress', '[What counts]']

  it('is being opened', () => {
    expect(wordsIn(openBare({ status: 'loading' }))).toEqual([
      ...TOP,
      'Opening your progress record.',
    ])
  })

  it('waits for the first run', () => {
    expect(
      wordsIn(
        openBare({
          status: 'empty',
          emptyAction: {
            id: 'start-exercise',
            label: 'Start an exercise',
            href: '#/exercises',
          },
        }),
      ),
    ).toEqual([
      ...TOP,
      'Your progress starts with one run.',
      'Finish a scored run and it lands here, week by week.',
      'Start an exercise',
      'What counts as progress',
    ])
  })

  it('could not be read', () => {
    expect(wordsIn(openBare({ status: 'error', onRetry: vi.fn() }))).toEqual([
      ...TOP,
      'Your saved record is still where you left it.',
      'Try opening Progress again.',
      'Try again',
    ])
  })

  it('could be read in part', () => {
    const page = open({}, { status: 'error' })
    expect(wordsIn(at(page, '.mp-prog-note'))).toEqual([
      'Some updates could not be loaded.',
      'The last available record is shown.',
      'Retry',
    ])
  })
})

describe("a week's bar to a screen reader, word for word", () => {
  const week = (over: Partial<ProgressWeekView> = {}): ProgressWeekView => ({
    ...snapshot().weeks[0],
    rangeLabel: 'Oct 26 to Nov 1',
    summary: '5 scored attempts across 3 active days.',
    ...over,
  })

  it('says which week it is of how many', () => {
    expect([0, 1, 12].map((index) => weekOrdinal(index, 13))).toEqual([
      'Week 1 of 13',
      'Week 2 of 13',
      'Week 13 of 13',
    ])
  })

  it('names the week, its dates, what it held and its kinds of run', () => {
    expect(
      weekLabel(
        week({ sources: ['practice', 'exercise', 'challenge', 'weekly'] }),
        11,
        13,
      ),
    ).toBe(
      'Week 12 of 13, Oct 26 to Nov 1. 5 scored attempts across 3 active days. Practice, Exercise, Challenge, Legend Attempt.',
    )
    expect(weekLabel(week({ sources: [] }), 11, 13)).toBe(
      'Week 12 of 13, Oct 26 to Nov 1. 5 scored attempts across 3 active days. No recorded kind of run.',
    )
  })

  it('adds what was not read and the milestone, whole', () => {
    const base =
      'Week 1 of 13, Oct 26 to Nov 1. 5 scored attempts across 3 active days. Exercise.'
    const sources = ['exercise'] as const
    expect(weekLabel(week({ sources, coverage: 'partial' }), 0, 13)).toBe(
      `${base} From the loaded history only.`,
    )
    expect(
      weekLabel(week({ sources, milestoneLabel: 'Steady Return' }), 0, 13),
    ).toBe(`${base} Milestone: Steady Return.`)
    expect(
      weekLabel(
        week({ sources, coverage: 'partial', milestoneLabel: 'Steady Return' }),
        0,
        13,
      ),
    ).toBe(`${base} From the loaded history only. Milestone: Steady Return.`)
  })
})
