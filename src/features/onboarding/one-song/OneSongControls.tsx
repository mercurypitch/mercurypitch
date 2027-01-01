// ============================================================
// One song: what the visitor holds, moves and taps in a room
// ============================================================
//
// Every control works three ways: by touch or mouse at once (pointerdown, so
// a drum is not late), by key, and by a screen reader, which sends a click
// with no pointer before it.

import { createSignal, For, onCleanup, Show } from 'solid-js'
import { Mic } from '@/components/icons'
import { formatPercent } from '@/lib/i18n/format'
import { ownTouch } from '@/lib/own-touch'
import { ONE_SONG } from './one-song.messages'
import styles from './one-song.module.css'
import { MicOffGlyph, SignGlyph } from './OneSongGlyphs'
import { GUESTS } from './play-state'
import type { Instrument } from './rooms'
import { INSTRUMENTS } from './rooms'
import type { OneSongControls } from './useOneSong'

export interface SingControlProps {
  song: OneSongControls
  /** An iPhone: its silent mode silences a page. */
  ringSwitch: boolean
  /** How loud the voice is, for the ring around the button. */
  level: number
}

/** A key that is held is one press, also where the press brings another
 *  button under it. */
const pressOnce = (event: KeyboardEvent): void => {
  const isPress = event.key === ' ' || event.key === 'Enter'
  if (isPress && event.repeat) event.preventDefault()
}

/** The round button turns the microphone on, and from then on it is a sign
 *  that says what the microphone hears: whoever saw a button there pressed it
 *  to begin, and turned their microphone off (1 January 2027). Beside it, an
 *  example voice, or the way to turn the microphone off. */
export function SingControl(props: SingControlProps) {
  const sing = () => props.song.sing()
  const isListening = (): boolean => sing().own && sing().on
  const exampleSings = (): boolean => sing().on && !sing().own

  const heard = (): string => {
    const { notes, singing } = sing()
    if (notes !== null) return ONE_SONG.notes(notes)
    return singing ? ONE_SONG.heard : ONE_SONG.listening
  }
  const note = (): string | null => {
    const now = sing()
    if (exampleSings()) return ONE_SONG.exampleNote
    if (now.trouble === 'refused') return ONE_SONG.micRefused
    if (now.trouble === 'taken') return ONE_SONG.micTaken
    if (now.trouble === 'silent') return ONE_SONG.micSilent
    return props.ringSwitch && !now.on ? ONE_SONG.ringSwitch : null
  }

  return (
    <div
      class={styles.sing}
      data-refused={sing().trouble !== null && !sing().on ? '' : undefined}
    >
      <p
        class={styles.note}
        role="status"
        data-on={note() === null ? undefined : ''}
      >
        {note()}
      </p>
      <Show
        when={isListening()}
        fallback={
          <>
            <button
              type="button"
              class={styles.mic}
              data-mic-switch
              on:keydown={pressOnce}
              onClick={() => void props.song.setMicrophone(true)}
            >
              <span class={styles.micDisc}>
                <Show when={sing().own} fallback={<Mic />}>
                  <MicOffGlyph />
                </Show>
              </span>
              <span class={styles.micLabel}>
                {props.song.isOpening() ? ONE_SONG.opening : ONE_SONG.turnOn}
              </span>
            </button>
            <button
              type="button"
              class={styles.example}
              onClick={() => props.song.setExample(!exampleSings())}
            >
              {exampleSings() ? ONE_SONG.endExample : ONE_SONG.example}
            </button>
          </>
        }
      >
        <div
          class={styles.mic}
          data-listening
          data-on={sing().singing ? '' : undefined}
        >
          <span
            class={styles.micDisc}
            style={{ '--level': String(1 + 0.42 * props.level) }}
          >
            <Mic />
          </span>
          <span class={styles.micLabel} role="status">
            {heard()}
          </span>
        </div>
        <button
          type="button"
          class={styles.example}
          data-mic-switch
          aria-label={ONE_SONG.turnOff}
          on:keydown={pressOnce}
          onClick={() => void props.song.setMicrophone(false)}
        >
          {ONE_SONG.off}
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

/** Held, a guest goes on cheering this often. */
const CHEER_EVERY_MS = 300
/** All four have come. If nobody touched them by now, one cheers by itself:
 *  that they can is nowhere else to be seen. */
const SHOWS_AFTER_MS = 2400
const LIFTED_MS = 320

export interface GuestsProps {
  song: OneSongControls
  /** The visitor asked for less motion: nothing moves by itself. */
  still: boolean
  /** Where a button stands on the canvas: the middle of its upper edge. */
  placeOf: (element: HTMLElement) => { x: number; y: number }
}

export function Guests(props: GuestsProps) {
  let again: ReturnType<typeof setInterval> | undefined
  let byPointer = false
  let row: HTMLDivElement | undefined
  const [lifted, setLifted] = createSignal(false)
  const stop = (): void => clearInterval(again)
  onCleanup(stop)

  const showOne = (): void => {
    const first = row?.querySelector('button')
    if (!first) return
    const { x, y } = props.placeOf(first)
    props.song.cheer(0, x, y + 10, true)
    setLifted(true)
    timers.push(setTimeout(() => setLifted(false), LIFTED_MS))
  }
  const timers = [setTimeout(() => !props.still && showOne(), SHOWS_AFTER_MS)]
  const showNone = (): void => timers.forEach(clearTimeout)
  onCleanup(showNone)

  const cheer = (guest: number, button: HTMLElement): void => {
    showNone()
    setLifted(false)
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
    <div
      class={styles.guests}
      role="group"
      aria-label={ONE_SONG.guests}
      ref={(element) => {
        row = element
        ownTouch(element)
      }}
    >
      <p class={styles.guestsNote} aria-hidden="true">
        {ONE_SONG.guests}
      </p>
      <For each={GUESTS}>
        {(guest, index) => (
          <button
            type="button"
            style={{ color: guest.color, '--each': String(index()) }}
            aria-label={ONE_SONG.cheer({ name: guest.name })}
            data-lifted={lifted() && index() === 0 ? '' : undefined}
            onPointerDown={(event) => handleDown(index(), event.currentTarget)}
            onPointerUp={stop}
            onPointerCancel={stop}
            onPointerLeave={stop}
            onContextMenu={(event) => event.preventDefault()}
            onClick={(event) => handleClick(index(), event.currentTarget)}
          >
            <SignGlyph sign={guest.sign} />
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

/** In a row of choices the arrows go from one to the next, and the page's own
 *  arrows, from room to room, rest meanwhile: 1, -1, or 0 for another key. */
export function arrowStep(event: KeyboardEvent): number {
  const steps: Record<string, number> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
  }
  const step = steps[event.key] ?? 0
  if (step === 0) return 0
  event.preventDefault()
  event.stopPropagation()
  return step
}

/** Piano, guitar or drums: one stop, and the visitor picks. */
export function InstrumentPick(props: { song: OneSongControls }) {
  const buttons = new Map<Instrument, HTMLButtonElement>()

  const handleKey = (event: KeyboardEvent): void => {
    const step = arrowStep(event)
    if (step === 0) return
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
