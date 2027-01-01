// ============================================================
// Hall motion: how the Room Hall goes from door to door
// ============================================================
//
// The hall is a row of doors, and this is where it stands. A finger swings
// it, and it clicks into place: near a door it hardly gives, and half way it
// runs ahead of the finger, so it never seems to rest with half a door in the
// middle. Let go, it goes on to a door and stays there. Past the first door
// and the last it gives a little and comes back.
//
// Everything is counted in doors: 0 is the first, 1.5 lies half way between
// the second and the third. There are no pixels, no clock and no page in
// here. hall-swing.ts has the fingers, the wheel, the keys and the frames.

/** How much a door holds. At 1 the hall would stand still beside it. */
const NOTCH = 0.56
/** How far the hall gives past its ends, in doors, and how soon. */
const GIVES = 0.24
const GIVES_BY = 0.42
/** Nearer than this, a door is in the middle. */
const THERE = 0.05
/** Left by more than this, a door is heard again when it comes back. */
const LEFT = 0.5
/** A finger faster than this (doors a second) goes on to the next door, and a
 *  hall this little past a door is still at it. */
const FLICK = 1.1
const PAST = 0.16
/** From this speed on, one swing takes more than one door. */
const SWING = 10
const DOORS_BY_SWING = 0.13
/** How fast the hall sets off at most, in doors a second. */
const TOP_SPEED = 12.5
/** The spring that brings a door to the middle: by hand, by key, and how much
 *  of its own swing it loses. Just under 1, it lands with a click. */
const SPRING = 14.5
const QUICK_SPRING = 21
const DAMPING = 0.84

export interface HallMotionOptions {
  /** How many doors there are to stop at. */
  readonly stops: number
  /** The door it stands at first. */
  readonly start: number
  /** Less motion: the next door is simply there, without the way to it. */
  readonly still: () => boolean
  /** A door comes to the middle. `stays` says that the hall stops there or a
   *  finger brought it. Without it the hall only runs past. */
  readonly onArrive: (stop: number, stays: boolean) => void
}

export interface HallWay {
  /** Faster, for a key that may come again at once. */
  readonly quick?: boolean
  /** The speed it sets off with, in doors a second. */
  readonly speed?: number
  /** No door is heard on the way. */
  readonly silent?: boolean
}

export interface HallMotion {
  /** Where the hall stands. */
  readonly at: () => number
  /** The door it stands at, or is on its way to. */
  readonly goal: () => number
  /** The door that counts: `goal`, or the nearest one while a finger moves
   *  the hall. */
  readonly chosen: () => number
  /** It is on its way to a door by itself. */
  readonly moving: () => boolean
  /** A finger moves it. */
  readonly pulled: () => boolean
  /** The finger on it came down while it was moving, and holds it. Let go, the
   *  hall goes on. */
  readonly caught: () => boolean
  /** How many doors there are. */
  readonly stops: () => number

  /** A finger comes down. Returns where the finger's way begins. */
  readonly grab: () => number
  /** The finger has come as far as this. */
  readonly pull: (to: number) => void
  /** The finger lets go, this fast. */
  readonly release: (speed: number) => void
  /** The finger is gone: the page took the swipe for itself. */
  readonly drop: () => void

  /** Goes to a door that somebody named. */
  readonly go: (stop: number, way?: HallWay) => void
  /** Puts the hall at a door, among this many, without a sound. */
  readonly stand: (stop: number, stops: number) => void
  /** Goes on by this much time. False once the hall stands. */
  readonly step: (seconds: number) => boolean
}

const clamp = (value: number, least: number, most: number): number =>
  Math.min(most, Math.max(least, value))

const giving = (past: number): number =>
  GIVES * (1 - Math.exp(-past / GIVES_BY))

