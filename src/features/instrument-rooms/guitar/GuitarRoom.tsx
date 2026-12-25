// ============================================================
// The Guitar room of the phone app
// ============================================================
//
// Sideways while a song is on: six strings need the width, and a guitarist
// has both hands full, so the phone stands on something. It opens Guitar Pro
// files, which say what string and fret a note is on, and shows one part of
// the song coming down the neck while the others sound underneath.

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, Show } from 'solid-js'
import { RoomOptionRow, RoomSwitch } from '@/components/room-stage/RoomSheet'
import type { GuitarHitResult } from '@/features/guitar/runtime/guitar-performance-contract'
import { TAB_GUITAR } from '@/features/tabs/constants'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { savedMidiSongs } from '@/stores/saved-midi-songs-store'
import { createMicMarks } from '../ear/mic-marks'
import { createRoomListening, delayOf } from '../ear/room-listening'
import type { InstrumentRoom } from '../instrument-room'
import { createInstrumentRoom } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import { namesStrings } from '../reading/song-file'
import { guitarListens, hearMine, setGuitarListens, setHearMine, } from '../room-choices'
import { useRoomAudio, useSideways } from '../room-host'
import { drumsAmong, trackOf } from '../song-facts'
import { partName } from '../ui/ChooseSheet'
import { InstrumentRoomFrame } from '../ui/InstrumentRoomFrame'
import { landedOn, onStrings, partsOnStrings } from './guitar-frets'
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
  const [heard, setHeard] = createSignal<readonly GuitarHitResult[]>([])
  const [onStage, setOnStage] = createSignal(false)
  const listening = createRoomListening({
    id: AUDIO_OWNER,
    wanted: [guitarListens, setGuitarListens],
    onStage,
    follows: () => true,
  })
  const lease = useRoomAudio(
    AUDIO_OWNER,
    () => room?.run.prepareToSuspend() ?? 0,
  )
  const made = createInstrumentRoom({
    room: 'guitar',
    lease,
    bundled,
    choiceOf: ({ song, scoreTrackId, backingTrackIds }) => {
      const own = scoreTrackId === null ? [] : [scoreTrackId]
      const all = hearMine() ? [...own, ...backingTrackIds] : backingTrackIds
      return {
        askedOf: own,
        heard: listening.drumsOnly() ? drumsAmong(song, all) : all,
      }
    },
    laneOf: (song) => song.scoreTrackId ?? '',
    asks: (song) => partsOnStrings(song.song).length > 1,
    settle: onStrings,
    // The web page's list, read and left as it is.
    takeOver: (songs) =>
      songs.takeOver(savedMidiSongs(), (old) => old.tracks.some(namesStrings)),
    createMarker: (ledger) =>
      createMicMarks({
        ear: listening.ear.open,
        ledger,
        delay: delayOf,
        onHeard: (notes) =>
          setHeard((before) => [
            ...before.slice(-7),
            ...notes.map((note) => landedOn(note)),
          ]),
      }),
    beforePlay: listening.beforePlay,
  })
  room = made
  createEffect(() => setOnStage(made.view() === 'stage'))
  useSideways(onStage)

  /** The room listened to the run that is over, for its result to say. */
  const [listenedLast, setListenedLast] = createSignal(false)
  createEffect(() => {
    if (made.run.phase() === 'playing') setListenedLast(listening.listening())
  })

  const part = createMemo(() => {
    const song = made.song()
    return song === null ? null : trackOf(song.song, song.scoreTrackId)
  })
  const words = () => ({
    promise: ROOMS.guitarPromise,
    reads: ROOMS.guitarReads,
    opens: ROOMS.guitarOpens,
    filesHint: ROOMS.guitarFiles,
    unmarked: ROOMS.guitarUnmarked(listenedLast() ? 'heard' : 'shut'),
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
        <RoomOptionRow
          label={ROOMS.hearMine}
          sub={listening.drumsOnly() ? ROOMS.onlyInEars : undefined}
        >
          <RoomSwitch
            label={ROOMS.hearMine}
            on={hearMine()}
            onToggle={() => setHearMine((on) => !on)}
          />
        </RoomOptionRow>
      }
    >
      <Show when={part()}>
        {(track) => (
          <GuitarStage
            room={made}
            part={track()}
            listening={listening}
            heard={heard()}
          />
        )}
      </Show>
    </InstrumentRoomFrame>
  )
}
