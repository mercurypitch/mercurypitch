// ============================================================
// Hall swing: the fingers, the wheel, the keys and the frames of the hall
// ============================================================
//
// One way to move the Room Hall, for Home's card and for the full hall.
// hall-motion.ts says where it stands; this hears what moves it and asks for
// a frame for as long as it does. The surface draws itself in `onFrame`.
//
// A surface needs `touch-action: pan-y pinch-zoom`: a finger that goes up or
// down scrolls the page and two zoom it, and the browser then takes the finger
// away (`pointercancel`), which puts the hall back where it was.
//
// The shared drag (components/shared/drag-gesture.ts) tells of a press only
// once it has become a drag. Here a press alone stops a moving hall.

import type { HallMotion, HallWay } from './hall-motion'
import { createHallMotion } from './hall-motion'

/** A finger has to go this far sideways before it moves the hall, px. */
const PULLS_FROM = 6
/** The speed of a finger is measured over its last moments, ms. */
const SPEED_OVER = 90
/** A finger that has stood still for this long lets go without a swing. */
const STOOD = 70
/** The click that ends a pull comes within this, and opens nothing. */
const CLICK_AFTER = 400
/** The wheel: how long a scroll of the page counts as the same one. */
const SAME_SCROLL = 260
const SAME_TURN = 320
/** A trackpad: how far to the side is one door, and how soon the next. */
const SIDEWAYS = 64
const NEXT_SIDEWAYS = 200
/** A mouse wheel turns by notches of this much. */
const NOTCH = 120
/** A frame that takes longer than this, s, holds the hall up, for it would
 *  jump. Where the one before took as long, the browser is slow, as without a
 *  graphics card, and the hall keeps its time: up to this much a frame. */
const LATE = 0.05
const LATEST = 0.25

export interface HallSwingOptions {
  readonly stops: number
  readonly start: number
  /** Less motion: no way from door to door, the next one is simply there. */
  readonly still: () => boolean
  /** How far a finger goes from one door to the next at this place, px. */
  readonly stride: (at: number) => number
  readonly onArrive: (stop: number, stays: boolean) => void
  /** Another door counts as the chosen one. */
  readonly onChosen: (stop: number) => void
  /** Draws the hall. Returns whether it has something else to go on with. */
  readonly onFrame: (seconds: number) => boolean
  /** Whether a finger moves the hall here. It does, unless this says no. */
  readonly pulls?: () => boolean
  /** Takes nothing for now: a room is opening. */
  readonly shut?: () => boolean
}

export interface HallSwing extends Pick<
  HallMotion,
  'at' | 'goal' | 'chosen' | 'moving' | 'pulled' | 'stops'
> {
  readonly go: (stop: number, way?: HallWay) => void
  readonly stand: (stop: number, stops: number) => void
  /** Left, Right, Home and End. Returns the door a key went to, or null for
   *  any other key and at the end of the hall. */
  readonly key: (event: KeyboardEvent) => number | null
  /** Hears fingers, mouse and wheel on this element. Returns the end of it. */
  readonly attach: (surface: HTMLElement) => () => void
  /** Draws the next frame, and goes on for as long as there is a reason. */
  readonly wake: () => void
  /** No frame after this. */
  readonly rest: () => void
}

interface Finger {
  readonly id: number
  /** A touch, a mouse or a pen. */
  readonly kind: string
  readonly x: number
  readonly y: number
  /** How far the hall has come with it, in doors. */
  way: number
  lastX: number
  pulls: boolean
  readonly track: { readonly at: number; readonly x: number }[]
}

/** A wheel that turns by notches, and not a trackpad: one notch, one door. */
function isNotch(event: WheelEvent): boolean {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return true
  if (event.deltaX !== 0 || Math.abs(event.deltaY) < 40) return false
  // Chromium's and Safari's own count, whole notches for a wheel alone.
  const counted = (event as { wheelDeltaY?: number }).wheelDeltaY ?? NOTCH
  return Math.abs(counted) % NOTCH === 0
}

