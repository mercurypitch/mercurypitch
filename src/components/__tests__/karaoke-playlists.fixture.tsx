// ============================================================
// The studio's playlists, for their copy tests
// ============================================================
//
// The studio lists the karaoke playlists over its songs, and opens one of
// them to edit under its card (KaraokePlaylistGallery.tsx,
// KaraokePlaylistEditor.tsx). The tests of their English and of their words
// in the pseudo-language both start from this one playlist, its songs and its
// group.

import { fireEvent, render } from '@solidjs/testing-library'
import { KaraokePlaylistEditor } from '@/components/KaraokePlaylistEditor'
import { KaraokePlaylistGallery } from '@/components/KaraokePlaylistGallery'
import type { KaraokePlaylistItem, KaraokePlaylistRecord } from '@/db'

export const GROUPS = [
  { id: 'duets', name: 'Duets', sessionIds: ['shallow', 'islands'] },
]

export const SONGS = [
  { sessionId: 'valerie', originalFile: { name: 'Valerie' } },
  { sessionId: 'shallow', originalFile: { name: 'Shallow' } },
  { sessionId: 'islands', originalFile: { name: 'Islands' } },
]

/** A song by itself, then the group: both kinds of row. */
export const ITEMS: KaraokePlaylistItem[] = [
  { id: 'item-1', kind: 'session', refId: 'valerie', singerName: 'Mia' },
  { id: 'item-2', kind: 'group', refId: 'duets' },
]

export function playlist(
  items: KaraokePlaylistItem[] = ITEMS,
): KaraokePlaylistRecord {
  return {
    id: 'friday',
    name: 'Friday set',
    createdAt: '2026-11-03T09:30:00.000Z',
    updatedAt: '2026-11-03T09:30:00.000Z',
    items,
  }
}

/** Every playlist's card, with the way to a new one. */
export function gallery(): HTMLElement {
  return render(() => <KaraokePlaylistGallery />).container
}

/** The one playlist, open to edit. */
export function editor(): HTMLElement {
  return render(() => <KaraokePlaylistEditor playlistId="friday" />).container
}

/** Press the control in `root` that this tip names. */
export function pressTip(root: ParentNode, tip: string): void {
  const control = [...root.querySelectorAll('[title]')].find(
    (element) => element.getAttribute('title') === tip,
  )
  if (control === undefined) throw new Error(`nothing here says "${tip}"`)
  fireEvent.click(control)
}
