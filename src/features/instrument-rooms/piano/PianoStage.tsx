// ============================================================
// The Piano room's stage: the notes, the keys under them, the transport
// ============================================================

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, on, Show, untrack, } from 'solid-js'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import type { Hands } from '@/lib/room-songs/room-song'
import type { RoomListening } from '../ear/room-listening'
import type { InstrumentRoom } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import { firstFrom } from '../run/room-score'
import { HandsTrack } from '../ui/ChooseSheet'
import { LeftGlyph, NamesGlyph, RightGlyph } from '../ui/glyphs'
import { MicButton, NotListening, SpeakerFact } from '../ui/Listening'
import ui from '../ui/room-ui.module.css'
import { RoomTransport } from '../ui/RoomTransport'
import { fitCanvas, useStageLoop } from '../ui/stage-loop'
import { drawFall } from './fall-drawing'
import type { KeySpan } from './piano-octave'
import { bestStart, keysFrom, restsAt, spanFor } from './piano-octave'
import type { PianoPlayer } from './piano-player'
import styles from './piano-room.module.css'
import { PianoKeys } from './PianoKeys'

interface PianoStageProps {
  room: InstrumentRoom
  listening: RoomListening
  /** The microphone can follow what is asked for. */
  follows: boolean
  player: PianoPlayer
  /** Whether the song has two hands to choose from. */
  hands: Hands | null
  leftTrackId: string | null
  names: boolean
  onNames: () => void
}

/** Two bars of four: the second is on its way while the first is played. */
const BEATS_AHEAD = 8
/** Middle C, where the keys are before a song says otherwise. */
const HOME = 60

const sameKeys = (left: ReadonlySet<number>, right: ReadonlySet<number>) =>
  left.size === right.size && [...left].every((midi) => right.has(midi))

