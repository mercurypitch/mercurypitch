// ============================================================
// The voice-rest timer in each of its phases, for its copy tests
// ============================================================
//
// The pill over the app's foot while the voice works and while it rests,
// and the notice as one phase becomes the other. The clock is the store's
// own, given its seconds by hand. The tests of the English and of the words
// in the pseudo-language both read it from here.

import { render } from '@solidjs/testing-library'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { practiceTimerTick, resetPracticeTimer, setBreakIntervalMin, setPracticeIntervalMin, setPracticeTimerEnabled, } from '@/stores/practice-timer-store'
import { saidIn } from '@/tests/helpers/said-in'
import { PracticeTimerPill } from './PracticeTimerPill'

/** The timer on, at its start, with a break of `rest` after `sing` minutes. */
export function timer(sing: number, rest: number): void {
  resetNotifications()
  setPracticeTimerEnabled(true)
  setPracticeIntervalMin(sing)
  setBreakIntervalMin(rest)
  resetPracticeTimer()
}

export function timerOff(): void {
  setPracticeTimerEnabled(false)
  resetNotifications()
}

/** `seconds` of singing, or of rest. */
export function pass(seconds: number, what: 'singing' | 'resting'): void {
  for (let second = 0; second < seconds; second += 1) {
    practiceTimerTick(what === 'singing')
  }
}

/** The pill, and what it says. */
export function pill(): { element: HTMLElement; said: () => string[] } {
  const element = render(() => <PracticeTimerPill />).container
  return { element, said: () => saidIn(element) }
}

/** What the notices say, the newest last. */
export const noticed = (): string[] =>
  notifications().map((note) => `${note.type}: ${note.message}`)