export function createHallMotion(options: HallMotionOptions): HallMotion {
  let last = Math.max(0, options.stops - 1)
  // `way` runs with the finger and with the spring. `at` is where the hall
  // stands for it: held by the doors, and by its ends.
  let at = clamp(Math.round(options.start), 0, last)
  let way = at
  let goal = at
  let speed = 0
  let spring: number | null = null
  let silent = false
  // The door it goes to was named: somebody pressed it, or a key. A swing
  // names none.
  let named = false
  let hand: { from: number; caught: boolean; pulled: boolean } | null = null
  const heard = new Set([at])

  const nearest = (place: number): number => clamp(Math.round(place), 0, last)
  const nextOn = (place: number, on: number): number =>
    on > 0 ? Math.ceil(place - PAST) : Math.floor(place + PAST)
  /** A press holds a hall on its way, and then lets it go on: to the door that
   *  was named, or out of a swing to the next one. */
  const onward = (): number => (named ? goal : nextOn(way, goal - way))

  const held = (place: number): number => {
    if (place < 0) return -giving(-place)
    if (place > last) return last + giving(place - last)
    return place - (NOTCH / (2 * Math.PI)) * Math.sin(2 * Math.PI * place)
  }

  const moveTo = (next: number): void => {
    const was = at
    at = next
    for (let stop = 0; stop <= last; stop++) {
      if (heard.has(stop)) {
        if (Math.abs(at - stop) > LEFT) heard.delete(stop)
        continue
      }
      const passed = (was - stop) * (at - stop) <= 0
      if (!passed && Math.abs(at - stop) >= THERE) continue
      heard.add(stop)
      const stays = hand?.pulled === true || (spring !== null && goal === stop)
      if (!silent) options.onArrive(stop, stays)
    }
  }

  const rest = (): void => {
    way = goal
    at = goal
    speed = 0
    spring = null
    silent = false
  }

  const jump = (): void => {
    const moved = at !== goal
    const say = moved && !silent
    rest()
    heard.clear()
    heard.add(goal)
    if (say) options.onArrive(goal, true)
  }

  const run = (stop: number, how: HallWay = {}): void => {
    goal = nearest(stop)
    silent = how.silent === true
    if (options.still()) {
      jump()
      return
    }
    const doors = Math.abs(goal - way)
    const stiff =
      (how.quick === true ? QUICK_SPRING : SPRING) /
      (1 + 0.3 * Math.max(0, doors - 1))
    const most = Math.min(TOP_SPEED, stiff * doors * 1.15 + 2)
    speed = clamp(how.speed ?? speed, -most, most)
    // Let go against the way it has to take, it turns round without a swing.
    if ((goal - way) * speed < 0) speed *= 0.35
    spring = stiff
  }

  return {
    at: () => at,
    goal: () => goal,
    chosen: () => (hand?.pulled === true ? nearest(at) : goal),
    moving: () => spring !== null,
    pulled: () => hand?.pulled === true,
    caught: () => hand?.caught === true,
    stops: () => last + 1,

    grab() {
      // As good as there, a press opens the door and doesn't catch the hall.
      if (spring !== null && Math.abs(way - goal) < THERE) {
        moveTo(goal)
        rest()
      }
      hand = { from: nearest(way), caught: spring !== null, pulled: false }
      spring = null
      speed = 0
      silent = false
      return way
    },

    pull(to) {
      if (hand === null) return
      hand.pulled = true
      if (options.still()) {
        const stop = nearest(to)
        if (stop !== goal) run(stop)
        return
      }
      way = to
      moveTo(held(way))
    },

    release(fast) {
      const was = hand
      hand = null
      if (was === null) return
      if (!was.pulled) {
        if (was.caught) run(onward())
        return
      }
      named = false
      if (options.still() || Math.abs(fast) <= FLICK) {
        run(nearest(way), { speed: fast })
        return
      }
      const on = Math.sign(fast)
      const more = Math.round(
        Math.max(0, Math.abs(fast) - SWING) * DOORS_BY_SWING,
      )
      run(nextOn(way, on) + on * more, { speed: fast })
    },

    drop() {
      const was = hand
      hand = null
      if (was === null) return
      if (was.pulled) run(was.from, { speed: 0, silent: true })
      else if (was.caught) run(onward())
    },

    go(stop, how) {
      named = true
      run(stop, how)
    },

    stand(stop, stops) {
      last = Math.max(0, stops - 1)
      goal = nearest(stop)
      hand = null
      rest()
      heard.clear()
      heard.add(goal)
    },

    step(seconds) {
      if (spring === null) return false
      // In steps of a 240th of a second it lands alike at every frame rate.
      for (let left = seconds; left > 0; left -= 1 / 240) {
        const dt = Math.min(left, 1 / 240)
        speed +=
          (-spring * spring * (way - goal) - 2 * DAMPING * spring * speed) * dt
        way += speed * dt
      }
      moveTo(held(way))
      if (Math.abs(way - goal) < 0.0008 && Math.abs(speed) < 0.012) rest()
      return spring !== null
    },
  }
}