export const PianoStage: Component<PianoStageProps> = (props) => {
  const { room } = props
  const { run, ledger } = room
  let canvas!: HTMLCanvasElement
  const [size, setSize] = createSignal({ width: 0, height: 0 })
  const [playsHere, setPlaysHere] = createSignal(false)
  const [start, setStart] = createSignal(HOME)
  const [seconds, setSeconds] = createSignal(0)
  const [asked, setAsked] = createSignal<ReadonlySet<number>>(new Set(), {
    equals: sameKeys,
  })
  /** The beat the player last moved the keys at, by hand. */
  let steppedAt: number | null = null
  /** A finger has been on the keys. */
  let touched = false

  const span = createMemo<KeySpan>(() => spanFor(playsHere(), size().width))
  const keys = createMemo(() => keysFrom(start(), span()))
  const sounding = (): boolean =>
    run.phase() === 'playing' || run.phase() === 'counting'
  const fingersUp = (): boolean =>
    props.player.touch.activePointers().length === 0

  /** Puts the keys where the next notes lie. */
  const follow = (beat: number): void => {
    const notes = untrack(room.score)?.asked ?? []
    setStart((now) => bestStart(notes, beat, untrack(span), now))
  }
  // A song, a hand or a place in it was chosen: the keys go there at once.
  createEffect(
    on([room.score, run.phase, span], ([, phase, now], before) => {
      const resized = before !== undefined && before[2] !== now
      if ((phase === 'playing' && !resized) || !fingersUp()) return
      steppedAt = null
      follow(run.beat())
    }),
  )
  // The first key played on the glass brings the keys up to a finger's size,
  // once that finger is off them.
  createEffect(() => {
    const down = props.player.down()
    if (down.size > 0 && !fingersUp()) touched = true
    else if (touched && down.size === 0) setPlaysHere(true)
  })

  const mayMove = (beat: number): boolean => {
    const notes = untrack(room.score)?.asked ?? []
    if (!fingersUp() || !restsAt(notes, beat)) return false
    if (steppedAt === null) return true
    // Moved by hand in this rest: that holds until notes have come by.
    const next = notes[firstFrom(notes, steppedAt)]
    return next !== undefined && next.startBeat < beat
  }

  const draw = (): void => {
    const context = canvas.getContext('2d')
    const score = room.score()
    if (context === null || score === null) return
    room.frame()
    const beat = run.beat()
    if (run.phase() === 'playing' && mayMove(beat)) {
      steppedAt = null
      follow(beat)
    }
    setSeconds(Math.floor(run.secondsAt(beat)))
    const now = new Set<number>()
    for (let at = firstFrom(score.asked, beat + 0.001) - 1; at >= 0; at -= 1) {
      const note = score.asked[at]!
      if (note.startBeat < beat - 16) break
      if (note.startBeat + note.duration > beat) now.add(note.midi)
    }
    setAsked(now)
    const { width, height } = size()
    if (width === 0 || height === 0) return
    const played = ledger.played()
    drawFall(context, width, height, {
      notes: score.asked,
      beat,
      keys: keys(),
      beatsAhead: BEATS_AHEAD,
      // Somebody who only watches has missed nothing.
      markOf: (id) => (played ? ledger.markOf(id) : undefined),
      isLeft: (note) => note.trackId === props.leftTrackId,
    })
  }
  useStageLoop(
    sounding,
    () => [room.score(), run.phase(), room.bar(), keys(), size()],
    draw,
  )

  const step = (by: -12 | 12): void => {
    steppedAt = run.beat()
    setStart(keysFrom(start() + by, span()).startMidi)
  }
  const canStep = (by: -12 | 12): boolean =>
    keysFrom(start() + by, span()).startMidi !== keys().startMidi

  return (
    <div
      class={ui.stage}
      data-paused={run.phase() === 'paused'}
      data-testid="piano-stage"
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
      <div class={ui.music}>
        <canvas
          ref={(element) => {
            canvas = element
            queueMicrotask(() =>
              fitCanvas(element, (width, height) => setSize({ width, height })),
            )
          }}
          aria-hidden="true"
          data-testid="piano-fall"
        />
        <Show when={run.count()}>
          {(count) => (
            <span class={ui.count} aria-hidden="true" data-testid="room-count">
              {count()}
            </span>
          )}
        </Show>
      </div>
      <PianoKeys
        keys={keys()}
        down={props.player.down()}
        asked={asked()}
        names={props.names}
        touch={props.player.touch}
      />
      <div class={styles.under}>
        <Show when={props.hands} fallback={<span />}>
          {(hands) => (
            <HandsTrack
              value={hands()}
              onChoose={(value) => room.change({ hands: value })}
            />
          )}
        </Show>
        <div class={styles.octave}>
          <button
            type="button"
            class={ui.round}
            aria-label={ROOMS.octaveDown}
            disabled={!canStep(-12)}
            data-testid="piano-octave-down"
            onClick={() => step(-12)}
          >
            <LeftGlyph />
          </button>
          <span data-testid="piano-range">
            {ROOMS.keyRange({
              from: midiToNoteNameOctave(keys().startMidi),
              to: midiToNoteNameOctave(keys().endMidi),
            })}
          </span>
          <button
            type="button"
            class={ui.round}
            aria-label={ROOMS.octaveUp}
            disabled={!canStep(12)}
            data-testid="piano-octave-up"
            onClick={() => step(12)}
          >
            <RightGlyph />
          </button>
        </div>
      </div>
      <Show when={run.silent()}>
        <p class={ui.note} role="alert">
          {ROOMS.noSound}
        </p>
      </Show>
      <NotListening listening={props.listening} still={ROOMS.pianoStill} />
      <Show when={props.listening.wanted() && !props.follows}>
        <p class={ui.note} data-testid="piano-one-hand">
          {ROOMS.followsOnly(props.hands === null ? 'part' : 'hands')}
        </p>
      </Show>
      <RoomTransport
        before={<MicButton room={room} listening={props.listening} />}
        seconds={seconds()}
        playing={sounding()}
        quiet={run.phase() === 'paused'}
        onPlay={() => room.play()}
        onPause={() => room.pause()}
        onStop={() => room.stop()}
      >
        <button
          type="button"
          class={ui.round}
          aria-label={ROOMS.noteNames}
          aria-pressed={props.names}
          data-testid="piano-names"
          onClick={() => props.onNames()}
        >
          <NamesGlyph />
        </button>
      </RoomTransport>
    </div>
  )
}
