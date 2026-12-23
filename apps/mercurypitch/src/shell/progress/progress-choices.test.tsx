// ============================================================
// What the Progress page chooses to draw, over records the app builds
// ============================================================
//
// Some of the page is chosen by what the record holds: the picture on a
// moment's chip by its kind, the tag beside a path's stop by whether the
// stop's name is its kind already, the figure and the words of a week's two
// tiles, the picture of where a run is kept, and the keyboard by the two
// notes of a range. The records here are built as the app builds them
// (buildProgressModel, progress-view-model.ts), never by hand, so what is
// held is what a singer sees.
//
// Written before the page's English moved into messages, when it chose by
// what a label said in English, and left as it was by the move.

import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it } from 'vitest'
import type { SessionRecord, SessionSource, UserActivityKind, } from '@/db/entities'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import type { ProgressModel, ProgressModelInput, ProgressOneMomentKind, } from '@/features/progress/model'
import { buildProgressModel } from '@/features/progress/model'
import { snapshot } from '@/features/progress/progress-snapshot.fixture'
import { buildProgressPageSnapshot, progressMomentToView, } from '@/features/progress/progress-view-model'
import type { ProgressPageSnapshot } from '@/features/progress/ProgressPage'
import { CalendarIcon, CloudIcon, MicIcon, PhoneIcon, PrintIcon, PulseIcon, RefreshIcon, SparkleIcon, TargetIcon, TrophyIcon, } from '../icons'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { ProgressView } from './ProgressView'

/** A Tuesday: its week began on Monday 10 August. */
const NOW = new Date('2026-08-11T12:00:00.000Z')
const AT = '2026-08-09T10:00:00.000Z'

function modelOf(over: Partial<ProgressModelInput> = {}): ProgressModel {
  return buildProgressModel(
    {
      records: [],
      voiceprints: [],
      badgeDefinitions: [],
      userBadges: [],
      achievementDefinitions: [],
      userAchievements: [],
      challengeDefinitions: [],
      activityRows: [],
      recentActivity: [],
      league: null,
      ...over,
    },
    { now: NOW },
  )
}

const pageOf = (
  over: Partial<ProgressModelInput> = {},
  accountHeld = true,
): ProgressPageSnapshot =>
  buildProgressPageSnapshot(modelOf(over), { accountHeld })

/** One run, on a day and at an hour of August. */
function run(
  day: number,
  hour = 10,
  source: SessionSource = 'exercise',
): SessionRecord {
  const at = `2026-08-${String(day).padStart(2, '0')}T${hour}:00:00.000Z`
  return {
    id: `run-${day}-${hour}-${source}`,
    createdAt: at,
    updatedAt: at,
    userId: 'user-1',
    melodyName: 'Long Note',
    startedAt: at,
    endedAt: at,
    score: 82,
    accuracy: 80,
    notesHit: 9,
    notesTotal: 10,
    streak: 1,
    source,
    results: [],
  }
}

const voiceprint = (lowMidi: number, highMidi: number): VoiceprintRecord => ({
  id: 'voice',
  takenAt: AT,
  source: 'mirror',
  twin: null,
  summary: {
    lowMidi,
    highMidi,
    semitones: highMidi - lowMidi,
    accuracy: 88,
    steadiness: 77,
  },
})

/** An account that did one thing, once, and sang nothing. */
const did = (kind: UserActivityKind): Partial<ProgressModelInput> => {
  const row = {
    id: kind,
    createdAt: AT,
    updatedAt: AT,
    userId: 'user-1',
    kind,
    refId: kind,
    at: AT,
  }
  return {
    activityRows: [row],
    recentActivity: [row],
    activityHistory: { complete: true, totalAvailable: 1 },
  }
}

let views: RenderedShell[] = []

afterEach(() => {
  for (const view of views) view.unmount()
  views = []
  document.body.innerHTML = ''
})

function draw(what: () => JSX.Element): HTMLElement {
  const view = renderShell(what)
  views.push(view)
  return view.container
}

const open = (page: ProgressPageSnapshot): HTMLElement =>
  draw(() => <ProgressView status="ready" snapshot={page} />)

