// ============================================================
// Party TV notices — what stands at the foot of the page, and how long
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicState } from '../src/protocol'
import { createNotices, troubleOn } from './tv-notice'

const says = (id: number, text: string): PublicState =>
  ({ notice: { id, text } }) as PublicState
const QUIET = { notice: null } as PublicState

describe('what the room has to say', () => {
  const onChange = vi.fn()
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
    vi.clearAllMocks()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('stands for eight seconds, and once', () => {
    const notices = createNotices(onChange)
    notices.take(QUIET)
    notices.take(says(1, 'Skipped'))
    expect(notices.text()).toBe('Skipped')
    vi.advanceTimersByTime(7999)
    expect(notices.text()).toBe('Skipped')
    vi.advanceTimersByTime(1)
    expect(notices.text()).toBe('')
    expect(onChange).toHaveBeenCalledTimes(1)
    // The room says it with every word it sends until the next one.
    notices.take(says(1, 'Skipped'))
    expect(notices.text()).toBe('')
  })

  it('a second one gets its own eight seconds', () => {
    const notices = createNotices(onChange)
    notices.take(QUIET)
    notices.take(says(1, 'One'))
    vi.advanceTimersByTime(5000)
    notices.take(says(2, 'Two'))
    vi.advanceTimersByTime(5000)
    expect(notices.text()).toBe('Two')
    vi.advanceTimersByTime(3000)
    expect(notices.text()).toBe('')
  })

  it('a page that was reloaded, or comes back, doesn’t repeat an old one', () => {
    const notices = createNotices(onChange)
    expect(notices.isFirst()).toBe(true)
    notices.take(says(4, 'Old'))
    expect(notices.isFirst()).toBe(false)
    expect(notices.text()).toBe('')
    notices.startOver()
    expect(notices.isFirst()).toBe(true)
    notices.take(says(5, 'Said to the other tab'))
    expect(notices.text()).toBe('')
    notices.take(says(6, 'New'))
    expect(notices.text()).toBe('New')
  })
})

describe('what is wrong', () => {
  const FINE = { isOnline: true, isBoardStuck: false, hasNoYouTube: false }

  it('the scoreboard says that the TV has lost the room, or that it didn’t load', () => {
    expect(troubleOn('board', FINE)).toBe('')
    expect(troubleOn('board', { ...FINE, isBoardStuck: true })).toBe(
      'The scoreboard didn’t load. Trying again.',
    )
    expect(
      troubleOn('board', { ...FINE, isOnline: false, isBoardStuck: true }),
    ).toBe('Reconnecting')
  })

  it('the other pages say it in their corner', () => {
    const lost = { ...FINE, isOnline: false, isBoardStuck: true }
    for (const screen of ['idle', 'waiting', 'score', 'playing'])
      expect(troubleOn(screen, lost)).toBe('')
  })

  it('without YouTube the first page says so, and no other', () => {
    const blocked = { ...FINE, hasNoYouTube: true }
    expect(troubleOn('welcome', blocked)).toBe(
      'YouTube didn’t load. This network may block it.',
    )
    expect(troubleOn('idle', blocked)).toBe('')
  })
})
