// ============================================================
// KaraokePlaylistEditor: what a playlist's editor offers in each build
// ============================================================
//
// On the web a playlist runs in the studio, one song into the next, so its
// editor sets how: the play mode, the shuffles, and each singer's vocal
// level and key. A native build sings a playlist's first song in the
// Karaoke room and ends the playlist there (UvrPanel.tsx, the block under
// useKaraokePlaylistRunner), so none of those reach a song. Its editor
// keeps what a phone can use: the order, the singers, what is in the
// list, and a start button that says what it starts.

import { fireEvent, render, screen } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { KaraokePlaylistRecord } from '@/db'
import type * as NativeBuild from '@/lib/native-build'
import { KaraokePlaylistEditor } from './KaraokePlaylistEditor'

const store = vi.hoisted(() => ({
  addItem: vi.fn(),
  getPlaylists: vi.fn(),
  removeItem: vi.fn(),
  reorderItems: vi.fn(),
  setItemKeyShift: vi.fn(),
  setItemShuffleWithinGroup: vi.fn(),
  setItemSinger: vi.fn(),
  setItemVocalVolume: vi.fn(),
  setPlaylistPlayMode: vi.fn(),
  setPlaylistShuffleOrder: vi.fn(),
  songCount: vi.fn(() => 3),
  startPlaylist: vi.fn(),
}))

/** The build: the web's, until a case makes it a native one. */
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

vi.mock('@/stores/karaoke-playlist-store', () => ({
  addItem: store.addItem,
  getPlaylistsReactive: store.getPlaylists,
  removeItem: store.removeItem,
  reorderItems: store.reorderItems,
  setItemKeyShift: store.setItemKeyShift,
  setItemShuffleWithinGroup: store.setItemShuffleWithinGroup,
  setItemSinger: store.setItemSinger,
  setItemVocalVolume: store.setItemVocalVolume,
  setPlaylistPlayMode: store.setPlaylistPlayMode,
  setPlaylistShuffleOrder: store.setPlaylistShuffleOrder,
  playlistSongCount: store.songCount,
  startPlaylist: store.startPlaylist,
  waitingOnlyHere: () => 0,
}))

vi.mock('@/stores/uvr-store', () => ({
  addSessionToGroup: vi.fn(),
  removeSessionFromGroup: vi.fn(),
  getGroupsReactive: () => [
    { id: 'group-1', name: 'Duets', sessionIds: ['session-2', 'session-3'] },
  ],
  getAllUvrSessionsReactive: () => [
    { sessionId: 'session-1', originalFile: { name: 'Valerie' } },
    { sessionId: 'session-2', originalFile: { name: 'Shallow' } },
    { sessionId: 'session-3', originalFile: { name: 'Islands' } },
  ],
}))

vi.mock('@/stores/notifications-store', () => ({
  showNotification: vi.fn(),
}))

const playlist: KaraokePlaylistRecord = {
  id: 'playlist-1',
  name: 'Friday Set',
  createdAt: '2026-07-24T12:00:00.000Z',
  updatedAt: '2026-07-24T12:00:00.000Z',
  items: [
    { id: 'item-1', kind: 'session', refId: 'session-1', singerName: 'Mia' },
    { id: 'item-2', kind: 'group', refId: 'group-1', singerName: 'Duets' },
  ],
}

/** Each checkbox by the words beside it. */
function checkboxLabels(): string[] {
  return screen
    .queryAllByRole('checkbox')
    .map((box) => box.closest('label')?.textContent?.trim() ?? '')
}

/** The editor's text, as a singer reads it. */
function editorText(): string {
  return document.body.textContent ?? ''
}

function renderEditor(): void {
  render(() => <KaraokePlaylistEditor playlistId="playlist-1" />)
}

