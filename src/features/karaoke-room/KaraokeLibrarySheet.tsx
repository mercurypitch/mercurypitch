// ============================================================
// The Karaoke room's library sheet (plan S8 §3, audit K7)
// ============================================================
//
// Opened from the song's title. It replaces zen's song sheet in the room:
// that one listed `originalFile.name`, so an example read as a file name and
// had no credit. Here a row is a song: its title, its artist or the credit
// its licence asks for, and its length. The song on the stage is marked, and
// a tap on another cues it.
//
// Find by singing heads it, where the room offers it (KaraokeFindSheet.tsx).
//
// One vertical list, your songs first and then the examples. No group tabs,
// no playlists (the studio keeps those), and nothing that scrolls sideways:
// a long title wraps.
//
// Where songs can be imported (Stage 2, KARAOKE_IMPORT), Import heads the
// sheet, the queue's rows sit at the top of your songs with what each one
// waits for, and a new song carries a dot until it is first sung (plan §3,
// §6.4). All of that is KaraokeLibraryImports.tsx, reached only through the
// stand-ins below: each is a plain conditional on the constant, which a
// build without Import folds to nothing, and the Stage 2 modules drop out
// of it whole (apps/mercurypitch/vite.config.ts; assert-bundle.mjs STAGE 2
// proves it). A `<Show when={KARAOKE_IMPORT}>` would not: its children are
// a function Rollup cannot see through, so they would stay in that build.
//
// Each of the singer's own songs has one menu item in every build: Remove
// from this phone (KaraokeSongMenu.tsx). A build without Import keeps it
// for the songs a phone holds from one with it, and removes them through
// the session store alone, never the import's queue
// (karaoke-imported-songs.ts removeOwnSong). The owner decided that songs a
// phone already holds keep their Remove in a build without Cloud. It asks
// first, in the studio's words: the song goes for good, and separating it
// again uses another one of the month.

import type { Component } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { KARAOKE_ROOM_CLOUD } from '@/components/karaoke-room.cloud.messages'
import { KARAOKE_STUDIO } from '@/components/karaoke-studio.messages'
import { Sheet } from '@/components/mobile/Sheet'
import roomSheet from '@/components/room-stage/room-sheet.module.css'
import { RoomSheetHead, SongGroup, SongRow, } from '@/components/room-stage/RoomSheet'
import { deviceNoun } from '@/lib/device-noun'
import { KARAOKE_SONG_CARD } from '@/lib/karaoke-song-card.messages'
import { KARAOKE_IMPORT } from '@/lib/native-build'
import { warnUnlessDeleted } from '@/lib/uvr-delete'
import { removeOwnSong } from './karaoke-imported-songs'
import { KARAOKE_ROOM } from './karaoke-room.messages'
import { SingFindGlyph } from './karaoke-room-glyphs'
import type { RoomSong } from './karaoke-room-library'
import { LibraryImportHead, libraryQueueLength, LibraryQueueRows, SongNewMark, } from './KaraokeLibraryImports'
import { OwnSongMenu } from './KaraokeSongMenu'

/** "4:06": minutes and two-digit seconds, or null for no known length. */
export function formatSongDuration(seconds: number | null): string | null {
  if (seconds === null || !Number.isFinite(seconds) || seconds <= 0) return null
  const whole = Math.round(seconds)
  const minutes = Math.floor(whole / 60)
  return `${minutes}:${String(whole % 60).padStart(2, '0')}`
}

const ImportHead: Component = () =>
  KARAOKE_IMPORT ? <LibraryImportHead /> : null

const QueueRows: Component = () =>
  KARAOKE_IMPORT ? <LibraryQueueRows /> : null

const queueLength = (): number => (KARAOKE_IMPORT ? libraryQueueLength() : 0)

const NewMark: Component<{ sessionId: string }> = (props) =>
  KARAOKE_IMPORT ? <SongNewMark sessionId={props.sessionId} /> : null

/** Where imported songs go, while there are none. */
const ImportNote: Component = () =>
  KARAOKE_IMPORT ? (
    <p class={roomSheet.groupNote}>{KARAOKE_ROOM_CLOUD.importsAppear}</p>
  ) : null

