// ============================================================
// Which hands, or which part: asked once, before a song plays
// ============================================================
//
// A song with one part to play never opens this. The choice is kept with the
// song, so the next time it plays at once from the songs, and the options
// behind the gear hold the same sheet.

import type { Component } from 'solid-js'
import { For, Show } from 'solid-js'
import { Sheet } from '@/components/mobile/Sheet'
import sheet from '@/components/room-stage/room-sheet.module.css'
import { ChoiceTrack, RoomButton } from '@/components/room-stage/RoomControls'
import { RoomOptionRow, RoomSheetHead, RoomSwitch, SongGroup, SongRow, } from '@/components/room-stage/RoomSheet'
import type { MidiSongPitchedTrack, MidiSongTrack } from '@/lib/midi-song'
import { isPitchedMidiSongTrack } from '@/lib/midi-song'
import type { Hands, RoomSong } from '@/lib/room-songs/room-song'
import { ROOMS } from '../instrument-rooms.messages'
import { tuningText } from '../song-facts'
import styles from './room-ui.module.css'

export interface HandPair {
  readonly left: MidiSongPitchedTrack
  readonly right: MidiSongPitchedTrack
}

interface ChooseSheetProps {
  isOpen: boolean
  close: () => void
  song: RoomSong
  /** The two hands, where the song has them; then no part is asked for. */
  hands: HandPair | null
  /** The parts this room can put on its stage. */
  parts: readonly MidiSongPitchedTrack[]
  onHands: (hands: Hands) => void
  onPart: (trackId: string) => void
  onUnderneath: (trackIds: readonly string[]) => void
  onPlay: () => void
}

/** The parts of the songs that come with the rooms, in the app's words. */
const OUR_PARTS: Readonly<Record<string, () => string>> = {
  guitar: () => ROOMS.guitar,
  bass: () => ROOMS.bass,
  drums: () => ROOMS.drums,
}

/** A part's name: the app's own word in a song that comes with the rooms, and
 *  what the file says in a player's own. */
export function partName(song: RoomSong, track: MidiSongTrack): string {
  const ours = song.sourceKey.startsWith('room:')
    ? OUR_PARTS[track.id]
    : undefined
  return ours?.() ?? (track.name.trim() || track.instrumentName)
}

/** "E A D G B E, capo 2, 412 notes": what tells two guitars apart. */
export function partLine(track: MidiSongPitchedTrack): string {
  const notes = ROOMS.notes(track.notes.length)
  const tuning = tuningText(track)
  if (tuning === null) return notes
  const fret = track.sourceCapo ?? 0
  return fret > 0
    ? ROOMS.partCapo({ tuning, fret, notes })
    : ROOMS.partLine({ tuning, notes })
}

/** What many files call the parts of a piano. */
const NAMES_A_HAND = /^(?:left|right) hand$/iu

/** The part a hand was taken from, unless the file calls it the same. */
const handLine = (
  song: RoomSong,
  hand: string,
  track: MidiSongPitchedTrack,
): string => {
  const notes = ROOMS.notes(track.notes.length)
  const part = partName(song, track)
  return part.toLowerCase() === hand.toLowerCase() || NAMES_A_HAND.test(part)
    ? notes
    : ROOMS.handLine({ part, notes })
}

const handChoices = (): { value: Hands; word: string }[] => [
  { value: 'left', word: ROOMS.left },
  { value: 'both', word: ROOMS.both },
  { value: 'right', word: ROOMS.right },
]

export const HandsTrack: Component<{
  value: Hands
  onChoose: (hands: Hands) => void
}> = (props) => (
  <ChoiceTrack
    label={ROOMS.whichHands}
    choices={handChoices()}
    value={props.value}
    onChoose={(hands) => props.onChoose(hands)}
    testId="room-hands"
  />
)

export const ChooseSheet: Component<ChooseSheetProps> = (props) => {
  const chosen = (): MidiSongPitchedTrack | undefined =>
    props.parts.find(({ id }) => id === props.song.scoreTrackId)
  const others = (): MidiSongTrack[] => {
    const own = props.hands
    const used =
      own === null ? [props.song.scoreTrackId] : [own.left.id, own.right.id]
    return props.song.song.tracks.filter(({ id }) => !used.includes(id))
  }
  const heard = (id: string): boolean => props.song.backingTrackIds.includes(id)
  const toggle = (id: string): void =>
    props.onUnderneath(
      heard(id)
        ? props.song.backingTrackIds.filter((one) => one !== id)
        : [...props.song.backingTrackIds, id],
    )
  const title = (): string =>
    props.hands === null
      ? ROOMS.whichPart({ song: props.song.name })
      : ROOMS.whichHands
  return (
    <Sheet
      isOpen={props.isOpen}
      close={() => props.close()}
      ariaLabel={title()}
      class={styles.choosePanel}
    >
      <div class={sheet.sheet} data-testid="room-choose">
        <RoomSheetHead title={title()} onClose={() => props.close()} />
        <Show
          when={props.hands}
          fallback={
            <ul class={sheet.songList}>
              <For each={props.parts}>
                {(part) => (
                  <SongRow
                    title={partName(props.song, part)}
                    sub={partLine(part)}
                    current={part.id === props.song.scoreTrackId}
                    onPick={() => props.onPart(part.id)}
                    testId="room-part"
                  />
                )}
              </For>
            </ul>
          }
        >
          {(hands) => (
            <>
              <div class={styles.sheetChoice}>
                <HandsTrack
                  value={props.song.hands}
                  onChoose={(value) => props.onHands(value)}
                />
              </div>
              <div class={sheet.options}>
                <For
                  each={[
                    { hand: ROOMS.leftHand, track: hands().left },
                    { hand: ROOMS.rightHand, track: hands().right },
                  ]}
                >
                  {(row) => (
                    <RoomOptionRow
                      label={row.hand}
                      sub={handLine(props.song, row.hand, row.track)}
                    >
                      {null}
                    </RoomOptionRow>
                  )}
                </For>
              </div>
            </>
          )}
        </Show>
        <Show when={others().length > 0}>
          <SongGroup title={ROOMS.underneath}>
            <For each={others()}>
              {(track) => (
                <li>
                  <RoomOptionRow
                    label={partName(props.song, track)}
                    sub={
                      isPitchedMidiSongTrack(track) ||
                      track.instrumentName === track.name.trim() ||
                      track.name.trim() === ''
                        ? undefined
                        : track.instrumentName
                    }
                  >
                    <RoomSwitch
                      label={ROOMS.hearPart({
                        part: partName(props.song, track),
                      })}
                      on={heard(track.id)}
                      onToggle={() => toggle(track.id)}
                    />
                  </RoomOptionRow>
                </li>
              )}
            </For>
          </SongGroup>
        </Show>
        <div class={styles.sheetFoot}>
          <RoomButton
            kind="main"
            label={
              props.hands === null && chosen() !== undefined
                ? ROOMS.playPart({ part: partName(props.song, chosen()!) })
                : undefined
            }
            onClick={() => props.onPlay()}
            testId="room-choose-play"
          >
            {ROOMS.play}
          </RoomButton>
        </div>
      </div>
    </Sheet>
  )
}
