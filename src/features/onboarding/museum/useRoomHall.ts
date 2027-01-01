// ============================================================
// useRoomHall — the doors of the Room Hall, for Home's card and the full hall
// ============================================================
//
// Which doors are there, which one counts, and what comes with a door: its
// note, a tick in the hand, and its name for a reader. Both halls take all of
// it from here and move by the same hand (hall-swing.ts). Each draws itself.

import type { Accessor } from 'solid-js'
import { createEffect, createMemo, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { haptics } from '@/lib/haptics'
import { practiceScope, uiMode } from '@/stores/settings-store'
import type { RoomTarget } from '../rooms'
import { isMuseumTabVisible } from '../rooms'
import { doorSounds, soundDoor } from './door-sounds'
import type { HallSwing, HallSwingOptions } from './hall-swing'
import { createHallSwing } from './hall-swing'
import { HALL_DOORS, stopOf } from './hall-view'
import type { MuseumBay } from './museum-data'
import { MUSEUM_BAYS } from './museum-data'
import { MUSEUM_ROOMS } from './museum-rooms.messages'

/** The door both halls begin at: the room to sing in. */
const SING = MUSEUM_BAYS.findIndex((bay) => bay.key === 'sing')
/** How loud a door is that the hall only runs past. */
const PASSING = 0.62
/** A reader hears where the hall is once it has been there for this long, ms. */
const SPOKEN_AFTER = 350

/** A browser refuses a tick before the first press, and writes that down. */
const mayTick = (): boolean =>
  (navigator as { userActivation?: UserActivation }).userActivation
    ?.hasBeenActive !== false

/** Whether somebody has this room: a tab can be hidden, a page can't. */
export function hasRoom(target: RoomTarget): boolean {
  if (target.kind !== 'tab') return true
  return isMuseumTabVisible(target.tab, practiceScope(), uiMode())
}

export interface RoomHallOptions extends Pick<
  HallSwingOptions,
  'still' | 'onFrame' | 'pulls' | 'shut'
> {
  /** How far a finger goes from one door to the next at this place, px. */
  readonly stride: (at: number, rooms: readonly number[]) => number
  /** The hall has come to a door and stays there. */
  readonly onStay?: (stop: number) => void
  /** A room that is there although its tab is hidden. */
  readonly keeps?: (bay: MuseumBay) => boolean
}

export interface RoomHall {
  /** The doors one can stop at, each by its place in MUSEUM_BAYS. */
  readonly rooms: Accessor<readonly number[]>
  /** The one that counts: in the middle, or on its way there. By its place
   *  among `rooms`, and in MUSEUM_BAYS. */
  readonly chosen: Accessor<number>
  readonly door: Accessor<number>
  readonly swing: HallSwing
  /** A finger or a mouse has hold of the hall. */
  readonly held: Accessor<boolean>
  /** "Ear Lab, 1 of 6". */
  readonly nth: (stop: number) => string
  /** That, for a reader, once the hall has come to rest at a door. */
  readonly spoken: Accessor<string>
  /** A reader has heard it already: the focus went to the door's name. */
  readonly hush: () => void
  /** The keyboard was used last, and not a finger or a mouse. */
  readonly byKey: Accessor<boolean>
}

export function useRoomHall(options: RoomHallOptions): RoomHall {
  const rooms = createMemo<readonly number[]>(
    () =>
      MUSEUM_BAYS.flatMap((bay, door) =>
        hasRoom(bay.target) || options.keeps?.(bay) === true ? [door] : [],
      ),
    [],
    { equals: (was, now) => was.join() === now.join() },
  )
  let stood = untrack(rooms)
  const start = stopOf(stood, SING)
  const [chosen, setChosen] = createSignal(start)
  const door = (): number => rooms()[Math.min(chosen(), rooms().length - 1)]

  const [held, setHeld] = createSignal(false)
  const [spoken, setSpoken] = createSignal('')
  let speaks: number | undefined
  // An empty line too: the same words as the last would change nothing there.
  const hush = (): void => {
    window.clearTimeout(speaks)
    setSpoken('')
  }
  const nth = (stop: number): string =>
    MUSEUM_ROOMS.nth({
      room: MUSEUM_BAYS[rooms()[stop]].label,
      n: stop + 1,
      total: rooms().length,
    })

  const swing = createHallSwing({
    stops: stood.length,
    start,
    still: options.still,
    stride: (at) => options.stride(at, rooms()),
    onFrame(seconds) {
      setHeld(swing.pulled())
      return options.onFrame(seconds)
    },
    pulls: options.pulls,
    shut: options.shut,
    onChosen(stop) {
      hush()
      const words = nth(stop)
      speaks = window.setTimeout(() => setSpoken(words), SPOKEN_AFTER)
      // Last of all: a focus that goes along with the door hushes that line.
      setChosen(stop)
    },
    onArrive(stop, stays) {
      soundDoor(HALL_DOORS[rooms()[stop]].note, stays ? 1 : PASSING)
      if (doorSounds() && mayTick()) haptics.tapLight()
      if (stays) options.onStay?.(stop)
    },
  })

  // A press brings a door over and sets the focus there by a script. Browsers
  // show the keyboard's ring for that as well, so the hall tells them apart.
  const [byKey, setByKey] = createSignal(true)
  onMount(() => {
    const handlePress = (): void => void setByKey(false)
    const handleKey = (event: KeyboardEvent): void => {
      if (!event.altKey && !event.ctrlKey && !event.metaKey) setByKey(true)
    }
    window.addEventListener('pointerdown', handlePress, true)
    window.addEventListener('keydown', handleKey, true)
    onCleanup(() => {
      window.removeEventListener('pointerdown', handlePress, true)
      window.removeEventListener('keydown', handleKey, true)
    })
  })

  // A room is hidden or shown again: the hall stays at the door it was at.
  createEffect(() => {
    const now = rooms()
    if (now === stood) return
    const at = stood[swing.goal()]
    stood = now
    swing.stand(stopOf(now, at), now.length)
  })

  onCleanup(() => {
    hush()
    swing.rest()
  })

  return { rooms, chosen, door, swing, nth, held, spoken, hush, byKey }
}
