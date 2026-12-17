// Karaoke song library rail tests: a song that is not ready says so by name and state, and a ready one says where it opens.
import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/uvr-store'
import KaraokeGroupsPanel from './KaraokeGroupsPanel'

const library = vi.hoisted(() => ({ songs: [] as unknown[] }))
vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: () => library.songs,
  getGroupsReactive: () => [],
  karaokeActiveGroupId: () => null,
  setKaraokeActiveGroupId: () => undefined,
}))
vi.mock('@/components/SessionGroupTabs', () => ({
  SessionGroupTabs: () => null,
}))

function song(
  sessionId: string,
  name: string,
  status: UvrSession['status'],
): UvrSession {
  return {
    sessionId,
    status,
    progress: 0,
    createdAt: 1,
    originalFile: { name },
  } as unknown as UvrSession
}

describe('KaraokeGroupsPanel song rows', () => {
  afterEach(() => {
    cleanup()
    library.songs = []
    localStorage.clear()
  })

  it('names a song that cannot be sung yet, and why', () => {
    localStorage.setItem('sidebar-karaoke-groups-open', 'true')
    library.songs = [
      song('s1', 'Still Cooking.mp3', 'processing'),
      song('s2', 'Ready Song.mp3', 'completed'),
    ]
    render(() => <KaraokeGroupsPanel />)

    const titles = screen
      .getAllByRole('button')
      .map((button) => button.getAttribute('title'))
    expect(titles).toContain('Still Cooking: processing, not ready to sing yet')
    expect(titles).toContain('Open "Ready Song" on the stage')
  })

  it('says how to start when the library is empty', () => {
    localStorage.setItem('sidebar-karaoke-groups-open', 'true')
    const { container } = render(() => <KaraokeGroupsPanel />)
    expect(container.querySelector('p')?.textContent).toBe(
      'No songs yet. Upload one to get started.',
    )
  })
})
