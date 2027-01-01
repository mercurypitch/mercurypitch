// ============================================================
// The Piano room of the phone app
// ============================================================
//
// Upright. The notes fall onto the keys of one octave, or two while nobody
// plays on the glass, and a note lands when its key goes down in time: on the
// screen, or on a keyboard joined by a cable where the phone takes one.

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, Show } from 'solid-js'
import { RoomButton } from '@/components/room-stage/RoomControls'
import { RoomOptionRow, RoomSwitch } from '@/components/room-stage/RoomSheet'
import { TAB_PIANO } from '@/features/tabs/constants'
import type { MidiSongPitchedTrack } from '@/lib/midi-song'
import { isPitchedMidiSongTrack } from '@/lib/midi-song'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { alone, canFollow } from '../ear/answerable'
import { createEitherMarks } from '../ear/either-marks'
import { createMicMarks } from '../ear/mic-marks'
import { createRoomListening, delayOf } from '../ear/room-listening'
import type { InstrumentRoom } from '../instrument-room'
import { createInstrumentRoom } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import { hearMine, noteNames, pianoListens, setHearMine, setNoteNames, setPianoListens, } from '../room-choices'
import { useRoomAudio } from '../room-host'
import { drumsAmong, trackOf } from '../song-facts'
import { partName } from '../ui/ChooseSheet'
import { InstrumentRoomFrame } from '../ui/InstrumentRoomFrame'
import type { HandParts } from './piano-hands'
import { askedOf, handParts } from './piano-hands'
import { createPianoMarks } from './piano-marks'
import { pianoPieces } from './piano-pieces'
import type { PianoPlayer } from './piano-player'
import { createPianoPlayer } from './piano-player'
import { PianoStage } from './PianoStage'

const AUDIO_OWNER = 'piano-room'

const partsOf = (song: RoomSong): MidiSongPitchedTrack[] =>
  song.song.tracks.filter(
    (track): track is MidiSongPitchedTrack =>
      isPitchedMidiSongTrack(track) && track.notes.length > 0,
  )
const handed = (song: RoomSong): HandParts =>
  handParts(song.song, song.scoreTrackId)

const HAND_WORDS = {
  left: () => ROOMS.leftHand,
  both: () => ROOMS.bothHands,
  right: () => ROOMS.rightHand,
}
const partOf = (song: RoomSong): string => {
  if (handed(song).hands !== null) return HAND_WORDS[song.hands]()
  const track = trackOf(song.song, song.scoreTrackId)
  return track === null ? ROOMS.piano : partName(song, track)
}

interface PianoRoomProps {
  /** The songs that come with the room; the room's own unless a test says. */
  bundled?: readonly RoomSong[]
}

