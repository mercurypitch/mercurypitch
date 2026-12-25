// The text a tester copies off the phone and sends back.
import { describe, expect, it } from 'vitest'
import type { HighwayReportFacts } from './highway-report'
import { highwayReport } from './highway-report'
import { HIGHWAY_RUNS } from './highway-run'

const facts: HighwayReportFacts = {
  at: new Date('2026-12-25T01:20:00'),
  notes: 14_000,
  bars: 778,
  width: 852,
  height: 393,
  devicePixelRatio: 3,
  screen: 60,
  screenAfter: 60,
  tier: 'balanced',
  today: { fps: 45, scale: 1.5 },
  userAgent: 'Mozilla/5.0 (iPhone)',
  results: [
    {
      settings: HIGHWAY_RUNS[0],
      reading: {
        frames: 590,
        seconds: 10,
        fps: 58.94,
        slowestSecond: 52,
        late: 12,
        drawTypical: 3,
        drawSlow: 6,
      },
      scale: 2,
      drainMs: 4.4,
    },
  ],
}

describe('highwayReport', () => {
  it('carries the reading and all it takes to compare it with another', () => {
    expect(highwayReport(facts)).toBe(
      [
        'MercuryPitch 3D highway, 2026-12-25 01:20',
        '14,000 made-up notes, 778 bars at 150 beats a minute',
        'Screen: 60 frames a second, 852 x 393 at 3x, sideways',
        "The app's limit here: at most 45 frames a second at 1.5x (balanced)",
        '',
        'All effects at 2x: 58.9 frames a second',
        '  slowest second 52, late 12 of 590, drawing 3.0 ms (slowest 5%: 6.0 ms), 4 ms left at the end',
        '',
        'Mozilla/5.0 (iPhone)',
      ].join('\n'),
    )
  })

  it('says when the app holds this phone to no rate', () => {
    const free = {
      ...facts,
      tier: 'high' as const,
      today: { fps: Number.POSITIVE_INFINITY, scale: 2 },
    }
    expect(highwayReport(free)).toContain(
      "The app's limit here: every frame the screen asks for at 2x (high)",
    )
  })

  it('says when the phone slowed its screen on the way', () => {
    expect(highwayReport({ ...facts, screen: 120, screenAfter: 60 })).toContain(
      'Screen: 120 frames a second at the start, 60 at the end, 852 x 393',
    )
  })

  it('says when the phone was held upright', () => {
    expect(highwayReport({ ...facts, width: 393, height: 852 })).toContain(
      '393 x 852 at 3x, upright',
    )
  })
})
