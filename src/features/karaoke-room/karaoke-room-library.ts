// ============================================================
// The Karaoke room's library: one list, songs named as songs
// ============================================================
//
// Plan S8 §3. The singer's own songs first, newest first, then the examples
// in the order the bundle carries them. One vertical list: no group tabs, no
// playlists in V1.
//
// A row is a song, not a file (audit K7). An example is its title and its
// artist, with the credit its licence asks for wherever it is shown; the
// session row's own name is the file name the old tab showed, and is never
// used here. A song of the singer's own has no tags to read yet, so its title
// is the file's name without the extension until import reads them (§6).

import type { DemoSongManifest } from '@/features/karaoke-night/demo-song'
import { demoIsPlayable, demoSessionId, } from '@/features/karaoke-night/demo-song'
import { isExampleSession } from '@/features/karaoke-night/examples-library'
import { exampleManifests, reseedBundledExamples, } from '@/features/karaoke-night/seed-examples'
import { ensureSessionHydrated } from '@/features/stem-mixer/karaoke-playlist-runner'
import { shownSongName } from '@/lib/saved-names'
import type { UvrSession } from '@/stores/uvr-store'
import { getAllUvrSessionsReactive, uvrSessionsWipeSettled, } from '@/stores/uvr-store'
import { KARAOKE_ROOM } from './karaoke-room.messages'

/** Both stems, as URLs the mixer can open. */
export interface RoomStems {
  readonly vocal: string
  readonly instrumental: string
}

/** One song in the room's library. */
export interface RoomSong {
  readonly sessionId: string
  /** The song's name as the room shows it. */
  readonly title: string
  /**
   * The name as this device keeps it, for a song of the singer's own: what
   * the mixer looks the lyrics up by, and never shown. An example's is its
   * title.
   */
  readonly savedTitle?: string
  readonly artist: string | null
  readonly durationSec: number | null
  /** What the licence asks to be shown with the song, or null. */
  readonly credit: string | null
  readonly kind: 'example' | 'yours'
  /** An example's packaged files. A song of the singer's own carries what
   *  this page has minted, which is nothing after a launch: hydrateSong is
   *  what makes its stems playable. */
  readonly stems: RoomStems
}

/** "Josh Woodward · CC BY 4.0": the artist, then the licence. */
export function exampleCredit(manifest: DemoSongManifest): string | null {
  const artist = manifest.artist.trim()
  const license = (manifest.attribution?.license ?? '').trim()
  if (artist === '' && license === '') return null
  if (license === '') return artist
  if (artist === '') return license
  return `${artist} · ${license}`
}

function exampleSong(manifest: DemoSongManifest): RoomSong {
  return {
    sessionId: demoSessionId(manifest.slug),
    title: manifest.title,
    artist: manifest.artist.trim() === '' ? null : manifest.artist,
    durationSec: manifest.durationSec ?? null,
    credit: exampleCredit(manifest),
    kind: 'example',
    stems: {
      vocal: manifest.stems.vocal ?? '',
      instrumental: manifest.stems.instrumental ?? '',
    },
  }
}

const withoutExtension = (name: string): string =>
  name.replace(/\.[a-z0-9]{1,5}$/iu, '').trim()

function stemDuration(session: UvrSession): number | null {
  const meta = session.stemMeta
  const seconds = meta?.vocal?.duration ?? meta?.instrumental?.duration
  return typeof seconds === 'number' && seconds > 0 ? seconds : null
}

/**
 * A song of the singer's own: separated, and not an example. Its stems are
 * on this phone, and the URLs that play them are not what makes it a song:
 * they are object URLs, minted by the page that saved the stems, and the
 * session's row on disk keeps none (uvr-store's sessionToDbRecord), so a
 * launch reads the row back without them. Asking for them here listed no
 * song of the singer's own after the app started again, only the examples
 * (maff, 25 Oct 2026). hydrateSong mints them when the song is cued.
 */
function ownSong(session: UvrSession): RoomSong | null {
  if (session.status !== 'completed') return null
  if (isExampleSession(session)) return null
  const saved = withoutExtension(session.originalFile?.name ?? '')
  // Read where it is shown: a song without a name is called one in the
  // language the app is in.
  const named = (name: string): string =>
    name === '' ? KARAOKE_ROOM.untitledSong : name
  return {
    sessionId: session.sessionId,
    get title() {
      return named(shownSongName(saved))
    },
    get savedTitle() {
      return named(saved)
    },
    artist: null,
    durationSec: stemDuration(session),
    credit: null,
    kind: 'yours',
    stems: {
      vocal: session.outputs?.vocal ?? '',
      instrumental: session.outputs?.instrumental ?? '',
    },
  }
}

/**
 * The library, in the order the sheet lists it and Next steps through it.
 * Reactive: the session store and the examples' manifests are both signals.
 */
export function roomLibrary(): RoomSong[] {
  const yours = getAllUvrSessionsReactive()
    .map((session) => ({ session, song: ownSong(session) }))
    .filter(
      (entry): entry is { session: UvrSession; song: RoomSong } =>
        entry.song !== null,
    )
    .sort((left, right) => right.session.createdAt - left.session.createdAt)
    .map((entry) => entry.song)
  const examples = exampleManifests().filter(demoIsPlayable).map(exampleSong)
  return [...yours, ...examples]
}

/**
 * Every song was deleted in the studio, which says that the examples stay:
 * put back what the wipe took of them, once it is done.
 */
export async function keepExamples(): Promise<void> {
  await uvrSessionsWipeSettled()
  await reseedBundledExamples()
}

/**
 * The song's stems, playable now. An example's are packaged files; a song of
 * the singer's own keeps its stems in the local db, and the URLs its row
 * carries die with the page that minted them, so they are minted again.
 */
export async function hydrateSong(song: RoomSong): Promise<RoomStems> {
  if (song.kind === 'example') return song.stems
  const session = getAllUvrSessionsReactive().find(
    (candidate) => candidate.sessionId === song.sessionId,
  )
  if (session === undefined) return song.stems
  const hydrated = await ensureSessionHydrated(session)
  return {
    vocal: hydrated.outputs?.vocal ?? song.stems.vocal,
    instrumental: hydrated.outputs?.instrumental ?? song.stems.instrumental,
  }
}
