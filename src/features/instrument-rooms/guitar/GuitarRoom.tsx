// ============================================================
// The Guitar room of the phone app
// ============================================================
//
// Sideways while a song is on: six strings need the width, and a guitarist
// has both hands full, so the phone stands on something. It opens Guitar Pro
// files, which say what string and fret a note is on, and shows one part of
// the song coming down the neck while the others sound underneath.

import type { Component } from 'solid-js'
import { createMemo, Show } from 'solid-js'
import { RoomOptionRow, RoomSwitch } from '@/components/room-stage/RoomSheet'
import { TAB_GUITAR } from '@/features/tabs/constants'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { savedMidiSongs } from '@/stores/saved-midi-songs-store'
import type { InstrumentRoom } from '../instrument-room'
import { createInstrumentRoom } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import { namesStrings } from '../reading/song-file'
import { hearMine, setHearMine } from '../room-choices'
import { useRoomAudio, useSideways } from '../room-host'
import { trackOf } from '../song-facts'
import { partName } from '../ui/ChooseSheet'
import { InstrumentRoomFrame } from '../ui/InstrumentRoomFrame'
import { onStrings, partsOnStrings } from './guitar-frets'
import { guitarPieces } from './guitar-pieces'
import { GuitarStage } from './GuitarStage'

const AUDIO_OWNER = 'guitar-room'

const partOf = (song: RoomSong): string => {
  const track = trackOf(song.song, song.scoreTrackId)
  return track === null ? ROOMS.guitar : partName(track)
}

interface GuitarRoomProps {
  /** The songs that come with the room; the room's own unless a test says. */
  bundled?: readonly RoomSong[]
}

export const GuitarRoom: Component<GuitarRoomProps> = (props) => {
  const bundled = props.bundled ?? guitarPieces()
  let room: InstrumentRoom | null = null
  const lease = useRoomAudio(
    AUDIO_OWNER,
    () => room?.run.prepareToSuspend() ?? 0,
  )
  const made = createInstrumentRoom({
    room: 'guitar',
    lease,
    bundled,
    choiceOf: ({ scoreTrackId, backingTrackIds }) => {
      const own = scoreTrackId === null ? [] : [scoreTrackId]
      return {
        askedOf: own,
        heard: hearMine() ? [...own, ...backingTrackIds] : backingTrackIds,
      }
    },
    laneOf: (song) => song.scoreTrackId ?? '',
    asks: (song) => partsOnStrings(song.song).length > 1,
    settle: onStrings,
    // The web page's list, read and left as it is.
    takeOver: (songs) =>
      songs.takeOver(savedMidiSongs(), (old) => old.tracks.some(namesStrings)),
    // Nothing listens yet.
    createMarker: () => null,
  })
  room = made
  useSideways(() => made.view() === 'stage')

  const part = createMemo(() => {
    const song = made.song()
    return song === null ? null : trackOf(song.song, song.scoreTrackId)
  })
  const words = () => ({
    promise: ROOMS.guitarPromise,
    reads: null,
    opens: ROOMS.guitarOpens,
    filesHint: ROOMS.guitarFiles,
    unmarked: ROOMS.guitarUnmarked,
  })

  return (
    <InstrumentRoomFrame
      kind="guitar"
      tab={TAB_GUITAR}
      room={made}
      words={words}
      isOurs={(song) =>
        bundled.some(({ sourceKey }) => sourceKey === song.sourceKey)
      }
      partOf={partOf}
      partsOf={(song) => partsOnStrings(song.song)}
      handsOf={() => null}
      options={
        <RoomOptionRow label={ROOMS.hearMine}>
          <RoomSwitch
            label={ROOMS.hearMine}
            on={hearMine()}
            onToggle={() => setHearMine((on) => !on)}
          />
        </RoomOptionRow>
      }
    >
      <Show when={part()}>
        {(track) => <GuitarStage room={made} part={track()} />}
      </Show>
    </InstrumentRoomFrame>
  )
}
