// ============================================================
// The Guitar room's stage: the neck, the fret strip, the transport
// ============================================================
//
// The neck is Guitar Night's own highway (Guitar3DStage), on strings, in the
// room's colours and over the room's picture. The room moves its playhead
// once a frame and it draws itself.

import type { Component } from 'solid-js'
import { createMemo, createSignal, onCleanup, onMount, Show } from 'solid-js'
import type { GuitarHitResult } from '@/features/guitar/runtime/guitar-performance-contract'
import { Guitar3DStage } from '@/features/guitar/ui/Guitar3DStage'
import type { TabPresentation } from '@/features/guitar-tab-3d/renderer/TabRenderer'
import { CLEAR_DISPLAY } from '@/features/guitar-tab-3d/renderer/TabRenderer'
import { deviceNoun } from '@/lib/device-noun'
import { deviceTier } from '@/lib/device-tier'
import type { MidiSongPitchedTrack } from '@/lib/midi-song'
import { ownTouch } from '@/lib/own-touch'
import type { RoomListening } from '../ear/room-listening'
import type { InstrumentRoom } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import { MicButton, NotListening, SpeakerFact } from '../ui/Listening'
import ui from '../ui/room-ui.module.css'
import { RoomTransport } from '../ui/RoomTransport'
import { SpeedButton } from '../ui/SpeedButton'
import { useStageLoop } from '../ui/stage-loop'
import { FretStrip } from './FretStrip'
import { neckCamera } from './guitar-camera'
import { fretsAt, highwayNotes, lastFretOf, neckOf } from './guitar-frets'
import styles from './guitar-room.module.css'

interface GuitarStageProps {
  room: InstrumentRoom
  /** The part on the neck. */
  part: MidiSongPitchedTrack
  listening: RoomListening
  /** The notes just heard, for the neck to flash. */
  heard: readonly GuitarHitResult[]
}

/** Two bars of four, as Guitar Night shows of a tab. */
const BEATS_AHEAD = 8
const ON_STRINGS: TabPresentation = 'string-highway'

const sameFrets = (left: readonly number[], right: readonly number[]) =>
  left.length === right.length && left.every((fret, at) => fret === right[at])

export const GuitarStage: Component<GuitarStageProps> = (props) => {
  const { room } = props
  const { run, ledger } = room
  let box!: HTMLDivElement
  let neckBox!: HTMLDivElement
  const [upright, setUpright] = createSignal(false)
  const [aspect, setAspect] = createSignal(3)
  const [beat, setBeat] = createSignal(run.beat())
  const [seconds, setSeconds] = createSignal(0)
  const [frets, setFrets] = createSignal<readonly number[]>([], {
    equals: sameFrets,
  })
  const notes = createMemo(() => highwayNotes(props.part))
  const neck = createMemo(() => neckOf(props.part))
  const barStarts = createMemo(() =>
    (room.score()?.bars ?? []).map(({ startBeat }) => startBeat),
  )
  const lastFret = createMemo(() => lastFretOf(props.part))
  const reduced = (): boolean => deviceTier() === 'low'
  const camera = createMemo(() => neckCamera(aspect()))
  const sounding = (): boolean =>
    run.phase() === 'playing' || run.phase() === 'counting'

  onMount(() => {
    const measure = (): void => {
      setUpright(box.clientHeight > box.clientWidth)
      const { clientWidth, clientHeight } = neckBox
      if (clientWidth > 0 && clientHeight > 0)
        setAspect(clientWidth / clientHeight)
    }
    const watcher = new ResizeObserver(measure)
    watcher.observe(neckBox)
    measure()
    onCleanup(() => watcher.disconnect())
  })

  useStageLoop(
    sounding,
    () => [room.score(), run.phase(), room.bar()],
    () => {
      room.frame()
      const now = run.beat()
      setBeat(now)
      setSeconds(Math.floor(run.secondsAt(now)))
      setFrets(fretsAt(room.score()?.asked ?? [], now))
    },
  )

  return (
    <div
      ref={box}
      class={ui.stage}
      data-paused={run.phase() === 'paused'}
      data-testid="guitar-stage"
    >
      <div class={ui.facts}>
        <span class={ui.where}>
          <span class={ui.fact}>
            {ROOMS.barOf({
              bar: room.bar() + 1,
              bars: room.score()?.bars.length ?? 0,
            })}
          </span>
          <SpeakerFact listening={props.listening} song={room.song()} />
        </span>
        <Show when={ledger.landed() > 0}>
          <span class={ui.fact} data-testid="room-landed">
            {ROOMS.landed(ledger.landed())}
          </span>
        </Show>
      </div>
      <div class={ui.music} ref={(element) => ownTouch(element)}>
        <div ref={neckBox} class={styles.neck} data-testid="guitar-neck">
          <Guitar3DStage
            source={{
              title: () => room.song()?.name ?? '',
              notes,
              timeline: {
                positionSeconds: seconds,
                durationSeconds: () =>
                  run.secondsAt(room.score()?.totalBeats ?? 0),
                playheadBeat: beat,
                tempoBpm: () => room.song()?.song.bpm ?? null,
              },
            }}
            tuning={neck() === undefined ? undefined : () => neck()!}
            visibleBeatWindow={() => BEATS_AHEAD}
            barStarts={barStarts}
            showNoteLabels={() => false}
            showFretboard={() => true}
            isActive={() => room.view() === 'stage'}
            display={() => CLEAR_DISPLAY}
            presentation={() => ON_STRINGS}
            showGizmo={() => false}
            borderRadius={() => '0'}
            cameraPreset={camera}
            reducedEffects={reduced}
            // Somebody who only watches has missed nothing.
            strokeOf={(id) => (ledger.played() ? ledger.markOf(id) : undefined)}
            feedback={() => ({
              hitResults: props.heard,
              detectedMidi: null,
              detectedClarity: 0,
              showUserNotes: false,
            })}
          />
        </div>
        <Show when={run.count()}>
          {(count) => (
            <span class={ui.count} aria-hidden="true" data-testid="room-count">
              {count()}
            </span>
          )}
        </Show>
      </div>
      <Show when={upright() && deviceNoun() === 'phone'}>
        <p class={ui.note} data-testid="guitar-turn">
          {ROOMS.turnIt}
        </p>
      </Show>
      <FretStrip last={lastFret()} now={frets()} />
      <Show when={run.silent()}>
        <p class={ui.note} role="alert">
          {ROOMS.noSound}
        </p>
      </Show>
      <NotListening listening={props.listening} still={ROOMS.guitarStill} />
      <RoomTransport
        before={<MicButton room={room} listening={props.listening} />}
        seconds={seconds()}
        playing={sounding()}
        quiet={run.phase() === 'paused'}
        onPlay={() => room.play()}
        onPause={() => room.pause()}
        onStop={() => room.stop()}
      >
        <SpeedButton room={room} />
      </RoomTransport>
    </div>
  )
}
