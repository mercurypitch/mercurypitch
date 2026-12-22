// ============================================================
// The karaoke studio in English, word for word
// ============================================================
//
// "Manage songs", the screen the app pushes over the Karaoke room: its bar,
// with the group the songs are filtered by and the button for its options,
// the two sheets those open, and what it says of a song the room cannot play.
// Every word is held to its whole English where it stands. The panel inside
// has tests of its own (studio-songs-english.test.tsx), so a stand-in takes
// its place here.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/components/UvrPanel', async () => {
  const { PanelStandIn } = await import('./karaoke-studio.fixture')
  return { UvrPanel: PanelStandIn }
})
vi.mock('@/stores/app-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getGroupsReactive: () => [
    { id: 'duets', name: 'Duets', sessionIds: ['song-1'] },
  ],
}))
vi.mock('./karaoke-room-library', () => ({ roomLibrary: () => [] }))

import { setKaraokeActiveGroupId } from '@/stores/app-store'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { saidIn } from '@/tests/helpers/said-in'
import { handed } from './karaoke-studio.fixture'
import { KaraokeStudio } from './KaraokeStudio'

beforeEach(() => {
  setKaraokeActiveGroupId(null)
  setNotifications([])
})
afterEach(cleanup)

const open = (): void => {
  render(() => <KaraokeStudio onDone={vi.fn()} />)
}
const bar = (): string[] => saidIn(screen.getByTestId('karaoke-studio-bar'))
/** Press the button of this name, and read the sheet it opens. */
const sheet = (button: string, name: string): string[] => {
  fireEvent.click(screen.getByRole('button', { name: button }))
  return saidIn(screen.getByRole('dialog', { name }))
}

describe('the bar over the songs', () => {
  it('says which group they are from, and names its options', () => {
    open()
    expect(bar()).toEqual([
      'name: Group: All songs',
      'Group',
      'All songs',
      'name: Studio options',
    ])
    setKaraokeActiveGroupId('duets')
    expect(bar().slice(0, 3)).toEqual(['name: Group: Duets', 'Group', 'Duets'])
    setKaraokeActiveGroupId('a-deleted-group')
    expect(bar()[2]).toBe('All songs')
  })
})

describe('the sheets of the studio', () => {
  it('list the groups under their name', () => {
    open()
    expect(sheet('Group: All songs', 'Group').slice(0, 2)).toEqual([
      'name: Group',
      'Group',
    ])
  })

  it('offer the two views, the guide and the settings', () => {
    open()
    expect(sheet('Studio options', 'Studio options')).toEqual([
      'name: Studio options',
      'Studio options',
      'View',
      'name: Show',
      'Sing',
      'Songs',
      'More',
      'Guide',
      'Settings',
    ])
  })
})

describe('a song the room cannot play', () => {
  it('is said to be one, and why', () => {
    open()
    handed.studio?.onSing('only-a-vocal')
    expect(notifications().map((note) => note.message)).toEqual([
      'This song is missing its vocal or its music, so the room cannot play it.',
    ])
  })
})
