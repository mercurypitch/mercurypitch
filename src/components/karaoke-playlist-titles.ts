// ============================================================
// Karaoke playlist titles: what a playlist's buttons say in each build
// ============================================================
//
// The playlist gallery and the song drawer draw the same two buttons, and
// what they do depends on the build, so their words are kept here once.
//
// On the web a playlist runs in the studio's mixer, one song into the next,
// and a second button takes it to Karaoke Night. A native build ships no
// Karaoke Night page, so it draws no second button: a navigation there
// leaves the app's one document for a page that is not in the bundle. Its
// studio runs no playlist either: the runner hands the first song to the
// Karaoke room and stops the playlist (UvrPanel.tsx, the block under
// useKaraokePlaylistRunner). So the play button says that there.

import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { KARAOKE_PLAYLISTS } from './karaoke-playlists.messages'

/** The play button's title: what starting a playlist does in this build. */
export function startPlaylistTitle(): string {
  return IS_NATIVE_BUILD
    ? KARAOKE_PLAYLISTS.startTip
    : 'Start this playlist here in the studio'
}

/**
 * The editor's start button, which says in words what the play button says
 * in its title: a native build sings the first song and no more.
 */
export function startPlaylistLabel(): string {
  return IS_NATIVE_BUILD ? KARAOKE_PLAYLISTS.start : 'Start playlist'
}

/** The curtains button's title. The web's alone: see the header. */
export const KARAOKE_NIGHT_PLAYLIST_TITLE =
  'Sing this playlist on Karaoke Night, the theatre stage'
