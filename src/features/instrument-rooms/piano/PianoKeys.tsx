// ============================================================
// The keys on the screen
// ============================================================
//
// One surface takes every finger and works out the key under it, so a finger
// can slide from key to key and two can hold a chord. The keys themselves are
// buttons for a screen reader. Its double tap arrives as a click, or as a
// pointer that goes down and up at once, and plays the key for a moment.

import type { Component } from 'solid-js'
import { createMemo, For, onCleanup } from 'solid-js'
import type { TouchPianoInputPort } from '@/features/piano/input/touch-piano-input-port'
import type { PianoKey, PianoKeyWindow, } from '@/features/piano-night/piano-key-window'
import { isInKeyWindow, keyCenterPercent, PIANO_KEYS, } from '@/features/piano-night/piano-key-window'
import { midiToNoteName, midiToNoteNameOctave } from '@/lib/note-utils'
import { ownTouch } from '@/lib/own-touch'
import { ROOMS } from '../instrument-rooms.messages'
import styles from './piano-room.module.css'

/** How far down the black keys reach, as in the style sheet. */
const BLACK_HEIGHT = 0.6
/** A black key's width, of a white one's. */
export const BLACK_WIDTH = 0.62
/** How long a key a screen reader plays stays down. */
const TAPPED_MS = 320
/** A finger takes longer than this to come down and lift. */
const AT_ONCE_MS = 16
/** An id no finger has. */
const TAPPED_POINTER = -100

interface PianoKeysProps {
  keys: PianoKeyWindow
  down: ReadonlySet<number>
  /** The keys the song asks for at this moment. */
  asked: ReadonlySet<number>
  names: boolean
  touch: TouchPianoInputPort
}

/** The key at a point of the keyboard, each side given as 0 to 1. */
export function keyAt(
  x: number,
  y: number,
  keys: PianoKeyWindow,
): number | null {
  const shown = PIANO_KEYS.filter(({ midi }) => isInKeyWindow(midi, keys))
  const whites = shown.filter(({ black }) => !black)
  if (whites.length === 0 || x < 0 || x > 1) return null
  if (y < BLACK_HEIGHT) {
    const half = BLACK_WIDTH / whites.length / 2
    const black = shown.find(
      (key) =>
        key.black &&
        Math.abs((keyCenterPercent(key.midi, keys) ?? -100) / 100 - x) <= half,
    )
    if (black !== undefined) return black.midi
  }
  const at = Math.min(whites.length - 1, Math.floor(x * whites.length))
  return whites[at]!.midi
}

export const PianoKeys: Component<PianoKeysProps> = (props) => {
  let board!: HTMLDivElement
  /** When each finger was down and its key heard. */
  const since = new Map<number, number>()
  /** Pointers that are gone, whose key stays down a moment longer. */
  const resting = new Map<number, ReturnType<typeof setTimeout>>()
  const shown = createMemo(() =>
    PIANO_KEYS.filter(({ midi }) => isInKeyWindow(midi, props.keys)),
  )
  const whites = createMemo(() => shown().filter(({ black }) => !black).length)

  const under = (event: PointerEvent): number | null => {
    const box = board.getBoundingClientRect()
    if (box.width === 0 || box.height === 0) return null
    return keyAt(
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height,
      props.keys,
    )
  }
  const letGo = (pointer: number): void => {
    clearTimeout(resting.get(pointer))
    resting.delete(pointer)
    props.touch.release(pointer)
  }
  const letGoSoon = (pointer: number): void => {
    clearTimeout(resting.get(pointer))
    resting.set(
      pointer,
      setTimeout(() => letGo(pointer), TAPPED_MS),
    )
  }
  const press = (event: PointerEvent): void => {
    if (event.button !== 0) return
    const midi = under(event)
    if (midi === null) return
    if (resting.has(event.pointerId)) letGo(event.pointerId)
    // No mouse events after it: the press is heard once.
    event.preventDefault()
    board.setPointerCapture(event.pointerId)
    props.touch.press(event.pointerId, midi)
    // From here, not from the event: the first press also opens the sound,
    // and a screen reader's lift is made only when all that is done.
    since.set(event.pointerId, performance.now())
  }
  const lift = (event: PointerEvent): void => {
    const pressed = since.get(event.pointerId)
    if (pressed === undefined) return
    since.delete(event.pointerId)
    if (event.timeStamp - pressed < AT_ONCE_MS) letGoSoon(event.pointerId)
    else letGo(event.pointerId)
  }
  const slide = (event: PointerEvent): void => {
    if (!since.has(event.pointerId)) return
    const midi = under(event)
    if (midi !== null) props.touch.move(event.pointerId, midi)
  }
  const tapped = (event: MouseEvent, key: PianoKey): void => {
    // A finger was already heard on the way down, and so was a screen
    // reader's tap that came as a pointer first.
    if (event.detail !== 0) return
    if (props.touch.activePointers().some(({ midi }) => midi === key.midi))
      return
    const pointer = TAPPED_POINTER - key.midi
    props.touch.press(pointer, key.midi)
    letGoSoon(pointer)
  }
  onCleanup(() => {
    for (const timer of resting.values()) clearTimeout(timer)
    // A finger that is down as the keys go is never seen to lift.
    props.touch.releaseAll()
  })

  const label = (key: PianoKey): string => {
    if (key.black) return ''
    if (key.midi % 12 === 0) return midiToNoteNameOctave(key.midi)
    return props.names ? midiToNoteName(key.midi) : ''
  }

  return (
    <div
      ref={(element) => {
        board = element
        ownTouch(element)
      }}
      class={styles.keys}
      style={{ '--whites': whites(), '--black-width': BLACK_WIDTH }}
      role="group"
      aria-label={ROOMS.keys}
      data-testid="piano-keys"
      onPointerDown={press}
      onPointerMove={slide}
      onPointerUp={lift}
      onPointerCancel={(event) => {
        since.delete(event.pointerId)
        props.touch.cancel(event.pointerId)
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <For each={shown()}>
        {(key) => (
          <button
            type="button"
            class={key.black ? styles.black : styles.white}
            classList={{
              [styles.down]: props.down.has(key.midi),
              [styles.asked]: props.asked.has(key.midi),
            }}
            style={{ left: `${keyCenterPercent(key.midi, props.keys) ?? 0}%` }}
            aria-label={midiToNoteNameOctave(key.midi)}
            data-midi={key.midi}
            onClick={(event) => tapped(event, key)}
          >
            <span data-note-name="">{label(key)}</span>
          </button>
        )}
      </For>
    </div>
  )
}