export const PianoRoom: Component<PianoRoomProps> = (props) => {
  const bundled = props.bundled ?? pianoPieces()
  let player: PianoPlayer | null = null
  let room: InstrumentRoom | null = null
  const [onStage, setOnStage] = createSignal(false)
  /** The hand or part that is on is one the microphone can follow. */
  const [follows, setFollows] = createSignal(false)
  const listening = createRoomListening({
    id: AUDIO_OWNER,
    wanted: [pianoListens, setPianoListens],
    onStage,
    follows,
  })
  const lease = useRoomAudio(
    AUDIO_OWNER,
    () => room?.run.prepareToSuspend() ?? 0,
  )
  const made = createInstrumentRoom({
    room: 'piano',
    lease,
    bundled,
    choiceOf: (song) => {
      const parts = handed(song)
      const asked = askedOf(parts, song.hands)
      // The hand the player leaves to the room always sounds.
      const own =
        parts.hands === null
          ? asked
          : [parts.hands.left.id, parts.hands.right.id]
      const all = [
        ...own.filter((id) => hearMine() || !asked.includes(id)),
        ...parts.underneath.filter((id) => song.backingTrackIds.includes(id)),
      ]
      return {
        askedOf: asked,
        heard: listening.drumsOnly() ? drumsAmong(song.song, all) : all,
      }
    },
    laneOf: (song) =>
      handed(song).hands === null ? (song.scoreTrackId ?? '') : song.hands,
    asks: (song) => handed(song).hands !== null || partsOf(song).length > 1,
    createMarker: (ledger) => {
      // The marker reads the player's keys and the player sounds through the
      // run, which the room is still making: each is reached as it is used.
      const own = createPianoPlayer({
        piano: {
          noteOn: (note) => room?.run.piano.noteOn(note) ?? false,
          noteOff: (note) => room?.run.piano.noteOff(note) ?? false,
        },
        wake: () => room?.run.wake() ?? Promise.resolve(false),
        onPress: () => {
          if (room?.run.phase() === 'playing') ledger.notePlayed()
        },
      })
      player = own
      return createEitherMarks({
        ledger,
        listening: listening.listening,
        keys: (into) => createPianoMarks(own.input, into),
        mic: (into) =>
          createMicMarks({
            ear: listening.ear.open,
            ledger: into,
            within: alone,
            delay: delayOf,
          }),
      })
    },
    beforePlay: listening.beforePlay,
  })
  room = made
  createEffect(() => setOnStage(made.view() === 'stage'))
  createEffect(() => setFollows(canFollow(made.score()?.asked ?? [])))
  const listened = listening.during(made.run)
  const keys = player as PianoPlayer | null

  const pair = createMemo(() => {
    const song = made.song()
    return song === null ? null : handed(song).hands
  })
  const words = () => ({
    promise: ROOMS.pianoPromise,
    reads: ROOMS.pianoReads(keys?.cable === null ? 'keys' : 'cable'),
    opens: ROOMS.pianoOpens,
    filesHint: ROOMS.pianoFiles,
    unmarked: ROOMS.pianoUnmarked(listened() ? 'heard' : 'shut'),
  })

  /** After a run of one hand, the other joins it. */
  const otherHand = (): 'left' | 'right' | null => {
    const song = made.song()
    if (pair() === null || song === null || song.hands === 'both') return null
    return song.hands === 'left' ? 'right' : 'left'
  }

  return (
    <InstrumentRoomFrame
      kind="piano"
      tab={TAB_PIANO}
      room={made}
      words={words}
      isOurs={(song) =>
        bundled.some(({ sourceKey }) => sourceKey === song.sourceKey)
      }
      partOf={partOf}
      partsOf={partsOf}
      handsOf={(song) => handed(song).hands}
      resultMore={
        <Show when={otherHand()}>
          {(hand) => (
            <RoomButton
              kind="word"
              onClick={() => {
                made.change({ hands: 'both' })
                made.again()
              }}
              testId="room-add-hand"
            >
              {ROOMS.addHand(hand())}
            </RoomButton>
          )}
        </Show>
      }
      options={
        <>
          <RoomOptionRow label={ROOMS.noteNames}>
            <RoomSwitch
              label={ROOMS.noteNames}
              on={noteNames()}
              onToggle={() => setNoteNames((on) => !on)}
            />
          </RoomOptionRow>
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
          <Show when={keys?.cable}>
            {(cable) => (
              <RoomOptionRow
                label={ROOMS.cable}
                sub={cable().name() ?? undefined}
              >
                <Show when={cable().name() === null}>
                  <RoomButton
                    kind="line"
                    onClick={() => void cable().connect()}
                    testId="room-connect"
                  >
                    {ROOMS.connect}
                  </RoomButton>
                </Show>
              </RoomOptionRow>
            )}
          </Show>
        </>
      }
    >
      <PianoStage
        room={made}
        listening={listening}
        follows={follows()}
        player={keys!}
        hands={pair() === null ? null : (made.song()?.hands ?? null)}
        leftTrackId={pair()?.left.id ?? null}
        names={noteNames()}
        onNames={() => setNoteNames((on) => !on)}
      />
    </InstrumentRoomFrame>
  )
}
