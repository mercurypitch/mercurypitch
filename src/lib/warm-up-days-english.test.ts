// ============================================================
// The week's dots in words, pinned before they move into messages
// ============================================================
//
// What a screen reader hears for the Warm-up's week: the days warmed up, by
// name, in the week's order, and the day it is as "today". Every day of the
// week, and every length the list can have. Written before the sentence
// moved into its messages module and the names came from the formatter, and
// left as it was by the move. It holds on a phone set to American English
// and on one set to British, whose lists differ: neither writes a comma
// before "and" here.

import { describe, expect, it } from 'vitest'
import { weekDots, weekOf, weekSaid } from './warm-up-days'

/** Monday 28 September to Sunday 4 October 2026. */
const [MON, TUE, WED, THU, FRI, SAT, SUN] = weekOf('2026-10-01')

const said = (today: string, warmed: readonly string[]): string =>
  weekSaid(weekDots(warmed, today)!)

describe('one day warmed up', () => {
  it.each([
    [MON, 'Warmed up this week: Monday'],
    [TUE, 'Warmed up this week: Tuesday'],
    [WED, 'Warmed up this week: Wednesday'],
    [THU, 'Warmed up this week: Thursday'],
    [FRI, 'Warmed up this week: Friday'],
    [SAT, 'Warmed up this week: Saturday'],
  ])('%s is said by its name', (day, line) => {
    expect(said(SUN, [day])).toBe(line)
  })

  it('Sunday too, on the Monday that starts its week', () => {
    expect(said(MON, [SUN])).toBe('Warmed up this week: Sunday')
  })

  it.each([MON, TUE, WED, THU, FRI, SAT, SUN])(
    '%s is "today" while it is the day it is',
    (day) => {
      expect(said(day, [day])).toBe('Warmed up this week: today')
    },
  )
})

describe('more than one', () => {
  it.each([
    [THU, [MON, THU], 'Monday and today'],
    [SUN, [SAT, SUN], 'Saturday and today'],
    [WED, [MON, TUE], 'Monday and Tuesday'],
    [WED, [MON, TUE, WED], 'Monday, Tuesday and today'],
    [SUN, [TUE, THU, SAT], 'Tuesday, Thursday and Saturday'],
    [THU, [MON, TUE, WED, THU], 'Monday, Tuesday, Wednesday and today'],
    [
      SUN,
      [MON, TUE, WED, THU, FRI, SAT, SUN],
      'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday and today',
    ],
    // A phone in another time zone sang on the days ahead.
    [MON, [MON, TUE], 'today and Tuesday'],
    [TUE, [MON, TUE, SUN], 'Monday, today and Sunday'],
  ])('on %s, %j', (today, warmed, list) => {
    expect(said(today, warmed)).toBe(`Warmed up this week: ${list}`)
  })
})
