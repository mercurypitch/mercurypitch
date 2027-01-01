// ============================================================
// One song: what the visitor holds, moves and taps in a room
// ============================================================
//
// Every control works three ways: by touch or mouse at once (pointerdown, so
// a drum is not late), by key, and by a screen reader, which sends a click
// with no pointer before it.

import type { JSX } from 'solid-js'
import { createSignal, For, onCleanup, Show } from 'solid-js'
import { Mic } from '@/components/icons'
import { formatPercent } from '@/lib/i18n/format'
import { ownTouch } from '@/lib/own-touch'
import { ONE_SONG } from './one-song.messages'
import styles from './one-song.module.css'
import { BoltGlyph, HeartGlyph, MicOffGlyph, SongGlyph, StarGlyph, } from './OneSongGlyphs'
import { GUESTS } from './play-state'
import type { Instrument } from './rooms'
import { INSTRUMENTS } from './rooms'
import type { OneSongControls } from './useOneSong'

/** A press shorter than this lets the voice go on until the next one. */
const TAP_MS = 260

export interface SingControlProps {
  song: OneSongControls
  /** An iPhone: its silent mode silences a page. */
  ringSwitch: boolean
  /** How loud the voice is, for the ring around the button. */
  level: number
}

export function SingControl(props: SingControlProps) {
  let downAt: number | null = null
  /** What the press began on, by finger or by key: its click belongs to that,
   *  and not to a microphone that opened in between. */
  let press: { on: 'microphone' | 'example'; byKey: boolean } | null = null
  const sing = () => props.song.sing()

  const handleDown = (event: PointerEvent): void => {
    // The microphone is a switch: its click turns it on and off.
    press = { on: sing().own ? 'microphone' : 'example', byKey: false }
    if (sing().own) return
    props.song.handleTap()
    if (sing().on) {
      downAt = null
      props.song.setSinging(false)
      return
    }
    downAt = performance.now()
    props.song.setSinging(true)
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  }
  const handleUp = (): void => {
    if (downAt === null) return
    const held = performance.now() - downAt
    downAt = null
    // The microphone may have opened under the finger: it stays on.
    if (held >= TAP_MS && !sing().own) props.song.setSinging(false)
  }
  const handleClick = (): void => {
    const began = press
    press = null
    // A finger has done it already, as it came down and went up.
    if (began?.on === 'example' && !began.byKey) return
    if (began?.on === 'example' && sing().own) return
    props.song.setSinging(!sing().on)
  }
  const handleKey = (event: KeyboardEvent): void => {
    if (event.repeat) return
    press = { on: sing().own ? 'microphone' : 'example', byKey: true }
  }

  const label = (): string => {
    const now = sing()
    if (now.notes !== null) return ONE_SONG.notes(now.notes)
    if (!now.own) return now.on ? ONE_SONG.holding : ONE_SONG.hold
    if (!now.on) return ONE_SONG.micOff
    return now.singing ? ONE_SONG.heard : ONE_SONG.micOn
  }
  const note = (): string | null => {
    const now = sing()
    if (!now.own && (now.on || now.notes !== null)) return ONE_SONG.exampleNote
    if (now.trouble === 'refused') return ONE_SONG.micRefused
    if (now.trouble === 'silent') return ONE_SONG.micSilent
    return props.ringSwitch && !now.on ? ONE_SONG.ringSwitch : null
  }

  return (
    <div class={styles.sing}>
      <p class={styles.note} data-on={note() === null ? undefined : ''}>
        {note()}
      </p>
      <button
        type="button"
        class={styles.mic}
        aria-pressed={sing().on}
        data-on={sing().singing ? '' : undefined}
        on:keydown={handleKey}
        onPointerDown={handleDown}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onContextMenu={(event) => event.preventDefault()}
        onClick={handleClick}
      >
        <span
          class={styles.micDisc}
          style={{ '--level': String(1 + 0.42 * props.level) }}
        >
          <Show when={sing().own && !sing().on} fallback={<Mic />}>
            <MicOffGlyph />
          </Show>
        </span>
        <span class={styles.micLabel} aria-live="polite">
          {label()}
        </span>
      </button>
      <Show when={!sing().own && !sing().on}>
        <button
          type="button"
          class={styles.ownVoice}
          onClick={() => void props.song.useOwnVoice()}
        >
          {ONE_SONG.ownVoice}
        </button>
      </Show>
    </div>
  )
}

export function SingerFader(props: { song: OneSongControls }) {
  return (
    <label class={styles.fader}>
      <span>{ONE_SONG.singer}</span>
      <input
        type="range"
        min="0"
        max="100"
        value={props.song.singerPercent()}
        style={{ '--value': `${props.song.singerPercent()}%` }}
        aria-label={ONE_SONG.singerVolume}
        onInput={(event) => {
          props.song.handleTap()
          props.song.setSinger(Number(event.currentTarget.value))
        }}
      />
      <output>{formatPercent(props.song.singerPercent() / 100)}</output>
    </label>
  )
}

