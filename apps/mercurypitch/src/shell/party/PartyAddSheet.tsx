// ============================================================
// Party on a TV: the songs to add, in the room's own song list
// ============================================================
//
// This phone's songs first, newest first, then the three examples, which
// the TV has by itself and nothing is sent for.

import type { JSX } from 'solid-js'
import { createEffect, For, Show } from 'solid-js'
import { Sheet } from '@/components/mobile/Sheet'
import roomSheet from '@/components/room-stage/room-sheet.module.css'
import { RoomSheetHead, SongGroup, SongRow, } from '@/components/room-stage/RoomSheet'
import { deviceNoun } from '@/lib/device-noun'
import { EXAMPLE_SONGS } from '../../../../../workers/party-worker/src/example-songs'
import { PARTY } from './party.messages'
import { addExample, addSong, library, refreshLibrary } from './party-songs'

/** "4:06", or null for no known length. */
function length(seconds: number): string | null {
  if (!Number.isFinite(seconds) || seconds <= 0) return null
  const whole = Math.round(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

export function PartyAddSheet(props: {
  isOpen: boolean
  close: () => void
}): JSX.Element {
  createEffect(() => {
    if (props.isOpen) void refreshLibrary()
  })
  return (
    <Sheet
      isOpen={props.isOpen}
      close={() => props.close()}
      ariaLabel={PARTY.addSong}
    >
      <div class={roomSheet.sheet} data-testid="party-add-sheet">
        <RoomSheetHead title={PARTY.addSong} onClose={() => props.close()} />
        <Show when={library()}>
          {(songs) => (
            <SongGroup
              title={PARTY.yourSongs}
              foot={
                <Show when={songs().length === 0}>
                  <p class={roomSheet.groupNote}>
                    {PARTY.noSongsHere(deviceNoun())}
                  </p>
                </Show>
              }
            >
              <For each={songs()}>
                {(song) => (
                  <SongRow
                    title={song.title}
                    sub={song.hasLyrics === false ? PARTY.noLyrics : undefined}
                    length={length(song.duration)}
                    songId={song.id}
                    testId="party-pick-song"
                    onPick={() => {
                      props.close()
                      void addSong(song)
                    }}
                  />
                )}
              </For>
            </SongGroup>
          )}
        </Show>
        <SongGroup title={PARTY.exampleSongs}>
          <For each={EXAMPLE_SONGS}>
            {(song) => (
              <SongRow
                title={song.title}
                sub={`${song.artist} · ${song.license}`}
                length={length(song.duration)}
                songId={song.id}
                testId="party-pick-example"
                onPick={() => {
                  props.close()
                  addExample(song.id)
                }}
              />
            )}
          </For>
        </SongGroup>
      </div>
    </Sheet>
  )
}
