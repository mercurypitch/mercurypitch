// ============================================================
// The native Progress page's words and orders, from the snapshot alone
// ============================================================

import { describe, expect, it } from 'vitest'
import type { ProgressActionView, ProgressHistoryItemView, ProgressWeekView, } from '@/features/progress/ProgressPage'
import { historyDays, historyLine, historyWhere, inAppAction, keyboardSpan, linkHref, measuredRange, momentGlyph, pagerOrder, pathTag, phonePlace, sourceWord, weekLabel, } from './progress-lines'

function week(over: Partial<ProgressWeekView> = {}): ProgressWeekView {
  return {
    id: '2026-10-26',
    shortLabel: 'Oct 26',
    rangeLabel: 'Oct 26 to Nov 1',
    activityLevel: 0.5,
    activeDays: 3,
    attempts: 5,
    activeDaysLabel: '3 active days',
    attemptsLabel: '5 attempts',
    summary: '5 scored attempts across 3 active days.',
    sources: ['weekly', 'practice'],
    coverage: 'complete',
    ...over,
  }
}

function item(
  id: string,
  occurredAtLabel: string,
  over: Partial<ProgressHistoryItemView> = {},
): ProgressHistoryItemView {
  return {
    id,
    occurredAtLabel,
    title: 'Long Note',
    context: 'Comparable attempt details',
    facts: ['78% score', '82% accuracy'],
    onThisDevice: true,
    storageLabel: 'On this device',
    source: 'exercise',
    coverageLabel: 'Ready for like-for-like comparison',
    ...over,
  }
}

describe('the kind of a run, by its name', () => {
  it('is what the marks call it, and practice for a kind it does not know', () => {
    expect(
      (['practice', 'exercise', 'challenge', 'weekly'] as const).map(
        sourceWord,
      ),
    ).toEqual(['Practice', 'Exercise', 'Challenge', 'Legend Attempt'])
    // A row a newer version of the app wrote.
    expect(sourceWord('duet' as 'practice')).toBe('Practice')
  })
})

describe("the moments' order in the pager", () => {
  it('starts with the chosen moment, then the others in the record’s order', () => {
    expect(pagerOrder([], 'a', ['b', 'c'])).toEqual(['a', 'b', 'c'])
  })

  it('keeps the order it showed when a swipe chooses another of the same moments', () => {
    // Choosing b reorders the record's list around it: b, then a and c.
    expect(pagerOrder(['a', 'b', 'c'], 'b', ['a', 'c'])).toEqual([
      'a',
      'b',
      'c',
    ])
  })

  it('starts again, the chosen one first, when the record offers other moments', () => {
    expect(pagerOrder(['a', 'b', 'c'], 'd', ['a', 'e'])).toEqual([
      'd',
      'a',
      'e',
    ])
  })
})

describe('the steps the phone can follow', () => {
  const to = (href?: string): ProgressActionView => ({
    id: 'step',
    label: 'Go there',
    href,
  })

  it.each(['#/singing', '#/karaoke', '#/settings/account'])(
    'follows %s as a link: the address opens a place of its own',
    (href) => {
      const step = to(href)
      expect(inAppAction(step)).toBe(step)
      expect(phonePlace(step)).toEqual({ opens: 'address' })
      expect(linkHref(step)).toBe(href)
    },
  )

  it.each([
    // The website's page of exercises: the phone has Merc's, in Sing.
    ['#/exercises', { opens: 'exercises' }],
    // The website's is a dialog that would cover the whole shell.
    [
      '#/voice-constellation',
      { opens: 'screen', screen: 'voice-constellation' },
    ],
  ])('opens its own place for %s, by a button', (href, place) => {
    const step = to(href)
    expect(inAppAction(step)).toBe(step)
    expect(phonePlace(step)).toEqual(place)
    expect(linkHref(step)).toBeUndefined()
  })

  it.each([
    '#/challenges',
    '#/compose',
    '#/path',
    '#/analysis',
    '#/leaderboard',
    '/mirror',
    '#/a-page-the-website-gets-later',
  ])("leaves out %s, a page of the website's", (href) => {
    expect(inAppAction(to(href))).toBeUndefined()
  })

  it('keeps a step with no place, as a button, and none where there is none', () => {
    const retry = to()
    expect(inAppAction(retry)).toBe(retry)
    expect(phonePlace(retry)).toBeUndefined()
    expect(linkHref(retry)).toBeUndefined()
    expect(inAppAction(undefined)).toBeUndefined()
  })
})

