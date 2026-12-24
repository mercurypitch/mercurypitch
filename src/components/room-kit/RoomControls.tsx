// ============================================================
// The room's controls: the mic button, a result's Again and Done, and the
// mic's blocked notice
// ============================================================
//
// The big round mic button under a premium room's stage starts a take and
// stops it. It shows one of four states (mic-state.ts), which the room
// names from its own phases: ready breathes and waits for the tap, wait is
// dimmed and still while the mic is open but it is not the singer's turn,
// sing lights up in the room's colour (--mic-lit) with a ring that follows
// the voice, and done is an outline. It nudges once after the demo's
// Try it. A room held still (the fixtures) shows the state with nothing
// moving. A result swaps it for Again and Done. A microphone that will not
// open swaps it for a notice and Try again, or, when the phone refused it
// and the shell can open the app's settings, for one wide Open Settings,
// the mic looked at again as the app comes back. The room says when each
// shows, and gives each its test id.
//
// A take that waits for so much of a voice (the onboarding's first note)
// hands the button how much is in, and a second ring, at the first one's
// rest, fills with it: the singer sees the note going in, and that the mic
// will close by itself.
//
// The voice's ring is the one part that moves every frame, so it is written
// straight to its own transform and opacity from a frame loop that runs
// only in sing: no signal, no layout, and no write at all while the level
// holds still. Held still, the ring is drawn once and the loop never
// starts.

import type { JSX } from 'solid-js'
import { createEffect, createSignal, onCleanup, Show, untrack } from 'solid-js'
import { Mic, MicFilled } from '@/components/icons'
import { nativeShellApi } from '@/stores/native-shell-store'
import { onAppReturn } from './app-leave'
import type { MicState } from './mic-state'
import { ringLevel, ringLook, smoothLevel } from './mic-state'
import { prefersReducedMotion } from './reduced-motion'
import { ROOM_KIT } from './room-kit.messages'
import styles from './RoomControls.module.css'
import type { CaptureFailure } from './useExerciseCapture'

export interface MicButtonProps {
  /** Ready, wait, sing or done (mic-state.ts): the room's phases say which. */
  state: MicState
  /**
   * How loud the singer is, 0..1 (levelFromRms of the newest frame). Read
   * once a frame while the state is sing; not reactive.
   */
  level: () => number
  /**
   * How much of what it listens for is in, 0..1, on the singer's turn: the
   * second ring fills with it. Left out, there is no second ring.
   */
  progress?: number
  /** One nudge, after the demo's Try it. */
  pulse: boolean
  /**
   * Nothing moves (a room's `still`, its fixtures): no glow breathing, no
   * pop, and the ring drawn once at the level it is given.
   */
  still?: boolean
  disabled: boolean
  label: string
  onClick: () => void
  testId: string
}

/** The ring's look is written again only when it moves this much. */
const SCALE_STEP = 0.002
const OPACITY_STEP = 0.01

/** The second ring: a track, and as much of it lit as is in. */
function FillRing(props: { progress: number }): JSX.Element {
  const filled = (): number => Math.min(1, Math.max(0, props.progress))
  return (
    <svg
      class={styles.fill}
      viewBox="0 0 100 100"
      aria-hidden="true"
      data-filled={filled().toFixed(2)}
    >
      <circle class={styles.track} cx="50" cy="50" r="48" />
      <circle
        class={styles.filled}
        classList={{ [styles.empty]: filled() === 0 }}
        cx="50"
        cy="50"
        r="48"
        pathLength="1"
        style={{ 'stroke-dashoffset': (1 - filled()).toFixed(3) }}
      />
    </svg>
  )
}

export function MicButton(props: MicButtonProps): JSX.Element {
  let ring: HTMLSpanElement | undefined
  const reduced = prefersReducedMotion()

  // The ring follows the voice for as long as it is the singer's turn.
  createEffect(() => {
    if (props.state !== 'sing') return
    const level = props.level
    const still = props.still === true
    const el = ring
    if (el === undefined) return
    let shown = still ? ringLevel(untrack(level)) : 0
    let last = performance.now()
    let scale = -1
    let opacity = -1
    const draw = (): void => {
      const look = ringLook(shown, reduced)
      if (
        Math.abs(look.scale - scale) < SCALE_STEP &&
        Math.abs(look.opacity - opacity) < OPACITY_STEP
      ) {
        return
      }
      scale = look.scale
      opacity = look.opacity
      if (!reduced) el.style.transform = `scale(${scale.toFixed(3)})`
      el.style.opacity = opacity.toFixed(2)
    }
    let frame = 0
    let following = true
    const follow = (now: number): void => {
      if (!following) return
      shown = smoothLevel(shown, ringLevel(level()), now - last)
      last = now
      draw()
      frame = requestAnimationFrame(follow)
    }
    draw()
    if (!still) frame = requestAnimationFrame(follow)
    onCleanup(() => {
      following = false
      if (frame !== 0) cancelAnimationFrame(frame)
      el.style.removeProperty('transform')
      el.style.removeProperty('opacity')
    })
  })

  return (
    <button
      type="button"
      class={styles.mic}
      classList={{
        [styles.micPulse]: props.pulse,
        [styles.still]: props.still === true,
      }}
      disabled={props.disabled}
      aria-label={props.label}
      onClick={() => props.onClick()}
      data-state={props.state}
      data-testid={props.testId}
    >
      <span class={styles.halo} aria-hidden="true" />
      <span ref={ring} class={styles.ring} aria-hidden="true" />
      <Show when={props.state === 'sing' && props.progress !== undefined}>
        <FillRing progress={props.progress ?? 0} />
      </Show>
      <span class={styles.disc} aria-hidden="true">
        <Show when={props.state === 'sing'} fallback={<Mic />}>
          <MicFilled />
        </Show>
      </span>
    </button>
  )
}

