// ============================================================
// The songs of a room: carry on, in the room, your files
// ============================================================
//
// Three groups in one list. A row says the one thing that decides the tap:
// where a song was left, how long one of the room's is, what a file holds
// and the day it came.

import type { Component } from 'solid-js'
import { createMemo, createSignal, For, Show } from 'solid-js'
import { Sheet } from '@/components/mobile/Sheet'
import sheet from '@/components/room-stage/room-sheet.module.css'
import { RoomSheetHead, SongGroup, SongRow, } from '@/components/room-stage/RoomSheet'
import { RoomSongMenu } from '@/components/room-stage/RoomSongMenu'
import { formatDay } from '@/lib/i18n/format'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { ROOMS } from '../instrument-rooms.messages'
import { barLeft, songFacts } from '../song-facts'
import { FileGlyph } from './glyphs'
import { clockText } from './RoomTransport'

interface SongSheetProps {
  isOpen: boolean
  close: () => void
  songs: readonly RoomSong[]
  /** The ids of the songs that come with the room. */
  isOurs: (song: RoomSong) => boolean
  parked: RoomSong | null
  currentId: string | null
  /** The part or the hands a song is played with. */
  partOf: (song: RoomSong) => string
  filesHint: string
  formats: string
  onPick: (song: RoomSong) => void
  onCarryOn: (song: RoomSong) => void
  onOpenFile: () => void
  onRemove: (song: RoomSong) => void
}

export const SongSheet: Component<SongSheetProps> = (props) => {
  const [menu, setMenu] = createSignal<string | null>(null)
  const ours = createMemo(() => props.songs.filter(props.isOurs))
  const own = createMemo(() => props.songs.filter((one) => !props.isOurs(one)))
  const length = (one: RoomSong): string =>
    clockText(songFacts(one.song).seconds)
  const close = (): void => {
    setMenu(null)
    props.close()
  }
  return (
    <Sheet
      isOpen={props.isOpen}
      close={close}
      ariaLabel={ROOMS.songs}
      snap="tall"
    >
      <div class={sheet.sheet} data-testid="room-songs">
        <RoomSheetHead title={ROOMS.songs} onClose={close} />
        <Show when={props.parked}>
          {(parked) => (
            <SongGroup title={ROOMS.carryOn}>
              <SongRow
                title={parked().name}
                sub={ROOMS.leftAt({
                  part: props.partOf(parked()),
                  bar: barLeft(parked()) ?? 1,
                  bars: songFacts(parked().song).bars,
                })}
                length={length(parked())}
                onPick={() => props.onCarryOn(parked())}
                testId="room-song-parked"
              />
            </SongGroup>
          )}
        </Show>
        <Show when={ours().length > 0}>
          <SongGroup title={ROOMS.inTheRoom}>
            <For each={ours()}>
              {(one) => (
                <SongRow
                  title={one.name}
                  sub={ROOMS.bars(songFacts(one.song).bars)}
                  length={length(one)}
                  current={one.id === props.currentId}
                  onPick={() => props.onPick(one)}
                  testId="room-song"
                />
              )}
            </For>
          </SongGroup>
        </Show>
        <SongGroup
          title={ROOMS.yourFiles}
          foot={<p class={sheet.groupNote}>{props.formats}</p>}
        >
          <SongRow
            title={ROOMS.openFile}
            sub={props.filesHint}
            glyph={<FileGlyph />}
            onPick={() => props.onOpenFile()}
            testId="room-open-file"
          />
          <For each={own()}>
            {(one) => (
              <SongRow
                title={one.name}
                sub={ROOMS.partsAdded(songFacts(one.song).parts, {
                  date: formatDay(new Date(one.addedAt)),
                })}
                length={length(one)}
                current={one.id === props.currentId}
                onPick={() => props.onPick(one)}
                testId="room-song"
              >
                <RoomSongMenu
                  name={one.name}
                  moreLabel={ROOMS.moreFor({ song: one.name })}
                  removeLabel={ROOMS.remove}
                  open={menu() === one.id}
                  onToggle={() =>
                    setMenu((id) => (id === one.id ? null : one.id))
                  }
                  onClose={() => setMenu(null)}
                  onRemove={() => props.onRemove(one)}
                />
              </SongRow>
            )}
          </For>
        </SongGroup>
      </div>
    </Sheet>
  )
}