describe('the history list', () => {
  it('puts a heading over each run of the same date, in the record’s order', () => {
    const days = historyDays([
      item('one', 'Nov 4, 2026'),
      item('two', 'Nov 4, 2026'),
      item('three', 'Nov 3, 2026'),
      item('four', 'Nov 4, 2026'),
    ])
    expect(
      days.map((day) => [day.label, day.items.map((entry) => entry.id)]),
    ).toEqual([
      ['Nov 4, 2026', ['one', 'two']],
      ['Nov 3, 2026', ['three']],
      ['Nov 4, 2026', ['four']],
    ])
  })

  it('says how an attempt went, and its kind only when there is no figure', () => {
    expect(historyLine(item('a', 'Nov 4'))).toBe('78% score · 82% accuracy')
    expect(historyLine(item('b', 'Nov 4', { facts: [] }))).toBe(
      'Comparable attempt details',
    )
  })

  it('says where an attempt is kept and whether it compares, once', () => {
    expect(historyWhere(item('a', 'Nov 4'))).toBe(
      'On this device · Ready for like-for-like comparison',
    )
    expect(historyWhere(item('b', 'Nov 4', { coverageLabel: undefined }))).toBe(
      'On this device · Comparable attempt details',
    )
  })
})

describe('the measured range on a keyboard', () => {
  it('reads the range the voice card states as two notes', () => {
    expect(measuredRange('C3-A4')).toEqual({ low: 48, high: 69 })
    expect(measuredRange('F#2–G4')).toEqual({ low: 42, high: 67 })
  })

  it('reads them whatever another language writes between them', () => {
    const bass = { low: 38, high: 60 }
    expect(measuredRange('D2 a C4')).toEqual(bass)
    expect(measuredRange('de D2 à C4')).toEqual(bass)
    // Below C0 a note's own name has the dash in it.
    expect(measuredRange('A-1-C1')).toEqual({ low: 9, high: 24 })
  })

  it('reads nothing it cannot be sure of', () => {
    expect(measuredRange('21 semitones')).toBeNull()
    expect(measuredRange('A4–C3')).toBeNull()
    expect(measuredRange('C3')).toBeNull()
  })

  it('draws C2 to C6, wider from a C to a C for a range past either end', () => {
    expect(keyboardSpan({ low: 48, high: 69 })).toEqual({ low: 36, high: 84 })
    // E1 to E6: down to C1, up to C7.
    expect(keyboardSpan({ low: 28, high: 88 })).toEqual({ low: 24, high: 96 })
  })
})

describe("a week's bar, as a screen reader hears it", () => {
  it('names the week, its dates, its summary and its kinds of run', () => {
    expect(weekLabel(week(), 11, 13)).toBe(
      'Week 12 of 13, Oct 26 to Nov 1. 5 scored attempts across 3 active days. Legend Attempt, Practice.',
    )
  })

  it('says when a week was read from part of the history, and its milestone', () => {
    const label = weekLabel(
      week({ coverage: 'partial', milestoneLabel: 'Steady Return' }),
      0,
      13,
    )
    expect(label).toContain('From the loaded history only.')
    expect(label).toContain('Milestone: Steady Return.')
  })
})

describe("a path stop's tag", () => {
  it('names the kind beside a stop the record names otherwise', () => {
    expect(pathTag({ source: 'exercise' })).toBe('Exercise')
    expect(pathTag({ source: 'weekly' })).toBe('Legend Attempt')
  })

  it('adds none where the name is the kind already, or there is no kind', () => {
    expect(pathTag({ source: 'exercise', namedByKind: true })).toBeUndefined()
    expect(pathTag({})).toBeUndefined()
  })
})

describe("a moment chip's glyph", () => {
  it('follows the kind, and falls to the sparkle where there is none', () => {
    expect(momentGlyph('consistency')).toBe('calendar')
    expect(momentGlyph('voiceprint-growth')).toBe('print')
    expect(momentGlyph('empty')).toBe('sparkle')
    expect(momentGlyph(undefined)).toBe('sparkle')
  })
})