export interface ResultActionsProps {
  onAgain: () => void
  onDone: () => void
  againTestId: string
  doneTestId: string
}

/** A result's two ways on: the same again, or out of the room. */
export function ResultActions(props: ResultActionsProps): JSX.Element {
  return (
    <div class={styles.actions}>
      <button
        type="button"
        class={styles.again}
        onClick={() => props.onAgain()}
        data-testid={props.againTestId}
      >
        {ROOM_KIT.again}
      </button>
      <button
        type="button"
        class={styles.done}
        onClick={() => props.onDone()}
        data-testid={props.doneTestId}
      >
        {ROOM_KIT.done}
      </button>
    </div>
  )
}

export interface MicBlockedProps {
  /** Why the mic did not open. */
  block: CaptureFailure | null
  /** Try again: a new start, from the same tap. */
  onRetry: () => void
  retryTestId: string
  /**
   * Who says why: the notice itself (the default), or 'merc', whose own
   * line over it says it (the native onboarding), when the notice is only
   * its ways back.
   */
  saidBy?: 'notice' | 'merc'
}

/**
 * The mic would not open: why, and the way back. A refusal is not asked
 * about twice (iOS shows its prompt once, and Android after two refusals
 * no more), so a Try again changes nothing: where the app can open its
 * own Settings, Open Settings is the one wide button, and the app looks at
 * the mic again by itself as it comes back in front (the shell's word,
 * app-leave.ts, or the page showing again), from Settings or from
 * anywhere else the singer went.
 *
 * Only a return from somewhere the app went after the notice came up: the
 * phone's own prompt for the mic takes the app out of the front too (iOS
 * resigns active under it), and its return lands just after the refusal.
 * Looked at again then, the mic would be refused a second time at once and
 * Merc would say it is still off before the singer had done anything.
 *
 * A Try again stays only where the app cannot look by itself: off the
 * phone, for a mic that would not open for another reason, and where
 * Settings would not open, so the app never left.
 */
export function MicBlocked(props: MicBlockedProps): JSX.Element {
  const settings = () =>
    props.block === 'denied' ? nativeShellApi()?.openAppSettings : undefined
  /** Settings would not open: the app is not leaving, so nothing comes back. */
  const [stuck, setStuck] = createSignal(false)
  /** The app has left since the notice came up: to Settings, or anywhere. */
  let away = false
  /**
   * Back in front with the page showing: Android's resume can reach the
   * shell before its page shows, and the mic cannot open on a hidden page
   * (shared-audio-context.ts), so a hidden one waits for its own return.
   */
  const back = (): void => {
    if (!away || settings() === undefined) return
    if (document.visibilityState === 'hidden') return
    away = false
    props.onRetry()
  }
  const shown = (): void => {
    if (document.visibilityState === 'hidden') away = true
    else back()
  }
  // eslint-disable-next-line solid/reactivity -- read as the app comes back, as a handler is
  onCleanup(onAppReturn(back))
  document.addEventListener('visibilitychange', shown)
  onCleanup(() => document.removeEventListener('visibilitychange', shown))
  const openSettings = (open: () => Promise<boolean>): void => {
    away = true
    const refused = (): void => {
      away = false
      setStuck(true)
    }
    void open().then((opened) => {
      if (!opened) refused()
    }, refused)
  }
  return (
    <>
      <Show when={props.saidBy !== 'merc'}>
        {/* With no Try again beside Open Settings, the line asks for no
            second tap: the app looks again by itself. */}
        <p class={styles.blocked} role="alert">
          {props.block !== 'denied'
            ? ROOM_KIT.micFailed
            : settings() === undefined || stuck()
              ? ROOM_KIT.micRefused
              : ROOM_KIT.micRefusedSettings}
        </p>
      </Show>
      <div class={styles.actions}>
        <Show when={settings()}>
          {(open) => (
            <button
              type="button"
              class={styles.done}
              onClick={() => openSettings(open())}
              data-testid="mic-open-settings"
            >
              {ROOM_KIT.openSettings}
            </button>
          )}
        </Show>
        <Show when={settings() === undefined || stuck()}>
          <button
            type="button"
            class={settings() === undefined ? styles.done : styles.again}
            onClick={() => props.onRetry()}
            data-testid={props.retryTestId}
          >
            {ROOM_KIT.tryAgain}
          </button>
        </Show>
      </div>
    </>
  )
}
