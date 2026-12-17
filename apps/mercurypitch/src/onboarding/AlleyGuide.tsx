// ============================================================
// AlleyGuide: Merc's welcome in the alley (S7b beat 1)
// ============================================================
//
// A new install's first alley, with its headline ("Pick a room. Make a
// sound."), is beat 1: Merc drops in on the road in front of the middle
// door, lands with his feet on its floor line, says hello and points at the
// doors, and three of them light in turn, the Ear Lab, then Karaoke, then
// Sing: the rooms with a picture of their own, which a door grows into.
// Piano and Guitar open too, and are not part of his beat. Then he says
// where to start, "Start here: the Sing room.", and the Sing door stays lit
// while the onboarding is due: the hello alone left a new singer with a row
// of doors and nothing to choose by.
// Then he waits in his idle breath while the singer picks. A door picked,
// he steps aside (fades out, then stops drawing), his line first, so the
// door's card never comes in over his words, and he comes back when it is
// put back, the Sing door lit again.
// An install whose onboarding is done (onboarding-flag.ts) sees the alley
// as it always was: RoomsAlley mounts this only under the headline, and it
// shows nothing unless the onboarding is due.
//
// Where he stands is alley-guide-place.ts: sized to the door behind him,
// which takes taps through him, with his line under him, over no door. His
// time starts when he is first drawn (MercView's onReady), so a slow first
// load does not cut his drop short, and the doors light all the same if he
// is not drawn by UNDRAWN_MS. Where he cannot be drawn at all (no WebGL, or
// one drawn on the CPU) his still stands in his place (MercOrStill.tsx), as
// it does in the rooms, and his beat runs from it as under reduced motion:
// no drop, his hello at once, then where to start.
//
// Reduced motion: no drop, he is simply there; his line and the doors'
// lights come and go in 150 ms fades.
//
// Merc is decorative and his line under him is hidden from a screen
// reader: each of his two lines is read once, politely, from a live region
// of its own.
// His hello is remembered for the session (alley-greeting.ts), so the
// first note does not say it again.
//
// Counted (S7b §7): the welcome shown, and a door opened from it.
//
// Loaded lazily by RoomsAlley on a build with the onboarding only
// (NATIVE_ONBOARDING), so a build without it carries none of it.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, on, onCleanup, Show, untrack, } from 'solid-js'
import './alley-guide.css'
import { SILENT_VOICE } from '@/components/room-kit/room-constants'
import { trackNativeOnboarding } from '@/features/onboarding/funnel'
import type { MercState } from '@/lib/merc/constants'
import type { DoorKey } from '../alley/alley-plate'
import { DOORS } from '../alley/alley-plate'
import { markAlleyGreeted } from './alley-greeting'
import type { GuideInput } from './alley-guide-place'
import { guidePlace, LINE_H } from './alley-guide-place'
import { MercOrStill } from './MercOrStill'
import { ONBOARDING_COPY } from './onboarding-copy'
import { onboardingDue } from './onboarding-flag'

/** His beat, ms from when he is first drawn. */
export interface GuideTimes {
  /** His hello appears: he has landed. */
  readonly hello: number
  /** He points at the doors. */
  readonly point: number
  /** The first door lights; the next ones one `every` after another. */
  readonly light: number
  readonly every: number
}

export const GUIDE_TIMES: GuideTimes = {
  hello: 1200,
  point: 1700,
  light: 1900,
  every: 600,
}

/** Under reduced motion, or with his still: no drop to wait for. */
export const GUIDE_STILL_TIMES: GuideTimes = {
  hello: 0,
  point: 400,
  light: 600,
  every: 600,
}

/** Never drawn (no WebGL) by then: the doors light all the same, ms. */
export const UNDRAWN_MS = 1500

/**
 * His fade out for a picked door (alley-guide.css), after which his frame
 * loop stops until the door goes back, ms.
 */
export const ASIDE_MS = 240
/** The same under reduced motion. */
export const ASIDE_STILL_MS = 150

