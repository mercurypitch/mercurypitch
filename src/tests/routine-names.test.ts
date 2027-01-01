// ============================================================
// A daily routine's name, stored and drawn
// ============================================================
//
// The name a routine is stored under is data, the same in every language. A
// screen draws the routines the website has ready from messages, and any
// other by the name it came with.

import { afterEach, describe, expect, it } from 'vitest'
import { dailyRoutines } from '@/data/routine-templates'
import { shownRoutineName } from '@/features/routines/routine-names'
import { useDailyRoutine } from '@/features/routines/use-daily-routine'
import { setAppLocale } from '@/lib/i18n/locale'
import { holdsPlain } from './helpers/plain-letters'

/** The name the session made for the day is stored under. */
const madeToday = (): string => {
  const routine = useDailyRoutine()
  routine.generate()
  return routine.template()!.name
}

afterEach(() => {
  setAppLocale('en')
  useDailyRoutine().reset()
  localStorage.clear()
})

describe('a routine’s name on a screen', () => {
  it('is the stored one, in English', () => {
    const stored = [madeToday(), ...dailyRoutines.map(({ name }) => name)]
    expect(stored.map(shownRoutineName)).toEqual(stored)
  })

  it('is in the language of the page, for every routine we have ready', () => {
    setAppLocale('en-XA')
    const shown = [madeToday(), ...dailyRoutines.map(({ name }) => name)].map(
      shownRoutineName,
    )
    expect(shown.filter((name) => holdsPlain(name))).toEqual([])
  })

  it('is the one it came with, for a routine from somebody else', () => {
    setAppLocale('en-XA')
    expect(shownRoutineName('Scales with Marta')).toBe('Scales with Marta')
  })
})