interface KaraokeLibrarySheetProps {
  isOpen: boolean
  close: () => void
  songs: () => readonly RoomSong[]
  /** The song on the stage, marked in the list. */
  currentId: () => string | null
  onPick: (song: RoomSong) => void
  /** Find by singing (KaraokeFindSheet); no row without it. */
  onFind?: () => void
}

export const KaraokeLibrarySheet: Component<KaraokeLibrarySheetProps> = (
  props,
) => {
  const yours = (): RoomSong[] =>
    props.songs().filter((song) => song.kind === 'yours')
  const examples = (): RoomSong[] =>
    props.songs().filter((song) => song.kind === 'example')

  const [menuFor, setMenuFor] = createSignal<string | null>(null)
  /** The song Remove asks about, until it is answered. */
  const [asked, setAsked] = createSignal<RoomSong | null>(null)

  const removeAsked = (): void => {
    const song = asked()
    setAsked(null)
    if (song !== null) {
      void removeOwnSong(song.sessionId).then(warnUnlessDeleted)
    }
  }

  const Row: Component<{ song: RoomSong }> = (row) => {
    const current = (): boolean => props.currentId() === row.song.sessionId
    const sub = (): string | null => row.song.credit ?? row.song.artist
    const menuOpen = (): boolean => menuFor() === row.song.sessionId
    return (
      <SongRow
        title={row.song.title}
        mark={<NewMark sessionId={row.song.sessionId} />}
        sub={sub()}
        length={formatSongDuration(row.song.durationSec)}
        current={current()}
        onPick={() => props.onPick(row.song)}
        testId="karaoke-library-row"
        songId={row.song.sessionId}
      >
        <Show when={row.song.kind === 'yours'}>
          <OwnSongMenu
            song={row.song}
            open={menuOpen()}
            onToggle={() => setMenuFor(menuOpen() ? null : row.song.sessionId)}
            onClose={() => setMenuFor(null)}
            onRemove={() => setAsked(row.song)}
          />
        </Show>
      </SongRow>
    )
  }

  return (
    <>
      <Sheet
        isOpen={props.isOpen}
        close={() => props.close()}
        ariaLabel={KARAOKE_STUDIO.viewSongs}
      >
        <div class={roomSheet.sheet} data-testid="karaoke-library">
          <RoomSheetHead
            title={KARAOKE_STUDIO.viewSongs}
            onClose={() => props.close()}
          />

          <Show when={props.onFind}>
            {(find) => (
              <button
                type="button"
                class={`${roomSheet.songRow} ${roomSheet.songRowLead}`}
                onClick={() => find()()}
                data-testid="karaoke-find-open"
              >
                <span class={roomSheet.songArt} aria-hidden="true">
                  <SingFindGlyph />
                </span>
                <span class={roomSheet.songText}>
                  <span class={roomSheet.songTitle}>
                    {KARAOKE_ROOM.findBySinging}
                  </span>
                  <span class={roomSheet.songSub}>
                    {KARAOKE_ROOM.findBySingingHint}
                  </span>
                </span>
              </button>
            )}
          </Show>

          <ImportHead />

          <Show when={KARAOKE_IMPORT || yours().length > 0}>
            <SongGroup
              title={KARAOKE_STUDIO.yourSongs}
              foot={
                <Show when={queueLength() === 0 && yours().length === 0}>
                  <ImportNote />
                </Show>
              }
            >
              <QueueRows />
              <For each={yours()}>{(song) => <Row song={song} />}</For>
            </SongGroup>
          </Show>

          <Show when={examples().length > 0}>
            <SongGroup
              title={KARAOKE_ROOM.examples}
              foot={
                <p class={roomSheet.groupNote}>
                  {KARAOKE_ROOM.examplesNote(deviceNoun())}
                </p>
              }
            >
              <For each={examples()}>{(song) => <Row song={song} />}</For>
            </SongGroup>
          </Show>
        </div>
      </Sheet>
      <ConfirmDialog
        open={asked() !== null}
        title={KARAOKE_SONG_CARD.deleteTitle}
        message={
          <>
            <strong>{asked()?.title}</strong>
            <br />
            {KARAOKE_SONG_CARD.deleteText(deviceNoun())}
          </>
        }
        onConfirm={removeAsked}
        onCancel={() => setAsked(null)}
      />
    </>
  )
}
