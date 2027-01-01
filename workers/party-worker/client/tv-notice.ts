// ============================================================
// Party TV notices — the one line of words at the foot of the page
// ============================================================
//
// What the room has to say stands there for a few seconds: a song that was
// skipped, and why. Otherwise the page says what is wrong, as long as it is.

import type { PublicState } from '../src/protocol'

const NOTICE_MS = 8000

/** What can be wrong on a page that has no other place to say it. */
export interface Troubles {
  isOnline: boolean
  isBoardStuck: boolean
  hasNoYouTube: boolean
}

export function troubleOn(screen: string, now: Troubles): string {
  if (screen === 'welcome' && now.hasNoYouTube)
    return 'YouTube didn’t load. This network may block it.'
  // It covers the corner that says so on every other page.
  if (screen !== 'board') return ''
  if (!now.isOnline) return 'Reconnecting'
  return now.isBoardStuck ? 'The scoreboard didn’t load. Trying again.' : ''
}

export interface Notices {
  /** Shows each notice once, and not the stale one a reloaded TV finds. */
  take(party: PublicState | null): void
  /** What comes next counts as the first again. */
  startOver(): void
  /** The room hasn't said a word yet. */
  isFirst(): boolean
  text(): string
}

export function createNotices(onChange: () => void): Notices {
  let hasSeenFirst = false
  let shownId = 0
  let text = ''
  let timer = 0
  return {
    take(party) {
      const notice = party === null ? null : party.notice
      if (!hasSeenFirst) {
        hasSeenFirst = true
        shownId = notice === null ? 0 : notice.id
        return
      }
      if (notice === null || notice.id === shownId) return
      shownId = notice.id
      text = notice.text
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        text = ''
        onChange()
      }, NOTICE_MS)
    },
    startOver() {
      hasSeenFirst = false
    },
    isFirst: () => !hasSeenFirst,
    text: () => text,
  }
}
