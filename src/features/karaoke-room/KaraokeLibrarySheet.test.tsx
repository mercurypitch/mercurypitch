// ============================================================
// The library sheet: one vertical list, songs named as songs (§3, K7)
// ============================================================

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { ImportRow } from './karaoke-import-queue'
import type { RoomSong } from './karaoke-room-library'
import { formatSongDuration, KaraokeLibrarySheet } from './KaraokeLibrarySheet'

// The phone's songs, removed in a build without Cloud by the session store
// alone; and the import's queue, which such a build never draws.
const phone = vi.hoisted(() => ({
  deleted: [] as string[],
  /** Whether a delete lands: all of the song is gone (REQ-DRV-021). */
  lands: true,
  rows: [] as ImportRow[],
  queueRemoved: [] as string[],
  notices: [] as string[],
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  deleteUvrSession: async (id: string) => {
    phone.deleted.push(id)
    return Promise.resolve(phone.lands)
  },
}))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: (message: string) => {
    phone.notices.push(message)
  },
}))
vi.mock('./karaoke-import-queue', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  importRows: () => phone.rows,
  removeImportedSong: async (id: string) => {
    phone.queueRemoved.push(id)
    return Promise.resolve(true)
  },
}))

const example = (
  sessionId: string,
  title: string,
  durationSec: number,
): RoomSong => ({
  sessionId,
  title,
  artist: 'Josh Woodward',
  durationSec,
  credit: 'Josh Woodward · CC BY 4.0',
  kind: 'example',
  stems: { vocal: '/v.m4a', instrumental: '/i.m4a' },
})

const GOODBYE = example('karaoke-night-demo', 'Goodbye to Spring', 246)
const JOSEPHINE = example(
  'karaoke-night-demo:josephine',
  "I'll Be Right Behind You, Josephine",
  258,
)
const MINE: RoomSong = {
  sessionId: 'mine',
  title: 'My Song',
  artist: null,
  durationSec: 201,
  credit: null,
  kind: 'yours',
  stems: { vocal: 'blob:v', instrumental: 'blob:i' },
}

afterEach(() => {
  cleanup()
  phone.deleted = []
  phone.lands = true
  phone.rows = []
  phone.queueRemoved = []
  phone.notices = []
})

function open(songs: RoomSong[], currentId: string | null = null) {
  const onPick = vi.fn()
  const close = vi.fn()
  render(() => (
    <KaraokeLibrarySheet
      isOpen
      close={close}
      songs={() => songs}
      currentId={() => currentId}
      onPick={onPick}
    />
  ))
  return { onPick, close, sheet: screen.getByTestId('karaoke-library') }
}

const rowFor = (title: string): HTMLElement =>
  screen.getByRole('button', { name: new RegExp(`^${title}`, 'u') })

describe('the library sheet', () => {
  it('lists your songs, then the examples, each under its heading', () => {
    const { sheet } = open([MINE, GOODBYE, JOSEPHINE])

    const headings = within(sheet)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent)
    expect(headings).toEqual(['Your songs', 'Examples'])
    const titles = within(sheet)
      .getAllByTestId('karaoke-library-row')
      .map((row) => row.dataset.session)
    expect(titles).toEqual([
      'mine',
      'karaoke-night-demo',
      'karaoke-night-demo:josephine',
    ])
  })

  it('has no heading for your songs while there are none', () => {
    const { sheet } = open([GOODBYE, JOSEPHINE])

    expect(within(sheet).queryByText('Your songs')).toBeNull()
    expect(within(sheet).getByText('Examples')).toBeTruthy()
  })

  it('imports nothing in a build without Cloud, and keeps Remove for a song the phone holds', () => {
    // A song that expired on the server, from a build that had Cloud: this
    // build draws no queue, so nothing offers to separate it again.
    phone.rows = [
      {
        sessionId: 'lanterns',
        title: 'Lanterns on the Water',
        state: { kind: 'failed', reason: 'expired' },
      },
    ]
    const { sheet } = open([MINE, GOODBYE])

    expect(within(sheet).queryByTestId('karaoke-import')).toBeNull()
    expect(sheet.textContent).not.toMatch(
      /Songs you import appear here|Separate again|Try again|uses a song|Lanterns/u,
    )
    expect(
      within(sheet)
        .getAllByRole('button', { name: /^More for/u })
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(['More for My Song'])
    fireEvent.click(
      within(sheet).getByRole('button', { name: 'More for My Song' }),
    )
    const items = within(
      within(sheet).getByRole('menu', { name: 'My Song' }),
    ).getAllByRole('menuitem')
    expect(items.map((item) => item.textContent)).toEqual([
      'Remove from this phone',
    ])

    fireEvent.click(items[0] as HTMLElement)
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(phone.deleted).toEqual(['mine'])
    expect(phone.queueRemoved).toEqual([])
  })

  it('names the song, its credit and its length', () => {
    open([GOODBYE])

    const row = rowFor('Goodbye to Spring')
    expect(row.textContent).toContain('Goodbye to Spring')
    expect(row.textContent).toContain('Josh Woodward · CC BY 4.0')
    expect(row.textContent).toContain('4:06')
  })

  it('says the examples are part of the app, under the examples', () => {
    open([MINE, GOODBYE])

    const note = screen.getByText(
      'Part of the app: they play with the phone offline.',
    )
    expect(note.closest('section')?.querySelector('h3')?.textContent).toBe(
      'Examples',
    )
  })

  it('marks the song on the stage, and only that one', () => {
    open([GOODBYE, JOSEPHINE], JOSEPHINE.sessionId)

    expect(
      rowFor("I'll Be Right Behind You").getAttribute('aria-current'),
    ).toBe('true')
    expect(rowFor('Goodbye to Spring').hasAttribute('aria-current')).toBe(false)
  })

  it('cues the song tapped', () => {
    const { onPick } = open([GOODBYE, JOSEPHINE], GOODBYE.sessionId)

    fireEvent.click(rowFor("I'll Be Right Behind You"))

    expect(onPick).toHaveBeenCalledWith(JOSEPHINE)
  })

  it('closes from its own button', () => {
    const { close } = open([GOODBYE])

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(close).toHaveBeenCalled()
  })
})