const SENDS: ReadonlyArray<() => JSX.Element> = [
  HeartGlyph,
  StarGlyph,
  BoltGlyph,
  SongGlyph,
]
/** Held, a guest goes on cheering this often. */
const CHEER_EVERY_MS = 300

export interface GuestsProps {
  song: OneSongControls
  /** Where a button stands on the canvas: the middle of its upper edge. */
  placeOf: (element: HTMLElement) => { x: number; y: number }
}

export function Guests(props: GuestsProps) {
  let again: ReturnType<typeof setInterval> | undefined
  let byPointer = false
  const stop = (): void => clearInterval(again)
  onCleanup(stop)

  const cheer = (guest: number, button: HTMLElement): void => {
    const { x, y } = props.placeOf(button)
    props.song.cheer(guest, x, y + 10)
  }
  const handleDown = (guest: number, button: HTMLElement): void => {
    byPointer = true
    stop()
    props.song.handleTap()
    cheer(guest, button)
    again = setInterval(() => cheer(guest, button), CHEER_EVERY_MS)
  }
  const handleClick = (guest: number, button: HTMLElement): void => {
    const touched = byPointer
    byPointer = false
    if (!touched) cheer(guest, button)
  }

  return (
    <div class={styles.guests} ref={(row) => ownTouch(row)}>
      <For each={GUESTS}>
        {(guest, index) => (
          <button
            type="button"
            style={{ color: guest.color, '--each': String(index()) }}
            aria-label={ONE_SONG.cheer({ name: guest.name })}
            onPointerDown={(event) => handleDown(index(), event.currentTarget)}
            onPointerUp={stop}
            onPointerCancel={stop}
            onPointerLeave={stop}
            onContextMenu={(event) => event.preventDefault()}
            onClick={(event) => handleClick(index(), event.currentTarget)}
          >
            {SENDS[index()]()}
            {guest.name}
          </button>
        )}
      </For>
    </div>
  )
}

/**
 * The instrument itself: the whole picture is there to be played. Its touches
 * are its own (own-touch.ts), or an iPhone opens Copy and Look Up as soon as
 * two fingers play. VoiceOver's double tap then comes as a pointer that goes
 * down and up at once, which plays like any other tap.
 */
export function PlayingSurface(props: { song: OneSongControls }) {
  const [down, setDown] = createSignal(false)
  let byPointer = false

  const placeOf = (event: PointerEvent): readonly [number, number] => {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
    return [event.clientX - box.left, event.clientY - box.top]
  }

  const handleEnd = (): void => {
    if (!down()) return
    setDown(false)
    props.song.release()
  }

  return (
    <button
      ref={(surface) => ownTouch(surface)}
      type="button"
      class={styles.surface}
      aria-label={ONE_SONG.surface(props.song.instrument())}
      onPointerDown={(event) => {
        byPointer = true
        setDown(true)
        props.song.handleTap()
        event.currentTarget.setPointerCapture(event.pointerId)
        props.song.press(...placeOf(event))
      }}
      onPointerMove={(event) => {
        if (down()) props.song.drag(placeOf(event)[1])
      }}
      onPointerUp={handleEnd}
      onPointerCancel={() => setDown(false)}
      onContextMenu={(event) => event.preventDefault()}
      onClick={() => {
        const touched = byPointer
        byPointer = false
        if (!touched) props.song.act()
      }}
    />
  )
}

/** Piano, guitar or drums: one stop, and the visitor picks. */
export function InstrumentPick(props: { song: OneSongControls }) {
  const buttons = new Map<Instrument, HTMLButtonElement>()

  const handleKey = (event: KeyboardEvent): void => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ]
    if (step === undefined) return
    event.preventDefault()
    event.stopPropagation()
    const at = INSTRUMENTS.indexOf(props.song.instrument())
    const next = INSTRUMENTS.at((at + step) % INSTRUMENTS.length) ?? 'piano'
    props.song.pick(next)
    buttons.get(next)?.focus()
  }

  return (
    <div
      class={styles.pick}
      role="radiogroup"
      aria-label={ONE_SONG.instruments}
      on:keydown={handleKey}
    >
      <For each={INSTRUMENTS}>
        {(instrument) => (
          <button
            ref={(button) => buttons.set(instrument, button)}
            type="button"
            role="radio"
            aria-checked={props.song.instrument() === instrument}
            tabIndex={props.song.instrument() === instrument ? 0 : -1}
            onClick={() => {
              props.song.handleTap()
              props.song.pick(instrument)
            }}
          >
            {ONE_SONG.room(instrument)}
          </button>
        )}
      </For>
    </div>
  )
}
