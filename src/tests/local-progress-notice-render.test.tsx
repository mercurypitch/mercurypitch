// The notice only appears in a state that is awkward to reach by hand —
// signed in to an account made on another device, with local practice
// still on this one. So the render path gets its own test: that it shows
// at all, that it names what is actually here, and that dismissing it
// both closes it and makes it stay closed.

import { cleanup, render } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ids = { device: 'device-a', account: 'account-b' }
vi.mock('@/db/services/user-service', () => ({
  getDeviceId: () => ids.device,
  getUserId: () => ids.account,
  authVersion: () => 0,
}))

const { LocalProgressNotice } =
  await import('@/components/account/LocalProgressNotice')
const { clearExerciseHistory, recordExerciseResult } =
  await import('@/stores/exercise-history-store')
const { getSessionHistory, setSessionResults } =
  await import('@/stores/practice-session-store')

/** A practice session as the session store keeps one. */
const aSession = (completedAt: number) => ({
  name: 'Warm-up',
  sessionName: 'Warm-up',
  score: 80,
  practiceItemResult: [],
  itemsCompleted: 1,
  completedAt,
})

/** One rule of the stylesheet: jsdom draws no lines, so two cases read what
 *  the notice asks for. */
function styleOf(selector: string): string {
  const css = readFileSync(
    'src/components/account/LocalProgressNotice.module.css',
    'utf8',
  )
  const rule = css.slice(css.indexOf(`\n${selector} {`))
  return rule.slice(0, rule.indexOf('}'))
}

describe('LocalProgressNotice', () => {
  beforeEach(() => {
    localStorage.clear()
    clearExerciseHistory()
    setSessionResults([])
    ids.device = 'device-a'
    ids.account = 'account-b'
  })

  afterEach(cleanup)

  it('stays out of the way when the account is this device', () => {
    setSessionResults([aSession(1)])
    ids.account = ids.device
    const { queryByTestId } = render(() => <LocalProgressNotice />)
    expect(queryByTestId('local-progress-notice')).toBeNull()
  })

  it('names what is actually on the device, and promises it back', () => {
    setSessionResults([aSession(1)])
    const { getByTestId } = render(() => <LocalProgressNotice />)
    const dialog = getByTestId('local-progress-notice')

    // The count comes from the store, not from the test — the failure
    // this guards against is text wired to the wrong place, or to nothing.
    const n = getSessionHistory().length
    expect(n).toBeGreaterThan(0)
    expect(dialog.textContent).toContain(`${n} practice session`)
    // The reassurance is the point of the whole notice.
    expect(dialog.textContent).toContain('Nothing was deleted')
  })

  it('speaks in the singular about a single session', () => {
    // CLAUDE-JOURNEY-016: the sentence was a fixed template ending in
    // "are", so one thing read "The 1 exercise you did here are".
    setSessionResults([aSession(1)])
    const { getByTestId } = render(() => <LocalProgressNotice />)
    const text = getByTestId('local-progress-notice').textContent ?? ''
    expect(text).toContain('1 practice session you did here is still')
    expect(text).not.toContain('you did here are')
  })

  it('keeps the plural for more than one thing', () => {
    setSessionResults([aSession(1), aSession(2)])
    const { getByTestId } = render(() => <LocalProgressNotice />)
    const text = getByTestId('local-progress-notice').textContent ?? ''
    expect(text).toContain('2 practice sessions you did here are still')
  })

  // The runs went with the account: a phone holding only runs has nothing
  // that stayed behind, so no notice opens over the singer's first screen.
  it('stays out of the way when the only practice here is exercise runs', () => {
    clearExerciseHistory()
    recordExerciseResult({
      type: 'long-note',
      score: 80,
      metrics: {},
      completedAt: 1,
    })
    const { queryByTestId } = render(() => <LocalProgressNotice />)
    expect(queryByTestId('local-progress-notice')).toBeNull()
  })

  it('offers a drafted contact-form request carrying both ids', () => {
    setSessionResults([aSession(1)])
    const { getByTestId } = render(() => <LocalProgressNotice />)
    const link = getByTestId('local-progress-contact')
    const href = link.getAttribute('href') ?? ''
    // Read the query the way the form will. decodeURIComponent would leave
    // the `+` that URLSearchParams writes for a space, and the ids would
    // never match.
    const message = new URL(href).searchParams.get('message') ?? ''

    expect(message).toContain('device: device-a')
    expect(message).toContain('account: account-b')
    // It leaves the app, so it must not take the tab with it.
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('leaves no word alone on the second line of its title', () => {
    expect(styleOf('.title')).toMatch(/\stext-wrap: pretty;/u)
  })

  it('centers the words of its second button, which is a link', () => {
    expect(styleOf('.secondary')).toMatch(/\stext-align: center;/u)
  })

  it('closes on Got it and does not come back', () => {
    setSessionResults([aSession(1)])
    const first = render(() => <LocalProgressNotice />)
    first.getByTestId('local-progress-ok').click()
    expect(first.queryByTestId('local-progress-notice')).toBeNull()
    cleanup()

    // A fresh mount is the next page load: the dismissal has to have
    // reached storage, not just a signal.
    const second = render(() => <LocalProgressNotice />)
    expect(second.queryByTestId('local-progress-notice')).toBeNull()
  })
})