describe('a song length', () => {
  it('is minutes and two-digit seconds', () => {
    expect(formatSongDuration(246)).toBe('4:06')
    expect(formatSongDuration(285)).toBe('4:45')
    expect(formatSongDuration(59.6)).toBe('1:00')
    expect(formatSongDuration(7)).toBe('0:07')
  })

  it('is nothing when the song does not know it', () => {
    expect(formatSongDuration(null)).toBeNull()
    expect(formatSongDuration(0)).toBeNull()
  })
})

describe('the library sheet, on an iPad', () => {
  it('says the examples play with the iPad offline', () => {
    const restore = actAsIpad()
    try {
      const { sheet } = open([MINE, GOODBYE])

      expect(
        screen.getByText('Part of the app: they play with the iPad offline.'),
      ).toBeTruthy()
      expect(sheet.textContent).not.toMatch(/\bphones?\b/iu)
    } finally {
      restore()
    }
  })
})

describe("a song of the singer's own, removed", () => {
  /** The sheet with one song of theirs, and its Remove pressed. */
  function askToRemove() {
    const { close, sheet } = open([MINE, GOODBYE])
    fireEvent.click(
      within(sheet).getByRole('button', { name: 'More for My Song' }),
    )
    fireEvent.click(
      within(sheet).getByRole('menuitem', { name: 'Remove from this phone' }),
    )
    return { close, sheet, question: screen.getByRole('alertdialog') }
  }

  it('asks first, and says which song and that it is for good', () => {
    const { sheet, question } = askToRemove()

    expect(question.textContent).toBe(
      'Delete this song?My SongIt leaves this phone, with everything made from it. This cannot be undone.Cancel Delete',
    )
    expect(phone.deleted).toEqual([])
    // Its menu is closed behind the question.
    expect(within(sheet).queryByRole('menu')).toBeNull()
  })

  it('keeps the song on Cancel, the list open and the focus on its menu', () => {
    const { close, question, sheet } = askToRemove()

    fireEvent.click(within(question).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(phone.deleted).toEqual([])
    expect(close).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(
      within(sheet).getByRole('button', { name: 'More for My Song' }),
    )
  })

  it('takes Escape as a no to the question alone', () => {
    const { close, question } = askToRemove()

    fireEvent.keyDown(question, { key: 'Escape' })

    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(phone.deleted).toEqual([])
    expect(close).not.toHaveBeenCalled()
  })

  it('removes it once on Delete, and says nothing when it is gone', async () => {
    const { close, question } = askToRemove()

    fireEvent.click(within(question).getByRole('button', { name: 'Delete' }))
    await Promise.resolve()

    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(phone.deleted).toEqual(['mine'])
    expect(phone.notices).toEqual([])
    expect(close).not.toHaveBeenCalled()
  })

  it('REQ-DRV-021: warns when some of it stayed, as it can come back', async () => {
    phone.lands = false
    const { question } = askToRemove()

    fireEvent.click(within(question).getByRole('button', { name: 'Delete' }))

    await vi.waitFor(() => {
      expect(phone.notices).toEqual([
        'This song did not fully delete: it can come back after a reload. Delete it again.',
      ])
    })
  })
})