/** The declarations of the rule of exactly this class, comments gone. */
function rule(name: string): string {
  const sheet = readFileSync(
    'src/components/KaraokePlaylistSidebar.module.css',
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//gu, '')
  return new RegExp(`\\.${name} \\{([^}]*)\\}`, 'u').exec(sheet)?.[1] ?? ''
}

describe('KaraokePlaylistEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    store.getPlaylists.mockReturnValue([playlist])
    localStorage.clear()
    build.native = false
  })

  describe('a song or a group with a name longer than the row', () => {
    // On a phone of 320 px "Josh Woodward · I'll Be Right Behind You,
    // Josephine" was cut off in the middle of a letter: the pill is a flex
    // box, and one draws no ellipsis for words that stand in it as they are.
    it.each(['Valerie', 'Duets (2)'])(
      'has it end in an ellipsis: %s',
      (tip) => {
        renderEditor()

        const pill = screen
          .getAllByTitle(tip)
          .find((element) => element.tagName === 'BUTTON')
        const name = [...(pill?.querySelectorAll('span') ?? [])].find(
          (span) => span.textContent === tip.split(' ')[0],
        )
        expect(name?.className).toContain('pillName')
        expect(rule('pill')).toContain('display: inline-flex')
        expect(rule('pillName')).toMatch(/min-width: 0;/u)
        expect(rule('pillName')).toMatch(/overflow: hidden;/u)
        expect(rule('pillName')).toMatch(/text-overflow: ellipsis;/u)
      },
    )
  })

  it("keeps the start button's sign whole beside a label in two rows", () => {
    renderEditor()

    const start = document.querySelector('button[class*="startBtn"]')
    expect(start?.querySelector('svg')).not.toBeNull()
    expect(rule('startBtn svg')).toMatch(/flex-shrink: 0;/u)
  })

  describe('on the web, where a playlist runs song into song', () => {
    it('sets how the playlist runs: its play mode and its shuffles', () => {
      renderEditor()

      expect(checkboxLabels()).toEqual([
        'Round-robin turns(one song per group/turn)',
        'Shuffle song order',
        'Shuffle within group',
      ])

      const [mode, order, within] = screen.getAllByRole('checkbox')
      fireEvent.click(mode as HTMLElement)
      fireEvent.click(order as HTMLElement)
      fireEvent.click(within as HTMLElement)

      expect(store.setPlaylistPlayMode.mock.calls).toEqual([
        ['playlist-1', 'roundRobin'],
      ])
      expect(store.setPlaylistShuffleOrder.mock.calls).toEqual([
        ['playlist-1', true],
      ])
      expect(store.setItemShuffleWithinGroup.mock.calls).toEqual([
        ['playlist-1', 'item-2', true],
      ])
    })

    it("sets each singer's vocal level and key", () => {
      renderEditor()

      const [mias] = screen.getAllByRole('slider')
      fireEvent.change(mias as HTMLElement, { target: { value: '40' } })
      const [raise] = screen.getAllByRole('button', {
        name: "Raise this entry's key",
      })
      fireEvent.click(raise as HTMLElement)

      expect(screen.getAllByRole('slider')).toHaveLength(2)
      expect(store.setItemVocalVolume.mock.calls).toEqual([
        ['playlist-1', 'item-1', 0.4],
      ])
      expect(store.setItemKeyShift.mock.calls).toEqual([
        ['playlist-1', 'item-1', 1],
      ])
    })

    it('starts the playlist from a button that says Start playlist', () => {
      renderEditor()

      fireEvent.click(screen.getByRole('button', { name: 'Start playlist' }))

      expect(store.startPlaylist.mock.calls).toEqual([['playlist-1']])
    })

    it('says the detailed list brings the reorder and shuffle controls', () => {
      renderEditor()
      const toggle = screen.getByRole('button', { name: 'Compact' })

      fireEvent.click(toggle)

      expect(toggle).toHaveTextContent('Detailed')
      expect(toggle.title).toBe('Show reorder & shuffle controls')
    })
  })

  describe('in a native build, where the first song goes to the Karaoke room', () => {
    beforeEach(() => {
      build.native = true
    })

    it('draws no play mode, no shuffle, no vocal level and no key', () => {
      renderEditor()

      expect(checkboxLabels()).toEqual([])
      expect(screen.queryAllByRole('slider')).toEqual([])
      expect(screen.queryAllByRole('group')).toEqual([])
      expect(editorText()).not.toMatch(/shuffle|round-robin|vocals|\bkey\b/iu)
    })

    it('keeps the order, the singers and what is in the list', () => {
      renderEditor()

      fireEvent.click(screen.getAllByTitle('Move down')[0] as HTMLElement)
      fireEvent.change(screen.getByDisplayValue('Mia'), {
        target: { value: 'Noor' },
      })
      fireEvent.click(screen.getAllByTitle('Remove')[1] as HTMLElement)
      fireEvent.click(screen.getByRole('button', { name: 'Shallow' }))

      expect(store.reorderItems.mock.calls).toEqual([['playlist-1', 0, 1]])
      expect(store.setItemSinger.mock.calls).toEqual([
        ['playlist-1', 'item-1', 'Noor'],
      ])
      expect(store.removeItem.mock.calls).toEqual([['playlist-1', 'item-2']])
      expect(store.addItem.mock.calls).toEqual([
        ['playlist-1', { kind: 'session', refId: 'session-2' }],
      ])
    })

    it('starts nothing once every song in it is deleted', () => {
      store.songCount.mockReturnValueOnce(0)
      renderEditor()
      const start = screen.getByRole<HTMLButtonElement>('button', {
        name: /Sing the first song/u,
      })
      expect(start.disabled).toBe(true)
    })

    it('says what its start button does, and does it', () => {
      renderEditor()

      fireEvent.click(
        screen.getByRole('button', {
          name: 'Sing the first song in the Karaoke room',
        }),
      )

      expect(
        screen.queryByRole('button', { name: 'Start playlist' }),
      ).toBeNull()
      expect(store.startPlaylist.mock.calls).toEqual([['playlist-1']])
    })

    it('says the detailed list brings the reorder controls, and no shuffle', () => {
      renderEditor()
      const toggle = screen.getByRole('button', { name: 'Compact' })

      fireEvent.click(toggle)

      expect(toggle).toHaveTextContent('Detailed')
      expect(toggle.title).toBe('Show reorder controls')
      expect(screen.queryAllByTitle('Move down')).toEqual([])
    })
  })
})