export function createHallSwing(options: HallSwingOptions): HallSwing {
  const motion = createHallMotion(options)
  let told = motion.chosen()
  let frame = 0
  let last = 0
  let took = 0

  const tell = (): void => {
    const chosen = motion.chosen()
    if (chosen === told) return
    told = chosen
    options.onChosen(chosen)
  }

  const draw = (now: number): void => {
    frame = 0
    const most = Math.min(LATEST, Math.max(LATE, took))
    took = Math.max(0, (now - last) / 1000)
    last = now
    const seconds = Math.min(took, most)
    const moves = motion.step(seconds)
    tell()
    const more = options.onFrame(seconds)
    if (moves || more) frame ||= requestAnimationFrame(draw)
  }

  const wake = (): void => {
    if (frame !== 0) return
    last = performance.now()
    took = 0
    frame = requestAnimationFrame(draw)
  }

  const rest = (): void => {
    if (frame !== 0) cancelAnimationFrame(frame)
    frame = 0
  }

  const go = (stop: number, way?: HallWay): void => {
    // A finger that pulls has the hall to itself.
    if (motion.pulled()) return
    motion.go(stop, way)
    tell()
    wake()
  }

  const attach = (surface: HTMLElement): (() => void) => {
    let finger: Finger | null = null
    let pulledAt = Number.NEGATIVE_INFINITY

    const speedOf = (held: Finger, now: number): number => {
      const first = held.track[0]
      const end = held.track[held.track.length - 1]
      if (now - end.at >= STOOD || end.at - first.at < 8) return 0
      const perSecond = ((end.x - first.x) / (end.at - first.at)) * 1000
      return -perSecond / options.stride(held.way)
    }

    const letGo = (held: Finger, now: number, lost: boolean): void => {
      finger = null
      if (held.pulls || motion.caught()) pulledAt = now
      if (lost) motion.drop()
      else motion.release(held.pulls ? speedOf(held, now) : 0)
      tell()
      wake()
    }
    const onEnd = (event: PointerEvent, lost: boolean): void => {
      if (finger !== null && event.pointerId === finger.id) {
        letGo(finger, event.timeStamp, lost)
      }
    }

    const onDown = (event: PointerEvent): void => {
      if (!event.isPrimary || event.button !== 0) return
      const { pointerId: id, pointerType: kind } = event
      // There is one first finger at a time, and here is the next: the last one
      // has let go, though nobody said so.
      if (finger?.kind === kind) letGo(finger, event.timeStamp, true)
      if (finger !== null || options.shut?.() === true) return
      pulledAt = Number.NEGATIVE_INFINITY
      const { clientX: x, clientY: y } = event
      const way = motion.grab()
      const track = [{ at: event.timeStamp, x }]
      finger = { id, kind, x, y, way, lastX: x, pulls: false, track }
    }

    const onMove = (event: PointerEvent): void => {
      const held = finger
      if (held === null || event.pointerId !== held.id) return
      // A mouse that let go outside the window says so only as it comes back.
      if (event.pointerType === 'mouse' && event.buttons === 0) {
        onEnd(event, true)
        return
      }
      const x = event.clientX
      if (!held.pulls) {
        const aside = Math.abs(x - held.x)
        if (aside < PULLS_FROM || aside < Math.abs(event.clientY - held.y)) {
          return
        }
        if (options.pulls?.() === false) return
        held.pulls = true
        held.lastX = x
        try {
          surface.setPointerCapture(held.id)
        } catch {
          // The finger is gone already: its end comes next.
        }
      }
      held.way -= (x - held.lastX) / options.stride(held.way)
      held.lastX = x
      held.track.push({ at: event.timeStamp, x })
      while (
        held.track.length > 2 &&
        event.timeStamp - held.track[0].at > SPEED_OVER
      ) {
        held.track.shift()
      }
      motion.pull(held.way)
      tell()
      wake()
    }

    const onUp = (event: PointerEvent): void => onEnd(event, false)
    const onCancel = (event: PointerEvent): void => onEnd(event, true)
    // A finger that came down on a door is the door's own, and the browser
    // says so with this event as the surface takes it over. Only the
    // surface's own means that the finger is gone.
    const onLost = (event: PointerEvent): void => {
      if (event.target === surface) onEnd(event, true)
    }

    // Before any door hears it. A key's click has no count, and always opens.
    const onClick = (event: MouseEvent): void => {
      const ends = event.timeStamp - pulledAt < CLICK_AFTER
      pulledAt = Number.NEGATIVE_INFINITY
      if (!ends || event.detail === 0) return
      event.preventDefault()
      event.stopPropagation()
    }

    // One notch of a wheel is one door. A page on its way goes on scrolling
    // as the hall comes under the mouse, and so it does at the hall's ends. A
    // trackpad moves the doors only sideways.
    let pageAt = Number.NEGATIVE_INFINITY
    let turnedAt = Number.NEGATIVE_INFINITY
    let asideAt = Number.NEGATIVE_INFINITY
    let aside = 0
    const onWheel = (event: WheelEvent): void => {
      if (event.ctrlKey || event.metaKey || !event.cancelable) return
      if (options.shut?.() === true) return
      const now = event.timeStamp
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        event.preventDefault()
        if (now - asideAt > 180) aside = 0
        asideAt = now
        aside += event.deltaX
        if (Math.abs(aside) <= SIDEWAYS || now - turnedAt <= NEXT_SIDEWAYS) {
          return
        }
        turnedAt = now
        go(motion.goal() + Math.sign(aside), { speed: 0 })
        aside = 0
        return
      }
      const notch = isNotch(event)
      if (!notch || now - pageAt < SAME_SCROLL) {
        if (notch) pageAt = now
        return
      }
      const next = motion.goal() + Math.sign(event.deltaY)
      if (next < 0 || next >= motion.stops()) {
        // The turn that came to the last door doesn't move the page as well.
        if (now - turnedAt < SAME_TURN) event.preventDefault()
        else pageAt = now
        return
      }
      event.preventDefault()
      turnedAt = now
      go(next, { speed: 0 })
    }
    const onPageWheel = (event: WheelEvent): void => {
      if (event.target instanceof Node && surface.contains(event.target)) return
      pageAt = event.timeStamp
    }

    // A door that gets the focus is no reason to scroll what the hall hides.
    const onScroll = (): void => {
      surface.scrollLeft = 0
      surface.scrollTop = 0
    }

    surface.addEventListener('pointerdown', onDown)
    surface.addEventListener('pointermove', onMove)
    // Pressed on the hall, a mouse may let go beside it.
    window.addEventListener('pointerup', onUp, true)
    window.addEventListener('pointercancel', onCancel, true)
    surface.addEventListener('lostpointercapture', onLost)
    surface.addEventListener('scroll', onScroll)
    surface.addEventListener('click', onClick, true)
    surface.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('wheel', onPageWheel, {
      capture: true,
      passive: true,
    })
    return () => {
      surface.removeEventListener('pointerdown', onDown)
      surface.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp, true)
      window.removeEventListener('pointercancel', onCancel, true)
      surface.removeEventListener('lostpointercapture', onLost)
      surface.removeEventListener('scroll', onScroll)
      surface.removeEventListener('click', onClick, true)
      surface.removeEventListener('wheel', onWheel)
      window.removeEventListener('wheel', onPageWheel, true)
    }
  }

  return {
    at: motion.at,
    goal: motion.goal,
    chosen: motion.chosen,
    moving: motion.moving,
    pulled: motion.pulled,
    stops: motion.stops,
    go,
    stand(stop, stops) {
      motion.stand(stop, stops)
      tell()
      wake()
    },
    key(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return null
      }
      const end = motion.stops() - 1
      const to =
        event.key === 'ArrowRight'
          ? motion.goal() + 1
          : event.key === 'ArrowLeft'
            ? motion.goal() - 1
            : event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? end
                : null
      if (to === null || options.shut?.() === true) return null
      event.preventDefault()
      const stop = Math.min(end, Math.max(0, to))
      if (stop === motion.goal()) return null
      go(stop, { quick: true, speed: 0 })
      return stop
    },
    attach,
    wake,
    rest,
  }
}
