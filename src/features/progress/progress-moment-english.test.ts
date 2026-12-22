// ============================================================
// A moment's own words in English, pinned before they move into messages
// ============================================================
//
// The claim the model makes of each moment and the line under it (model.ts),
// at every value that turns them. The page writes titles of its own; these
// two are what the share card says. With them, the words of the league's
// moment on the page, which no model makes and the view model still writes
// (progress-view-model.ts). These cases were written before the words moved
// into their messages modules and stay as they are through the move, so the
// move is seen to change no word.

import { describe, expect, it } from 'vitest'
import type { MomentName } from './progress-moments.fixture'
import { LEAGUE, leagueMoment, modelOf, MOMENT_NAMES, momentIn, run, } from './progress-moments.fixture'
import { buildProgressPageSnapshot, progressMomentToView, } from './progress-view-model'

/** The claim, and the line under it. */
const SAID: Readonly<Record<MomentName, readonly [string, string]>> = {
  'a bronze badge': ['First Light unlocked', 'A first run.'],
  'a silver badge': ['First Light unlocked', 'A first run.'],
  'a gold badge': ['First Light unlocked', 'A first run.'],
  'a platinum badge': ['First Light unlocked', 'A first run.'],
  'a badge from before tiers': ['First Light unlocked', 'A first run.'],
  'an achievement': ['Ten runs unlocked', 'Finish ten runs.'],
  'a best by 21 points': [
    'A new best on Long Note',
    'Up 21 points from your previous best.',
  ],
  'a best by 3.5 points': [
    'A new best on Long Note',
    'Up 3.5 points from your previous best.',
  ],
  'a wider range': ['Your voiceprint moved', '+3 semitones of range'],
  'a narrower range': ['Your voiceprint moved', '-2 semitones of range'],
  'a truer pitch': ['Your voiceprint moved', '+4 accuracy'],
  'a steadier tone': ['Your voiceprint moved', '+5 steadiness'],
  'every measure moved': [
    'Your voiceprint moved',
    '+1 semitones of range, +4 accuracy, -1.5 steadiness',
  ],
  'a streak of 2 days': [
    '2-day practice streak',
    'Your current practice rhythm is still active.',
  ],
  'a streak of 3 days after one of 9': [
    '3-day practice streak',
    'Your current practice rhythm is still active.',
  ],
  'a streak in a history read in part': [
    '12-day practice streak',
    'Your current practice rhythm is still active.',
  ],
  'a challenge': ['82% on Octave Leap', 'Your latest challenge attempt.'],
  'a challenge with its trace': [
    '82% on Long Note',
    'Your latest challenge attempt.',
  ],
  'a challenge with no score': [
    'Octave Leap',
    'Your latest challenge attempt.',
  ],
  'a Legend Attempt with its trace': [
    '82% on Long Note',
    'Your latest Legend Attempt.',
  ],
  'a return after 7 days': [
    'You came back',
    'This practice followed a 7-day gap.',
  ],
  'a return after 12 days': [
    'You came back',
    'This practice followed a 12-day gap.',
  ],
  'practice with a score': ['Latest practice: 82%', 'Long Note'],
  'practice with no score': ['Latest recorded practice', 'Long Note'],
  'an exercise with no score': ['Latest recorded practice', 'Long Note'],
  'a challenge as the latest, with no score': [
    'Latest recorded practice',
    'Octave Leap',
  ],
  'a Legend Attempt as the latest, with no score': [
    'Latest recorded practice',
    'Long Note',
  ],
  'a first voiceprint': ['Your voiceprint is saved', 'Range C3-A4'],
  "a first voiceprint near a singer's": [
    'You share a range with Frank Sinatra',
    'Range C3-A4',
  ],
  'a first voiceprint with no range': ['Your voiceprint is saved', ''],
  'nothing yet': [
    'Your next moment starts here',
    'Complete a scored practice run to begin your progress story.',
  ],
}

describe("a moment's claim and the line under it", () => {
  it.each(MOMENT_NAMES)('say %s, word for word', (name) => {
    const { moment } = momentIn(name)
    expect([moment.headline, moment.detail]).toEqual(SAID[name])
  })
})

describe("the league's moment on the page", () => {
  const viewOf = (overrides: Parameters<typeof leagueMoment>[0] = {}) =>
    progressMomentToView(modelOf(), leagueMoment(overrides))

  it('says the league, the place and the points, word for word', () => {
    const view = viewOf()
    expect([
      view.kindLabel,
      view.title,
      view.reason,
      view.confidenceLabel,
    ]).toEqual([
      'League',
      'You are in Sparkwing this week.',
      'Your current league position is the clearest recent result.',
      'Based on the practice details available here.',
    ])
    expect(
      view.evidence.map(({ id, label, value }) => [id, label, value]),
    ).toEqual([
      ['rank', 'Current rank', '4'],
      ['points', 'League points', '120'],
      ['rung', 'League', 'Sparkwing'],
    ])
    expect(view.primaryAction?.label).toBe('Open Leaderboard')
  })

  it('says a week in a league it cannot name, and no place', () => {
    const view = viewOf({ league: undefined, rank: null, points: 0 })
    expect(view.title).toBe('Your current league week is recorded.')
    expect(view.evidence.map(({ label, value }) => [label, value])).toEqual([
      ['League points', '0'],
    ])
  })

  it('stands among the other moments by the same title and kind', () => {
    // As the page would list it, were it one the model offered.
    const model = modelOf({ records: [run('08-09')], league: LEAGUE })
    const page = buildProgressPageSnapshot(
      { ...model, eligibleMoments: [...model.eligibleMoments, leagueMoment()] },
      { accountHeld: true },
    )
    expect(
      page.alternateMoments?.map(({ kindLabel, title }) => [kindLabel, title]),
    ).toEqual([['League', 'You are in Sparkwing this week.']])
  })
})