function at(root: ParentNode, selector: string): HTMLElement {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing at ${selector}`)
  return found
}

/** What a picture draws, whatever its size. */
const drawing = (root: ParentNode): string =>
  root.querySelector('svg')?.innerHTML ?? ''

const PICTURES = {
  calendar: () => <CalendarIcon />,
  pulse: () => <PulseIcon />,
  print: () => <PrintIcon />,
  mic: () => <MicIcon />,
  trophy: () => <TrophyIcon />,
  target: () => <TargetIcon />,
  return: () => <RefreshIcon />,
  sparkle: () => <SparkleIcon />,
  phone: () => <PhoneIcon />,
  cloud: () => <CloudIcon />,
}

/** The name of the shell's picture that an element draws. */
function pictureIn(root: ParentNode): string {
  const drawn = drawing(root)
  const name = Object.entries(PICTURES).find(
    ([, icon]) => drawing(draw(icon)) === drawn,
  )?.[0]
  return name ?? 'no picture of the shell'
}

describe("the picture on a moment's chip", () => {
  it.each<[ProgressOneMomentKind, string]>([
    ['personal-best', 'pulse'],
    ['voiceprint-growth', 'print'],
    ['voiceprint-reading', 'print'],
    ['latest-attempt', 'mic'],
    ['milestone', 'trophy'],
    ['league', 'trophy'],
    ['consistency', 'calendar'],
    ['challenge', 'target'],
    ['return', 'return'],
    ['empty', 'sparkle'],
  ])('of a %s is the %s', (kind, picture) => {
    const moment = progressMomentToView(modelOf(), {
      kind,
      priority: 1,
      headline: 'The share card reads this',
      detail: 'and this',
      occurredAt: AT,
    })
    const page = open({ ...pageOf(), moment, alternateMoments: [] })
    expect(pictureIn(at(page, '.mp-prog-chip'))).toBe(picture)
  })

  it("follows each of a record's moments, the ones a swipe away too", () => {
    const record = pageOf({
      records: [run(9), run(10, 11, 'challenge')],
      currentStreak: 2,
    })
    const page = open(record)
    expect(
      [...page.querySelectorAll('.mp-prog-chip')].map((chip) => [
        chip.textContent,
        pictureIn(chip),
      ]),
    ).toEqual([
      ['Consistency', 'calendar'],
      ['Challenge', 'target'],
      ['Latest practice', 'mic'],
    ])
  })
})

describe("the tag beside a path's stop", () => {
  it('is left out where the stop is called by its kind, or did not sing', () => {
    const page = open(
      pageOf({
        ...did('playlist_created'),
        records: (['practice', 'exercise', 'challenge', 'weekly'] as const).map(
          (source, index) => run(6 + index, 10, source),
        ),
      }),
    )
    expect(
      [...page.querySelectorAll('.mp-prog-route__name')].map((name) => [
        name.querySelector('b')?.textContent,
        name.querySelector('.mp-prog-tag')?.textContent,
      ]),
    ).toEqual([
      ['Singing', undefined],
      ['Exercises', undefined],
      ['Challenges', undefined],
      ['Legend Attempt', undefined],
      ['Playlists made', undefined],
    ])
  })

  it('says the kind of a stop with a name of its own', () => {
    // The app's record names every stop by its kind today, so this one is
    // the fixture's.
    const page = open(snapshot())
    expect(
      [...page.querySelectorAll('.mp-prog-route__name')].map((name) => [
        name.querySelector('b')?.textContent,
        name.querySelector('.mp-prog-tag')?.textContent,
      ]),
    ).toEqual([
      ['Long Note', 'Exercise'],
      ['Legend Attempt', undefined],
    ])
  })
})

describe("a week's two tiles", () => {
  it.each<[string, SessionRecord[], [string, string], [string, string]]>([
    ['no run', [], ['0', 'active days'], ['0', 'attempts']],
    ['one', [run(4)], ['1', 'active day'], ['1', 'attempt']],
    [
      'three, over two days',
      [run(4), run(5), run(5, 11)],
      ['2', 'active days'],
      ['3', 'attempts'],
    ],
    [
      'twelve in a day',
      Array.from({ length: 12 }, (_, index) => run(4, 10 + index)),
      ['1', 'active day'],
      ['12', 'attempts'],
    ],
  ])('say how many and of what, of %s', (_, records, days, attempts) => {
    const page = open(pageOf({ records }))
    at(page, '[data-week="2026-08-03"]').click()
    const sheet = at(document, '.mp-prog-week-sheet')
    expect(
      [...sheet.querySelectorAll('.mp-prog-tile')].map((tile) => [
        tile.getAttribute('data-fact'),
        tile.querySelector('.mp-prog-tile__value')?.textContent,
        tile.querySelector('.mp-prog-tile__words')?.textContent,
      ]),
    ).toEqual([
      ['days', ...days],
      ['attempts', ...attempts],
    ])
    // Neither figure is long enough to be set smaller.
    expect(sheet.querySelector('.mp-prog-tile [data-long]')).toBeNull()
  })
})

describe('the picture of where a run is kept', () => {
  const kept = (accountHeld: boolean): (string | null | undefined)[] => {
    const where = at(
      open(pageOf({ records: [run(9)] }, accountHeld)),
      '.mp-prog-item__where',
    )
    return [pictureIn(where), where.textContent]
  }

  it('is a phone for the device, and a cloud for the account', () => {
    expect(kept(false)).toEqual([
      'phone',
      'On this device · This older attempt cannot be compared like for like',
    ])
    expect(kept(true)).toEqual([
      'cloud',
      'Account history · This older attempt cannot be compared like for like',
    ])
  })
})

describe('the keyboard of a measured range', () => {
  const keyboard = (voiceprints: VoiceprintRecord[]): string | null =>
    open(pageOf({ voiceprints }))
      .querySelector('.mp-prog-keys svg')
      ?.getAttribute('aria-label') ?? null

  it('is drawn from the two notes the record states', () => {
    expect(keyboard([voiceprint(48, 69)])).toBe(
      'Measured range C3 to A4, on a keyboard from C2 to C6.',
    )
    // F#2 to C#6: past the keyboard's top, so it goes on to the next C.
    expect(keyboard([voiceprint(42, 85)])).toBe(
      'Measured range F#2 to C#6, on a keyboard from C2 to C7.',
    )
  })

  it('is left out where the record has no range', () => {
    expect(keyboard([])).toBeNull()
  })
})

describe('where the page leads', () => {
  /** Every step the record offers: its name, and the address it links to. */
  const steps = (page: HTMLElement): (string | null)[][] =>
    [
      ...page.querySelectorAll(
        '.mp-prog-moment__go, [data-action], .mp-prog-coverage .mp-prog-link',
      ),
    ].map((step) => [
      (step.querySelector('.mp-prog-row__name') ?? step).textContent,
      step.getAttribute('href'),
    ])

  it('to a place of its own from every kind of run, or nowhere', () => {
    // Challenges and the Legend's attempts have pages on the website alone.
    const rows = (source: SessionSource): (string | null)[] => {
      const page = open(pageOf({ records: [run(9, 10, source)] }))
      const row = at(page, '.mp-prog-item')
      return [
        row.tagName,
        row.getAttribute('href'),
        row.querySelector('.mp-prog-row__chev') === null ? null : 'chevron',
      ]
    }
    expect(rows('practice')).toEqual(['A', '#/singing', 'chevron'])
    expect(rows('exercise')).toEqual(['BUTTON', null, 'chevron'])
    expect(rows('challenge')).toEqual(['DIV', null, null])
    expect(rows('weekly')).toEqual(['DIV', null, null])
  })

  it("never to a page of the website's, from what an account did", () => {
    const from = (kind: UserActivityKind): (string | null)[][] => {
      const page = open(pageOf(did(kind)))
      // The act is on the page, whether or not it leads anywhere.
      expect(at(page, '.mp-prog-route__stop').textContent).not.toBe('')
      return steps(page)
    }
    expect(from('melody_created')).toEqual([])
    expect(from('ascent_week_completed')).toEqual([])
    expect(from('song_completed')).toEqual([['Open Karaoke', '#/karaoke']])
  })

  it('from a voiceprint, to nothing the phone does not have', () => {
    const page = open(pageOf({ voiceprints: [voiceprint(48, 69)] }, false))
    expect(steps(page)).toEqual([
      ['Start an exercise', null],
      ['Keep progress with an account', '#/settings/account'],
    ])
  })
})
