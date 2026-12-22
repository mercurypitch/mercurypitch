// ============================================================
// The song groups in English, word for word
// ============================================================
//
// The row of groups a list of songs is filtered by (SessionGroupTabs.tsx),
// which the studio draws in its Group sheet, with the way to make a group, to
// rename one and to delete one; and the question before a group goes, which
// counts the songs that go with it (GroupDeleteConfirmDialog.tsx): held at
// none, at one and at more. The app and the website draw both, in the same
// words.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const store = vi.hoisted(() => ({
  groups: [] as { id: string; name: string; sessionIds: string[] }[],
}))
vi.mock('@/stores/app-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getGroupsReactive: () => store.groups,
  deleteGroupWithSessions: async () =>
    Promise.reject(new Error('the disk is full')),
}))
const notices = vi.hoisted(() => ({ said: [] as string[] }))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: (said: string) => {
    notices.said.push(said)
  },
}))

import { GroupDeleteConfirmDialog } from '@/components/GroupDeleteConfirmDialog'
import { SessionGroupTabs } from '@/components/SessionGroupTabs'
import { saidIn } from '@/tests/helpers/said-in'

beforeEach(() => {
  notices.said = []
  store.groups = [{ id: 'duets', name: 'Duets', sessionIds: ['a', 'b'] }]
})
afterEach(cleanup)

const row = (): HTMLElement =>
  render(() => (
    <SessionGroupTabs activeGroupId={null} onSelectGroup={vi.fn()} />
  )).container

/** The same groups, as the app's studio lists them. */
const rows = (): HTMLElement =>
  render(() => (
    <SessionGroupTabs rows activeGroupId={null} onSelectGroup={vi.fn()} />
  )).container

describe('the row of groups', () => {
  it('names every song, each group, and the way to a new one', () => {
    expect(saidIn(row())).toEqual([
      'All',
      'Duets2',
      'tip: Delete group',
      'tip: Create new group',
    ])
  })

  it('offers a held group a new name, or its end', () => {
    const groups = row()
    fireEvent.contextMenu(screen.getByTestId('group-tab-duets'))
    expect(saidIn(groups)).toEqual([
      'All',
      'Duets2',
      'tip: Delete group',
      ' Rename',
      ' Delete group and its songs',
      'tip: Create new group',
    ])
  })

  it('asks a new group for its name', () => {
    const groups = row()
    fireEvent.click(screen.getByTestId('group-tab-add'))
    expect(saidIn(groups)).toEqual([
      'All',
      'Duets2',
      'tip: Delete group',
      'hint: Group name',
      'tip: Save',
      'tip: Cancel',
    ])
  })

  // The app's studio lists them in a sheet, for a finger: no mouse comes over
  // a cross to show it, and an iPhone opens no menu for a held press.
  it('stands one a line in the app, its buttons in sight and in words', () => {
    const listed = rows()
    expect(saidIn(listed)).toEqual([
      'All',
      'Duets2',
      'tip: Rename',
      'tip: Delete group',
      'Create new group',
    ])
    fireEvent.click(screen.getByTestId('group-tab-rename-duets'))
    expect(listed.querySelector('input')?.value).toBe('Duets')
    expect(saidIn(listed)).toEqual([
      'All',
      'tip: Save',
      'tip: Cancel',
      'Create new group',
    ])
  })

  it('says when a group would not go, and what became of its songs', async () => {
    row()
    fireEvent.click(screen.getByTestId('group-tab-delete-duets'))
    fireEvent.click(screen.getByTestId('confirm-delete'))
    await waitFor(() =>
      expect(notices.said).toEqual([
        'Could not delete the group. Your songs are still available.',
      ]),
    )
  })
})

describe('the question before a group goes', () => {
  const question = (songCount: number, busy = false): string[] => {
    render(() => (
      <GroupDeleteConfirmDialog
        target={{ id: 'duets', name: 'Duets', songCount }}
        busy={busy}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    ))
    const lines = saidIn(screen.getByRole('alertdialog'))
    cleanup()
    return lines
  }

  it('says what goes with it: nothing, one song, or more', () => {
    const [none, one, more] = [0, 1, 12].map((songs) => question(songs))
    expect(none).toEqual([
      'Delete "Duets"?',
      'The empty group will be removed. This cannot be undone.',
      'Cancel',
      ' Delete group',
    ])
    expect(one).toEqual([
      'Delete "Duets"?',
      '1 song and its saved stems will be permanently deleted. This cannot be undone.',
      'Cancel',
      ' Delete group',
    ])
    expect(more).toEqual([
      'Delete "Duets"?',
      '12 songs and their saved stems will be permanently deleted. This cannot be undone.',
      'Cancel',
      ' Delete group',
    ])
  })

  it('says that it is going', () => {
    expect(question(1, true).at(-1)).toBe(' Deleting…')
  })
})
