// A whole Progress snapshot, shaped the way the page expects one.
// ============================================================
//
// Lifted out of `ProgressPage.test.tsx` when a second test needed it. The
// page reads a dozen sections eagerly — `weeks`, `threads`, `coverage` — so
// a test about one shelf still has to hand it a complete snapshot.

import type { ProgressPageSnapshot } from './ProgressPage'

export function snapshot(): ProgressPageSnapshot {
  return {
    periodLabel: 'Last 13 weeks',
    periodContext: 'All recorded voice practice',
    activePeriodId: '13-weeks',
    periodOptions: [
      { id: '7-days', label: '7 days' },
      { id: '13-weeks', label: '13 weeks' },
    ],
    selectedWeekId: 'week-one',
    moment: {
      id: 'moment-returned',
      kindId: 'consistency',
      kindLabel: 'Consistency',
      title: 'You returned four weeks in a row.',
      context: 'Last 13 weeks · all recorded voice practice',
      evidence: [
        { id: 'weeks', label: 'Active weeks', value: '4' },
        { id: 'days', label: 'Active days', value: '8' },
      ],
      reason: 'A fourth active week made this the clearest recent pattern.',
      confidenceLabel: 'Derived from completed sessions.',
      primaryAction: {
        id: 'repeat-long-note',
        label: 'Repeat Long Note',
        href: '#exercises/long-note',
      },
      shareable: true,
    },
    alternateMoments: [
      {
        id: 'moment-challenge',
        kindId: 'challenge',
        kindLabel: 'Challenge',
        title: 'You finished this week’s Legend.',
      },
    ],
    weeks: [
      {
        id: 'week-one',
        shortLabel: 'May 18',
        rangeLabel: 'May 18–24',
        activityLevel: 0.4,
        activeDays: 2,
        attempts: 3,
        activeDaysLabel: '2 active days',
        attemptsLabel: '3 attempts',
        summary: 'Two active days across practice and exercise.',
        sources: ['practice', 'exercise'],
        coverage: 'complete',
      },
      {
        id: 'week-two',
        shortLabel: 'May 25',
        rangeLabel: 'May 25–31',
        activityLevel: 0.7,
        activeDays: 3,
        attempts: 5,
        activeDaysLabel: '3 active days',
        attemptsLabel: '5 attempts',
        summary: 'Three active days including a Legend Attempt.',
        sources: ['weekly', 'practice'],
        coverage: 'complete',
        milestoneLabel: 'Four active weeks',
      },
    ],
    atlasTrace: {
      label: 'Latest supported challenge contour',
      values: [0.2, 0.48, 0.31, 0.8],
    },
    rhythm: {
      title: 'Four active weeks, held together.',
      summary: 'Eight active days across four recorded practice weeks.',
      facts: [
        { id: 'current', label: 'Current streak', value: '4 weeks' },
        { id: 'longest', label: 'Longest', value: '6 weeks' },
      ],
    },
    skillThreads: [
      {
        id: 'long-note-v2',
        label: 'Long Note',
        context: 'Same exercise · version 2',
        metricLabel: 'Steadiness',
        summary: 'Three comparable readings.',
        points: [
          { id: 'one', label: 'Earlier', value: '72%', level: 0.72 },
          { id: 'two', label: 'Middle', value: '75%', level: 0.75 },
          { id: 'three', label: 'Latest', value: '78%', level: 0.78 },
        ],
      },
    ],
    voice: {
      title: 'Your voice, in its latest measured shape.',
      twinName: 'Freddie Mercury',
      measuredAtLabel: 'Mapped August 8',
      description:
        'Range and steadiness are shown without turning them into one score.',
      metrics: [
        { id: 'range', label: 'Measured range', value: 'C3–A4' },
        { id: 'steady', label: 'Steadiness', value: '78%' },
      ],
      trace: {
        label: 'Latest supported voiceprint contour',
        values: [0.1, 0.45, 0.7, 0.54],
      },
      actions: [
        {
          id: 'constellation',
          label: 'Explore constellation',
          href: '#voice-constellation',
        },
      ],
    },
    paths: {
      summary: 'Exercises and challenges form the strongest recent route.',
      segments: [
        {
          id: 'exercise',
          label: 'Long Note',
          detail: 'Three comparable attempts',
          source: 'exercise',
          status: 'visited',
        },
        {
          id: 'weekly',
          label: 'Legend Attempt',
          detail: 'Completed this week',
          source: 'weekly',
          namedByKind: true,
          status: 'current',
        },
      ],
      recommendation: {
        id: 'return',
        label: 'Return to Long Note',
        href: '#exercises/long-note',
      },
      recommendationReason: 'It is your clearest comparable thread.',
    },
    milestones: [
      {
        id: 'badge',
        title: 'Steady Return',
        kindLabel: 'Badge',
        earnedAtLabel: 'Earned August 7',
        detail: 'Practiced in four consecutive weeks.',
      },
    ],
    cabinet: {
      available: true,
      summary: '1 of 2 badges and 1 of 2 achievements earned, 1 under way.',
      badgesLabel: '1 / 2',
      achievementsLabel: '1 / 2',
      badges: [
        {
          id: 'steady-return',
          title: 'Steady Return',
          tier: 'silver',
          earned: true,
          earnedAtLabel: 'Earned August 7',
          howToEarn: 'Practice in four consecutive weeks.',
          artUrl: '/badges/firstvoice.webp',
          icon: 'firstvoice',
        },
        {
          id: 'first-legend',
          title: 'First Legend',
          tier: 'gold',
          earned: false,
          howToEarn: 'Finish a Legend.',
          icon: 'trophy',
        },
      ],
      shelves: [
        {
          id: 'beginnings',
          title: 'Beginnings',
          blurb: 'First times. Most of these fall in your first week.',
          unlockedCount: 1,
          items: [
            {
              id: 'first-run',
              title: 'First Run',
              detail: 'Finish one scored run.',
              icon: 'play',
              pointsLabel: '+10 pts',
              unlocked: true,
              countLabel: '1 / 1',
              percent: 100,
            },
            {
              id: 'ten-runs',
              title: 'Ten Runs',
              detail: 'Finish ten scored runs.',
              icon: 'repeat',
              pointsLabel: '+25 pts',
              unlocked: false,
              countLabel: '3 / 10',
              percent: 30,
            },
          ],
        },
      ],
    },
    league: {
      title: 'Silver League',
      rankLabel: 'Rank 7',
      periodLabel: 'This week',
      zoneLabel: 'Holding zone',
    },
    history: {
      summary: 'Every row states what was recorded and where it lives.',
      activeFilterId: 'all',
      filters: [
        { id: 'all', label: 'All' },
        { id: 'exercise', label: 'Exercises' },
      ],
      items: [
        {
          id: 'history-one',
          occurredAtLabel: 'August 8',
          title: 'Long Note completed',
          context: 'Version 2',
          facts: ['78% steadiness'],
          onThisDevice: true,
          storageLabel: 'On this device',
          source: 'exercise',
          action: {
            id: 'open-analysis',
            label: 'Open',
            href: '#analysis',
          },
        },
      ],
    },
    coverage: {
      scopeLabel: 'On this device',
      detail: 'Detailed timing is available for recent recorded practice.',
      status: 'partial',
      boundaryLabel: 'Detailed timing available from August 1.',
    },
  }
}
