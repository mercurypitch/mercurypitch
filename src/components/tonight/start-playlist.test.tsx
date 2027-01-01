// ============================================================
// A playlist started while songs from the stage wait
// ============================================================
//
// A phone that is turned, or a small tablet, shows the wide mixer and the
// sidebar over a list that was made with the plus. Each of their play buttons
// asks before that list goes.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const song = vi.hoisted(() => (sessionId: string) => ({
  sessionId,
  status: 'completed',
  createdAt: 1,
  originalFile: { name: `${sessionId}.mp3` },
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getUvrSession: song,
  getAllUvrSessionsReactive: () => ['ferry', 'tram', 'salt'].map(song),
}))

import { KaraokePlaylistEditor } from '@/components/KaraokePlaylistEditor'
import { KaraokePlaylistSidebar } from '@/components/KaraokePlaylistSidebar'
import KaraokeSetlistsPanel from '@/features/sidebar/panels/KaraokeSetlistsPanel'
import { activePlaylistId, addItem, createPlaylist, deletePlaylist, enqueueSong, getPlaylistsReactive, stopPlaylist, TONIGHT, } from '@/stores/karaoke-playlist-store'
import { answerLeaving, leaving } from './tonight-stage'

const ON_STAGE = { sessionId: 'ferry', songTitle: 'Late Ferry Home' }

let friday = ''
beforeEach(async () => {
  localStorage.clear()
  const list = await createPlaylist('Friday')
  await addItem(list.id, { kind: 'session', refId: 'salt' })
  friday = list.id
})
afterEach(async () => {
  cleanup()
  stopPlaylist()
  for (const list of getPlaylistsReactive().slice())
    await deletePlaylist(list.id)
})

const press = (name: RegExp): void => {
  const button = screen
    .getAllByRole('button')
    .find((each) => name.test(`${each.title} ${each.textContent}`))
  expect(button, String(name)).toBeDefined()
  fireEvent.click(button!)
}

describe.each<[string, () => JSX.Element, () => void]>([
  ['the sidebar', () => <KaraokeSetlistsPanel />, () => press(/Friday/)],
  [
    'the song drawer',
    () => (
      <KaraokePlaylistSidebar
        songs={[]}
        currentSessionId="ferry"
        onClose={() => {}}
      />
    ),
    () => {
      fireEvent.click(screen.getByRole('tab', { name: /Playlists/ }))
      press(/play/i)
    },
  ],
  [
    'the playlist itself',
    () => <KaraokePlaylistEditor playlistId={friday} />,
    () => press(/start playlist/i),
  ],
])('a playlist started from %s', (_where, draw, start) => {
  it('starts at once when nobody waits', () => {
    render(draw)
    start()
    expect([activePlaylistId(), leaving()]).toEqual([friday, null])
  })

  it('asks first when somebody does', () => {
    enqueueSong('tram', 'Mia', ON_STAGE)
    render(draw)
    start()
    expect(activePlaylistId()).toBe(TONIGHT)
    answerLeaving(true)
    expect(activePlaylistId()).toBe(friday)
  })
})
