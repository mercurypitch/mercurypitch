// ============================================================
// An unlock as it is drawn, in English: the pill and a room's chip
// ============================================================
//
// The whole text of each, for one mark and for a set, with names the server
// sends. Pinned before the words moved into messages and the names got a
// table for other languages, and left as it was by both.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { UnlockList } from '@/components/room-kit/UnlockChip'
import type { UnlockItem } from '@/stores/notifications-store'
import { resetNotifications, setNotificationPresenter, showNotification, } from '@/stores/notifications-store'
import { NoticePill } from './NoticePill'

const VICTORY: UnlockItem = {
  kind: 'badge',
  name: 'First Victory',
  icon: 'rocket',
}
const MIGHTY: UnlockItem = {
  kind: 'badge',
  name: 'High & Mighty',
  icon: 'mic',
}
const NOTES: UnlockItem = {
  kind: 'achievement',
  name: 'Ten Thousand Notes',
  icon: 'gem',
}

const SETS: ReadonlyArray<
  readonly [
    what: string,
    items: readonly UnlockItem[],
    said: string,
    names: string | null,
  ]
> = [
  ['a badge', [VICTORY], 'New badge: First Victory', null],
  ['an achievement', [NOTES], 'New achievement: Ten Thousand Notes', null],
  [
    'two badges',
    [VICTORY, MIGHTY],
    '2 new badges',
    'First Victory, High & Mighty',
  ],
  [
    'a badge and an achievement',
    [NOTES, MIGHTY],
    '1 new badge and 1 achievement',
    'Ten Thousand Notes, High & Mighty',
  ],
  [
    'two badges and an achievement',
    [VICTORY, NOTES, MIGHTY],
    '2 new badges and 1 achievement',
    'First Victory, Ten Thousand Notes, High & Mighty',
  ],
]

/** Each announced as the grant engine does it, in one moment. */
function announce(items: readonly UnlockItem[]): void {
  for (const unlock of items) {
    const word = unlock.kind === 'badge' ? 'Badge' : 'Achievement'
    showNotification(`${word} unlocked: ${unlock.name}`, 'success', { unlock })
  }
}

beforeEach(() => {
  resetNotifications()
  setNotificationPresenter('pill')
})

afterEach(() => {
  cleanup()
  resetNotifications()
})

describe('the pill', () => {
  it.each(SETS)('says %s, word for word', (_what, items, said, names) => {
    render(() => <NoticePill />)
    announce(items)
    expect(screen.getByTestId('notice-pill-body').textContent).toBe(
      `${said}${names ?? ''}`,
    )
    expect(screen.queryByTestId('notice-pill-names')?.textContent ?? null).toBe(
      names,
    )
  })
})

describe("a room's chip", () => {
  it.each(SETS)('says %s, word for word', (_what, items, said, names) => {
    render(() => <UnlockList items={() => items} testId="room" />)
    const chip = screen.getByTestId('room-chip')
    expect(chip.textContent).toBe(said)
    fireEvent.click(chip)
    const rows = [
      ...(screen.queryByTestId('room-list')?.querySelectorAll('li') ?? []),
    ]
    expect(rows.map((row) => row.textContent)).toEqual(
      names === null ? [] : items.map(({ name }) => name),
    )
  })
})