/**
 * The doors he points at, left to right: the three with a room picture of
 * their own (Ear Lab, Karaoke, Sing). Every door opens, so "open" no longer
 * picks them out: Piano and Guitar open tabs and stay out of his beat.
 */
export const DOORS_IN_TURN: readonly DoorKey[] = DOORS.filter(
  (door) => door.roomBackground !== null,
).map((door) => door.key)

/** The door he sends a new singer to, lit once the doors have had their turn. */
export const START_DOOR: DoorKey = 'sing'

export interface AlleyGuideProps {
  /** The alley as it measures: where he can stand. */
  input: () => GuideInput
  /** The alley's reduced motion (the shell's or the phone's), read once. */
  reduced: () => boolean
  /** A door is picked, opening or open: he steps aside. */
  aside: () => boolean
  /** A door is opening: the welcome is done. */
  opened: () => boolean
  /** The door lit for him, one at a time, or none. */
  light: (door: DoorKey | null) => void
}

/**
 * His line as drawn, the words after a colon held together: on a short
 * phone, where it takes two lines (alley-guide-place.ts), it breaks after
 * "Start here:", not in "the / Sing room". What is read out is the plain
 * line.
 */
export function heldAfterColon(line: string): string {
  const at = line.indexOf(': ')
  if (at < 0) return line
  return line.slice(0, at + 2) + line.slice(at + 2).replace(/ /gu, '\u00a0')
}

