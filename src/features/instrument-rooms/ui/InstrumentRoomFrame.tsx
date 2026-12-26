// ============================================================
// Instrument room frame: door, stage, result and the room's sheets
// ============================================================
//
// What both rooms show alike, over the room's own picture. A room hands in
// its stage, its words and what its songs ask for; the rest is here once.

import type { Component, JSX } from 'solid-js'
import { createSignal, Match, onMount, Show, Switch } from 'solid-js'
import { OptionSection, OptionsSheet } from '@/components/mobile/OptionsSheet'
import controls from '@/components/room-stage/room-controls.module.css'
import sheet from '@/components/room-stage/room-sheet.module.css'
import { ChoiceTrack, RoomButton } from '@/components/room-stage/RoomControls'
import { RoomOptionRow, RoomSheetHead } from '@/components/room-stage/RoomSheet'
import { RoomPictureSheet } from '@/features/backgrounds/RoomPictureSheet'
import { useBackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import { deviceNoun } from '@/lib/device-noun'
import type { MidiSongPitchedTrack } from '@/lib/midi-song'
import type { RoomSong, SongRoom } from '@/lib/room-songs/room-song'
import type { ActiveTab } from '@/stores/ui-store'
import type { InstrumentRoom } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import { useRoomShell } from '../room-host'
import { barLeft } from '../song-facts'
import type { HandPair } from './ChooseSheet'
import { ChooseSheet } from './ChooseSheet'
import { PausePlate } from './PausePlate'
import { ReadingCard } from './ReadingCard'
import styles from './room-ui.module.css'
import { RoomDoor } from './RoomDoor'
import { RunResult, speedKey, SPEEDS } from './RunResult'
import { SongSheet } from './SongSheet'
import { speedWords } from './SpeedButton'

export interface RoomWords {
  readonly promise: string
  readonly reads: string | null
  /** What the room opens, as a sentence, and as a row's second line. */
  readonly opens: string
  readonly filesHint: string
  /** Why a run counted nothing. */
  readonly unmarked: string
}

interface InstrumentRoomFrameProps {
  kind: SongRoom
  tab: ActiveTab
  room: InstrumentRoom
  words: () => RoomWords
  isOurs: (song: RoomSong) => boolean
  /** The part or the hands a song is played with, in words. */
  partOf: (song: RoomSong) => string
  partsOf: (song: RoomSong) => readonly MidiSongPitchedTrack[]
  handsOf: (song: RoomSong) => HandPair | null
  resultMore?: JSX.Element
  /** The room's own rows among the options. */
  options?: JSX.Element
  /** The stage. */
  children: JSX.Element
}

export const SpeedTrack: Component<{ room: InstrumentRoom }> = (props) => (
  <ChoiceTrack
    label={ROOMS.songSpeed}
    choices={SPEEDS.map((speed) => ({
      value: speedKey(speed),
      word: speedWords[speedKey(speed)]!,
    }))}
    value={speedKey(props.room.run.speed())}
    onChoose={(key) => props.room.run.setSpeed(Number(key))}
    testId="room-speed"
  />
)

export const InstrumentRoomFrame: Component<InstrumentRoomFrameProps> = (
  props,
) => {
  const { room } = props
  const [songsOpen, setSongsOpen] = createSignal(false)
  const [optionsOpen, setOptionsOpen] = createSignal(false)
  const [pictureOpen, setPictureOpen] = createSignal(false)
  const [changing, setChanging] = createSignal(false)
  const background = useBackgroundSurfaceController(props.kind, pictureOpen)
  let picker!: HTMLInputElement

  /** The room goes by the name of the picture it is drawn with. */
  const name = (): string => {
    const id = background.resolved().id
    return (
      background.options().find((option) => option.id === id)?.label ??
      (props.kind === 'piano' ? ROOMS.piano : ROOMS.guitar)
    )
  }
  const pickFile = (): void => {
    room.closeReading()
    picker.click()
  }

  const closeSheet = (): boolean => {
    const open: [() => boolean, () => void][] = [
      [() => room.reading() !== null, room.closeReading],
      [changing, () => setChanging(false)],
      [room.choosing, room.stopChoosing],
      [pictureOpen, () => setPictureOpen(false)],
      [songsOpen, () => setSongsOpen(false)],
      [optionsOpen, () => setOptionsOpen(false)],
    ]
    const top = open.find(([isOpen]) => isOpen())
    top?.[1]()
    return top !== undefined
  }

  const title = (): string => {
    const song = room.song()
    return room.view() === 'door' || song === null
      ? name()
      : ROOMS.songAndPart({ song: song.name, part: props.partOf(song) })
  }
  useRoomShell({
    tab: props.tab,
    room,
    title,
    chipIcon: props.kind,
    chipLabel: () =>
      room.view() === 'door'
        ? undefined
        : ROOMS.chipToSongs({ songAndPart: title() }),
    optionsLabel: () => ROOMS.options,
    openOptions: () => {
      if (room.view() === 'stage') room.pause()
      setOptionsOpen(true)
    },
    openChip: () => {
      if (room.view() === 'door') setPictureOpen(true)
      else setSongsOpen(true)
    },
    closeSheet,
  })
  onMount(() => void room.refresh())

  const parked = () => {
    const one = room.parked()
    return one === null ? null : { song: one.name, bar: barLeft(one) ?? 1 }
  }

  return (
    <div
      class={`${controls.room} ${styles.room}`}
      data-testid={`${props.kind}-room`}
      data-view={room.view()}
      data-room-treatment={background.resolved().treatment}
      style={background.resolvedStyle()}
    >
      <div class={styles.cover} data-room-background />
      <div
        class={styles.veil}
        data-room-scrim
        data-deep={room.view() !== 'door'}
      />
      <input
        ref={picker}
        type="file"
        class={styles.file}
        tabIndex={-1}
        aria-hidden="true"
        data-testid="room-file"
        // No accept list: a phone greys out the very files it does not know,
        // and Guitar Pro's are among them. What comes in is looked at instead.
        onChange={(event) => {
          const [file] = event.currentTarget.files ?? []
          event.currentTarget.value = ''
          if (file === undefined) return
          setSongsOpen(false)
          void room.openFile(file)
        }}
      />

      <Switch>
        <Match when={room.view() === 'door'}>
          <RoomDoor
            name={name()}
            kind={props.kind === 'piano' ? ROOMS.piano : ROOMS.guitar}
            promise={props.words().promise}
            reads={props.words().reads}
            sends={ROOMS.sends(deviceNoun())}
            parked={parked()}
            onPick={() => setSongsOpen(true)}
            onCarryOn={() => {
              const one = room.parked()
              if (one !== null) room.carryOn(one)
            }}
          />
        </Match>
        <Match when={room.view() === 'stage'}>
          {props.children}
          <Show when={room.run.phase() === 'paused'}>
            <PausePlate
              bar={room.bar()}
              onFromBar={(bar) => room.playFromBar(bar)}
              onFromTop={() => room.playFromBar(0)}
            />
          </Show>
        </Match>
        <Match when={room.view() === 'result' ? room.result() : null}>
          {(result) => (
            <RunResult
              result={result()}
              unmarked={props.words().unmarked}
              onPlayBar={(bar) => room.again(bar)}
              onAgain={() => room.again()}
              more={props.resultMore}
            />
          )}
        </Match>
      </Switch>

      <Show when={room.reading()}>
        {(reading) => (
          <ReadingCard
            reading={reading()}
            opens={props.words().opens}
            onClose={() => room.closeReading()}
            onPickAnother={pickFile}
          />
        )}
      </Show>
      <Show
        when={
          room.unkept() && room.run.phase() !== 'playing' ? room.song() : null
        }
      >
        {(song) => (
          <p class={styles.notice} role="status" data-testid="room-unkept">
            {ROOMS.notKept({ song: song().name })}
          </p>
        )}
      </Show>

      <SongSheet
        isOpen={songsOpen()}
        close={() => setSongsOpen(false)}
        songs={room.songs()}
        isOurs={props.isOurs}
        parked={room.parked()}
        currentId={room.view() === 'door' ? null : (room.song()?.id ?? null)}
        partOf={props.partOf}
        filesHint={props.words().filesHint}
        formats={props.words().opens}
        onPick={(song) => {
          setSongsOpen(false)
          room.pick(song)
        }}
        onCarryOn={(song) => {
          setSongsOpen(false)
          room.carryOn(song)
        }}
        onOpenFile={pickFile}
        onRemove={(song) => void room.remove(song)}
      />

      <Show when={room.song()}>
        {(song) => (
          <ChooseSheet
            isOpen={room.choosing() || changing()}
            close={() => {
              room.stopChoosing()
              setChanging(false)
            }}
            song={song()}
            hands={props.handsOf(song())}
            parts={props.partsOf(song())}
            onHands={(hands) => room.change({ hands })}
            onPart={(scoreTrackId) =>
              room.change({
                scoreTrackId,
                backingTrackIds: song().song.tracks.map(({ id }) => id),
              })
            }
            onUnderneath={(backingTrackIds) => room.change({ backingTrackIds })}
            onPlay={() => {
              setChanging(false)
              if (room.choosing()) room.begin()
              else room.play()
            }}
          />
        )}
      </Show>

      <OptionsSheet
        isOpen={optionsOpen()}
        close={() => setOptionsOpen(false)}
        ariaLabel={ROOMS.options}
      >
        <div class={sheet.options} data-testid="room-options">
          <RoomSheetHead
            title={ROOMS.options}
            onClose={() => setOptionsOpen(false)}
          />
          <OptionSection label={ROOMS.practice}>
            <RoomOptionRow label={ROOMS.songSpeed}>
              <SpeedTrack room={room} />
            </RoomOptionRow>
            <Show when={room.view() === 'door' ? null : room.song()}>
              {(song) => (
                <RoomOptionRow
                  label={
                    props.handsOf(song()) === null ? ROOMS.part : ROOMS.hands
                  }
                  sub={props.partOf(song())}
                >
                  <RoomButton
                    kind="line"
                    onClick={() => {
                      setOptionsOpen(false)
                      setChanging(true)
                    }}
                    testId="room-change-part"
                  >
                    {ROOMS.change}
                  </RoomButton>
                </RoomOptionRow>
              )}
            </Show>
            {props.options}
          </OptionSection>
        </div>
      </OptionsSheet>

      <RoomPictureSheet
        isOpen={pictureOpen()}
        close={() => setPictureOpen(false)}
        background={background}
        label={ROOMS.pickerSheet}
        title={ROOMS.yourRoom}
        caption={ROOMS.pickerCaption}
        picked={(room) => ROOMS.picked({ room })}
        testId="room-pictures"
      />
    </div>
  )
}
