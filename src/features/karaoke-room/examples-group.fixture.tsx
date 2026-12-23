// ============================================================
// Every place that draws the "Examples" group, for its copy tests
// ============================================================
//
// The group the app puts its example songs in is named by the app, once, in
// the store; a song can be saved without a name, and stands under
// "Unknown". A phone draws the first in the studio (its bar, its list of
// groups, the question before a group goes), on a song's card, in a playlist
// open to edit and in the sync dialog, and the second on the card and in the
// playlist. Each is opened here, over the stores of
// examples-group-stores.fixture.ts, and read whole. The tests of the English
// and of the words in the pseudo-language both start from these.

import { fireEvent, render, screen } from '@solidjs/testing-library'
import { pressTip } from '@/components/__tests__/karaoke-playlists.fixture'
import { openGroups } from '@/components/__tests__/song-card.fixture'
import { KaraokePlaylistEditor } from '@/components/KaraokePlaylistEditor'
import { SessionGroupTabs } from '@/components/SessionGroupTabs'
import { SyncDevicesModal } from '@/components/sync/SyncDevicesModal'
import { UvrSessionResult } from '@/components/UvrSessionResult'
import { setKaraokeActiveGroupId } from '@/stores/app-store'
import { KaraokeStudio } from './KaraokeStudio'

const groups = (): void => {
  render(() => (
    <SessionGroupTabs
      rows
      activeGroupId={null}
      onSelectGroup={() => undefined}
    />
  ))
}
const editor = (): HTMLElement =>
  render(() => <KaraokePlaylistEditor playlistId="friday" />).container

const card = (sessionId: string): HTMLElement =>
  render(() => <UvrSessionResult sessionId={sessionId} />).container

/** Each place, drawn on the page. */
export const PLACES = {
  "the studio's bar": () => {
    setKaraokeActiveGroupId('examples')
    render(() => <KaraokeStudio onDone={() => undefined} />)
  },
  "the studio's groups": groups,
  'the question before the group goes': () => {
    groups()
    fireEvent.click(screen.getByTestId('group-tab-delete-examples'))
  },
  "a song's card, with its groups open": () => {
    openGroups(card('shallow'))
  },
  'the card of a song with no name': () => {
    card('nameless')
  },
  'a playlist, with the group picked for new songs': () => {
    pressTip(editor(), 'Pick this group, then the songs below that go in it')
  },
  'a playlist added to from two lists': () => {
    pressTip(editor(), 'Switch to dropdown view')
  },
  'the sync dialog': () => {
    render(() => <SyncDevicesModal onClose={() => undefined} />)
  },
} satisfies Record<string, () => void>

export type Place = keyof typeof PLACES
