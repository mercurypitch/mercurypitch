// ============================================================
// An unlock as it is drawn, in the pseudo-language: pill, chip and stage
// ============================================================
//
// What a singer earned is said on the pill, on a room's chip and, on the
// website, over a drill's stage. Each is raised in English here, in every
// way it is worded, and the app turned while it is up: no letter of it may
// stay plain, a badge's name inside a message among them. The walk is held
// to every message there is (unlocks.messages.ts); the names are the marks'
// own (mark-words.ts).

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { Component } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'

vi.mock('@/lib/unlocks.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { UNLOCKS } = await importOriginal<{ UNLOCKS: object }>()
  return { UNLOCKS: noteAsked('i18n:unlocks', UNLOCKS) }
})

import { UnlockList } from '@/components/room-kit/UnlockChip'
import { useStageNotices } from '@/features/exercises/stage/useStageNotices'
import { setAppLocale } from '@/lib/i18n/locale'
import { PSEUDO_LANGUAGE } from '@/lib/i18n/pseudo'
import { loadMarkWords } from '@/lib/mark-words'
import type { UnlockItem } from '@/stores/notifications-store'
import { resetNotifications, setNotificationPresenter, showNotification, } from '@/stores/notifications-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { NoticePill } from './NoticePill'

const badge = (name: string): UnlockItem => ({ kind: 'badge', name })
const goal = (name: string): UnlockItem => ({ kind: 'achievement', name })

const SETS: ReadonlyArray<
  readonly [what: string, items: readonly UnlockItem[]]
> = [
  ['a badge', [badge('First Victory')]],
  ['an achievement', [goal('Ten Thousand Notes')]],
  ['two badges', [badge('First Victory'), badge('High & Mighty')]],
  ['two achievements', [goal('Night Owl'), goal('Ten Thousand Notes')]],
  ['one of each', [goal('Night Owl'), badge('High & Mighty')]],
  [
    'two of each',
    [
      badge('First Victory'),
      goal('Night Owl'),
      badge('High & Mighty'),
      goal('Ten Thousand Notes'),
    ],
  ],
]

/** Each announced as the grant engine does it, in one moment. */
function announce(items: readonly UnlockItem[]): void {
  for (const unlock of items) {
    showNotification(`Unlocked: ${unlock.name}`, 'success', { unlock })
  }
}

/** Their names as the pseudo-language has them, in the order they came. */
const turned = (items: readonly UnlockItem[]): string[] =>
  items.map(({ name }) => PSEUDO_LANGUAGE.localize(name))

beforeAll(loadMarkWords)

beforeEach(() => {
  resetNotifications()
})

afterEach(() => {
  cleanup()
  resetNotifications()
})

describe('the pill, turned while it is up', () => {
  it.each(SETS)('says %s with no letter in plain English', (_, items) => {
    setNotificationPresenter('pill')
    render(() => <NoticePill />)
    announce(items)
    const body = screen.getByTestId('notice-pill-body')
    expect(plainIn(body)).not.toEqual([])

    setAppLocale('en-XA')

    expect(plainIn(body)).toEqual([])
    expect(body).toHaveTextContent(turned(items).join(', '))
  })
})

describe("a room's chip, turned while it is up", () => {
  it.each(SETS)('says %s with no letter in plain English', (_, items) => {
    const { container } = render(() => (
      <UnlockList items={() => items} testId="room" />
    ))
    fireEvent.click(screen.getByTestId('room-chip'))
    expect(plainIn(container)).not.toEqual([])

    setAppLocale('en-XA')

    expect(plainIn(container)).toEqual([])
    const listed = [...container.querySelectorAll('li')]
    expect(listed.map((row) => row.textContent)).toEqual(
      items.length === 1 ? [] : turned(items),
    )
  })
})

/** What a drill's stage draws of the app's notice. */
const Stage: Component = () => {
  const notice = useStageNotices({
    quiet: () => false,
    takeHolds: () => false,
    example: () => false,
    take: () => null,
  })
  return (
    <div data-testid="stage">
      <b>{notice()?.title}</b>
      <p>{notice()?.line}</p>
    </div>
  )
}

describe("a drill's stage on the website, turned while it is up", () => {
  it.each(SETS)('says %s with no letter in plain English', (_, items) => {
    setNotificationPresenter('toast')
    render(() => <Stage />)
    announce(items)
    const stage = screen.getByTestId('stage')
    expect(plainIn(stage)).toHaveLength(2)

    setAppLocale('en-XA')

    expect(plainIn(stage)).toEqual([])
    expect(stage.querySelector('p')).toHaveTextContent(turned(items).join(', '))
  })
})

describe('the walk', () => {
  it('has come to every message there is by now', () => {
    expect(neverAsked('i18n:unlocks')).toEqual([])
  })
})