export function AlleyGuide(props: AlleyGuideProps): JSX.Element {
  // Read once: the beat is timed from the start for one or the other.
  const still = untrack(() => props.reduced())
  // The door to light: a plain callback, read once.
  const light = untrack(() => props.light)
  const times = still ? GUIDE_STILL_TIMES : GUIDE_TIMES
  const place = createMemo(() => guidePlace(props.input()))
  const [state, setState] = createSignal<MercState>(still ? 'idle' : 'drop')
  /** His line: none yet, his hello, then where to start. */
  const [said, setSaid] = createSignal<'hello' | 'start' | null>(null)
  const hello = (): boolean => said() !== null
  const lineText = (): string =>
    said() === 'start' ? ONBOARDING_COPY.startHere : ONBOARDING_COPY.hello

  const timers = new Set<ReturnType<typeof setTimeout>>()
  const later = (ms: number, run: () => void): void => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, ms)
    timers.add(timer)
  }
  const quiet = (): void => {
    for (const timer of timers) clearTimeout(timer)
    timers.clear()
  }
  onCleanup(() => {
    quiet()
    light(null)
  })

  let lighting = false
  let drawn = false
  /** The doors have had their turn: the door to start at stays lit. */
  let settled = false
  /**
   * The doors in turn, once, from his own beat or without him; then the
   * door to start at, lit for as long as he is there, and his word on it
   * once he has said hello. The welcome's, so only while the onboarding is
   * due: an install that has done it with its welcome unseen (Not now from
   * the rail's Sing, then back to the alley) had the Sing door lit for
   * good, with no Merc to say why.
   */
  const lightDoors = (from: number): void => {
    if (lighting || !untrack(onboardingDue)) return
    lighting = true
    DOORS_IN_TURN.forEach((door, index) => {
      later(from + index * times.every, () => light(door))
    })
    later(from + DOORS_IN_TURN.length * times.every, () => {
      settled = true
      light(START_DOOR)
      if (untrack(said) !== null) setSaid('start')
    })
  }
  /**
   * He is drawn, or his still stands in: his hello once he has landed (at
   * once for the still, which has no drop), then he points.
   */
  const meet = (at: GuideTimes): void => {
    if (drawn) return
    drawn = true
    later(at.hello, () => {
      setSaid(settled ? 'start' : 'hello')
      markAlleyGreeted()
    })
    later(at.point, () => setState('point'))
    later(at.light + DOORS_IN_TURN.length * at.every, () => setState('idle'))
    lightDoors(at.light)
  }
  // Never drawn (no WebGL, or a load slower than this): the doors light all
  // the same, and he says hello if he arrives after all.
  later(UNDRAWN_MS, () => lightDoors(0))
  // Done while the alley is up: the welcome's lights go out with him.
  createEffect(
    on(
      onboardingDue,
      (due) => {
        if (due) return
        quiet()
        light(null)
      },
      { defer: true },
    ),
  )

  // Counted once each: the welcome on a due install, and a door opened
  // from it.
  let viewed = false
  let completed = false
  createEffect(() => {
    if (viewed || !onboardingDue()) return
    viewed = true
    trackNativeOnboarding('native_onboarding_welcome_view')
  })
  createEffect(() => {
    if (completed || !viewed || !props.opened()) return
    completed = true
    trackNativeOnboarding('native_onboarding_welcome_complete')
  })

  // A door picked: what is still to come is called off, and the lit door
  // goes out. He is back, in his idle, when the door goes back, and the
  // door to start at is lit again, with his word on it.
  createEffect(
    on(
      () => props.aside(),
      (aside) => {
        if (!aside) {
          if (settled && untrack(onboardingDue)) light(START_DOOR)
          return
        }
        quiet()
        lighting = true
        drawn = true
        settled = true
        light(null)
        setState('idle')
        if (untrack(said) !== null) setSaid('start')
      },
      { defer: true },
    ),
  )

  // Faded out for a picked door, he stops drawing until it goes back: an
  // unseen Merc takes nothing from the door's open (a software renderer
  // otherwise stalls the open by seconds).
  const [resting, setResting] = createSignal(false)
  let restTimer: ReturnType<typeof setTimeout> | undefined
  const stopResting = (): void => {
    clearTimeout(restTimer)
    restTimer = undefined
  }
  createEffect(
    on(
      () => props.aside(),
      (aside) => {
        stopResting()
        if (!aside) {
          setResting(false)
          return
        }
        restTimer = setTimeout(
          () => {
            restTimer = undefined
            setResting(true)
          },
          still ? ASIDE_STILL_MS : ASIDE_MS,
        )
      },
    ),
  )
  onCleanup(stopResting)

  return (
    <Show when={onboardingDue() ? place() : null}>
      {(at) => (
        <>
          <div
            class="mp-alley-guide"
            data-testid="alley-guide"
            data-aside={props.aside() ? 'on' : 'off'}
            data-still={still ? 'on' : 'off'}
            aria-hidden="true"
          >
            {/* data-floor: the spot on the picture's floor line he stands
                on, for the walk to hold his feet to (probe-onboarding.mjs). */}
            <div
              class="mp-alley-guide__merc"
              data-floor={props.input().feet.join(',')}
              style={{
                left: `${at().x}px`,
                top: `${at().y}px`,
                width: `${at().size}px`,
                height: `${at().size}px`,
              }}
            >
              <MercOrStill
                state={state}
                voice={() => SILENT_VOICE}
                still={() => still}
                rings={false}
                paused={resting}
                class="mp-alley-guide__view"
                testId="alley-merc"
                onReady={() => meet(times)}
                onStill={() => meet(GUIDE_STILL_TIMES)}
              />
            </div>
            <Show when={at().line}>
              {(line) => (
                <p
                  class="mp-alley-guide__line"
                  data-shown={hello() ? 'on' : 'off'}
                  data-said={said() ?? 'none'}
                  data-lines={line().height > LINE_H ? 'two' : 'one'}
                  data-testid="alley-guide-line"
                  style={{
                    // Its middle under his feet: the stylesheet centres it.
                    left: `${line().x}px`,
                    top: `${line().y}px`,
                    'max-width': `${line().width}px`,
                  }}
                >
                  {heldAfterColon(lineText())}
                </p>
              )}
            </Show>
          </div>
          <span
            class="mp-alley-guide__said"
            aria-live="polite"
            data-testid="alley-guide-said"
          >
            {hello() ? lineText() : ''}
          </span>
        </>
      )}
    </Show>
  )
}
