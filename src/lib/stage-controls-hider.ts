// ============================================================
// Stage controls hider: one place that decides when controls hide or stay
// ============================================================
//
// Shared by Karaoke Night's web zen stage and the native app's run shell
// (Sing and Karaoke rooms). While playback or a run is active and nothing
// holds the controls on screen, the idle timer hides them after 4 s (5 s on
// a TV). Pausing, holding a finger down, opening a sheet, loading, an error
// or notice, an active screen reader, or turning the preference off brings
// them back immediately and holds them until the condition clears.
//
// `bindStage` attaches the shared pointer, mouse, keyboard, and TV-remote
// wake rules to a stage container:
//   - Stay controls (`[data-controls-stay]`) work at once while the rest is
//     hidden. Where one goes with the rest but is still the first thing a mouse
//     left lying there should press, it says `mouse`: a finger only brings it
//     back.
//   - A touch anywhere else while hidden only brings controls back and eats
//     the following click, so tapping a lyric line never seeks.
//   - On a TV, the first arrow or OK while hidden only brings controls back,
//     a held key's repeats with it, and the focus stays where it was;
//     Play/Pause and Space pass through at once.
//   - On a computer every key wakes the controls and does its work, but Enter
//     on a control nobody can see only brings it back.
//   - A screen reader's tap always does its work, and holds the controls from
//     then on. It reads the hidden ones out (they stay in the tree), so to it
//     nothing was away.
//   - Coming back to the page (a phone call, another app) shows them.

import { batch, createEffect, createSignal, onCleanup, untrack } from 'solid-js'

/** Idle wait before hiding controls on phones, tablets, and computers (ms). */
export const CONTROLS_HIDE_DELAY_MS = 4000

/** Idle wait before hiding controls on a television (ms). */
export const CONTROLS_HIDE_TV_DELAY_MS = 5000

/** Minimum mouse travel on desktop or TV before movement wakes the controls (px). */
export const POINTER_WAKE_MOVE_PX = 6

/** Window after a hidden non-stay pointerdown during which its click is swallowed (ms). */
export const EAT_CLICK_WINDOW_MS = 700

/** Clicks within this window after a pointer event are pointer echoes, not assistive clicks (ms). */
export const ASSISTIVE_POINTER_ECHO_MS = 1000

/** Clicks within this window after Enter/Space are keyboard echoes, not assistive clicks (ms). */
export const ASSISTIVE_KEY_ECHO_MS = 150

/** DOM attribute on controls that act at once while the rest is hidden: for any press, or with the value `mouse` for a mouse and the keys alone. */
export const CONTROLS_STAY_ATTR = 'data-controls-stay'

/** A remote's keys that move or press the focus. */
const REMOTE_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Enter',
])

/** Keys held for a chord, or that turn the volume: nobody asks for controls. */
const SILENT_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'AltGraph',
  'Meta',
  'CapsLock',
  'AudioVolumeUp',
  'AudioVolumeDown',
  'AudioVolumeMute',
])

export interface StageControlsHiderOptions {
  /** Whether auto-hide is switched on ("Hide controls while singing"). Defaults to true. */
  readonly enabled?: () => boolean
  /** Whether playback or the run is actively playing. */
  readonly playing: () => boolean
  /** Television mode: waits 5 s instead of 4 s. Defaults to false. */
  readonly tv?: () => boolean
  /** Any sheet, drawer, modal, or overlay is open. */
  readonly sheetOpen?: () => boolean
  /** Media or stage is currently loading. */
  readonly loading?: () => boolean
  /** An error card or visible notice/toast is on screen. */
  readonly errorOrNotice?: () => boolean
}

export interface StageControlsBindOptions {
  /** Whether to ignore keyboard events while an external layer owns focus (e.g. a pushed screen). */
  readonly active?: () => boolean
}

export interface StageControlsHider {
  /** True while auto-hidden controls should be faded out. */
  readonly hidden: () => boolean
  /** True whenever all conditions allow auto-hide to run (not paused, not held, enabled). */
  readonly canHide: () => boolean
  /** Active idle wait in ms (4000 default, 5000 on TV). */
  readonly delayMs: () => number
  /** Bring controls back now and restart the idle timer if hiding is allowed. */
  readonly wake: () => void
  /** Set or clear a named imperative hold (e.g. 'finger', 'scrubber', 'assistive'). */
  readonly hold: (key: string, active: boolean) => void
  /** Whether a named imperative hold is currently set. */
  readonly hasHold: (key: string) => boolean
  /** Attach pointer, mouse, focus, and keyboard/TV wake rules to a stage root element. */
  readonly bindStage: (
    element: HTMLElement,
    options?: StageControlsBindOptions,
  ) => () => void
}

export interface AssistiveClickSample {
  readonly isTrusted: boolean
  readonly detail: number
  readonly timeStamp: number
}

export interface AssistiveLastInput {
  readonly lastPointerAt: number
  readonly lastKeyAt: number
}

/**
 * True when a click carries the signature of assistive tech activation
 * (VoiceOver double-tap / VO+Space, TalkBack, NVDA browse mode, Switch Control):
 * trusted, zero pointer detail, and not echoing a recent pointer or Space/Enter key.
 */
export function isAssistiveClick(
  sample: AssistiveClickSample,
  last: AssistiveLastInput,
): boolean {
  if (!sample.isTrusted || sample.detail !== 0) return false
  if (sample.timeStamp - last.lastPointerAt < ASSISTIVE_POINTER_ECHO_MS) {
    return false
  }
  if (sample.timeStamp - last.lastKeyAt < ASSISTIVE_KEY_ECHO_MS) {
    return false
  }
  return true
}

/** The parts of a pointer event that tell a screen reader's press from a hand's. */
export interface AssistivePointerSample {
  readonly pointerType: string
  readonly width: number
  readonly height: number
  readonly pressure: number
}

/**
 * True for the press a screen reader makes. The click after it follows a
 * pointer like any other, so the click alone can't tell. Chromium sends it as a
 * mouse of 1 by 1 with no pressure, on Android (TalkBack) as on a computer; a
 * real mouse presses with 0.5 there. Safari reports no pressure for a real
 * mouse either, so this goes for Chromium alone. VoiceOver's has no size at all
 * (WebKit bug 222627), and no finger or mouse is that small.
 */
export function isAssistivePointer(
  sample: AssistivePointerSample,
  userAgent: string,
): boolean {
  if (!/Android|Chrome\//i.test(userAgent)) {
    return sample.width === 0 && sample.height === 0
  }
  return (
    sample.pointerType === 'mouse' &&
    sample.width === 1 &&
    sample.height === 1 &&
    sample.pressure === 0
  )
}

function isStayTarget(target: EventTarget | null, pointer = 'mouse'): boolean {
  if (!(target instanceof Element)) return false
  const stays = target
    .closest(`[${CONTROLS_STAY_ATTR}]`)
    ?.getAttribute(CONTROLS_STAY_ATTR)
  if (stays === undefined || stays === null) return false
  return stays !== 'mouse' || pointer === 'mouse'
}

/** A control under the key, as opposed to the stage itself. */
function isControl(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest('button, a, input, [role="button"], [role="slider"]') !==
      null
  )
}

/**
 * Create a reactive controls-hiding state machine bound to the current Solid owner.
 */
export function createStageControlsHider(
  options: StageControlsHiderOptions,
): StageControlsHider {
  const [hidden, setHidden] = createSignal(false)
  const [holdVersion, setHoldVersion] = createSignal(0)
  const [activityTick, setActivityTick] = createSignal(0)
  const namedHolds = new Set<string>()
  let timer: ReturnType<typeof setTimeout> | undefined

  const clearTimer = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  const delayMs = (): number =>
    options.tv?.() === true ? CONTROLS_HIDE_TV_DELAY_MS : CONTROLS_HIDE_DELAY_MS

  const canHide = (): boolean => {
    if (options.enabled !== undefined && !options.enabled()) return false
    if (!options.playing()) return false
    if (options.sheetOpen?.() === true) return false
    if (options.loading?.() === true) return false
    if (options.errorOrNotice?.() === true) return false
    holdVersion()
    return namedHolds.size === 0
  }

  const wake = (): void => {
    batch(() => {
      setHidden(false)
      setActivityTick((n) => n + 1)
    })
  }

  const hold = (key: string, active: boolean): void => {
    const had = namedHolds.has(key)
    if (active === had) return
    if (active) namedHolds.add(key)
    else namedHolds.delete(key)
    setHoldVersion((n) => n + 1)
  }

  const hasHold = (key: string): boolean => {
    holdVersion()
    return namedHolds.has(key)
  }

  createEffect(() => {
    const allowed = canHide()
    const wait = delayMs()
    activityTick()

    clearTimer()

    if (!allowed) {
      setHidden(false)
      return
    }

    if (untrack(hidden)) return

    timer = setTimeout(() => {
      timer = undefined
      if (untrack(canHide)) setHidden(true)
    }, wait)
  })

  onCleanup(() => {
    clearTimer()
  })

  const bindStage = (
    element: HTMLElement,
    bindOptions: StageControlsBindOptions = {},
  ): (() => void) => {
    const isActive = bindOptions.active ?? (() => true)

    const activePointers = new Set<number>()
    let pendingEatClick = false
    let eatClickUntil = 0
    let lastPointerAt = Number.NEGATIVE_INFINITY
    let lastKeyAt = Number.NEGATIVE_INFINITY
    let lastMouseX: number | null = null
    let lastMouseY: number | null = null
    /** The remote's key that only woke the controls, until it is let go. */
    let wokeBy: string | null = null

    const releaseFinger = (pointerId?: number): void => {
      if (pointerId === undefined) activePointers.clear()
      else activePointers.delete(pointerId)
      if (activePointers.size === 0) hold('finger', false)
    }

    const swallow = (event: Event): void => {
      event.preventDefault()
      event.stopPropagation()
      event.stopImmediatePropagation()
    }

    const onPointerDown = (event: PointerEvent): void => {
      // Noticed before a song plays too: the press that starts it may be the
      // only one. Nothing is away for a screen reader, so its tap does its
      // work. A finger on the glass means that it is off again.
      if (isAssistivePointer(event, navigator.userAgent)) {
        hold('assistive', true)
      } else if (event.pointerType === 'touch') {
        hold('assistive', false)
      }

      if (!isActive()) return
      if (event.pointerType === 'mouse' && event.button !== 0) return

      // Read before the finger's own hold shows the controls.
      const eats =
        untrack(hidden) && !isStayTarget(event.target, event.pointerType)
      lastPointerAt = event.timeStamp
      activePointers.add(event.pointerId)
      hold('finger', true)
      pendingEatClick = eats
      eatClickUntil = 0

      wake()
    }

    const onPointerUp = (event: PointerEvent): void => {
      lastPointerAt = event.timeStamp
      releaseFinger(event.pointerId)
      if (pendingEatClick && activePointers.size === 0) {
        pendingEatClick = false
        eatClickUntil = Date.now() + EAT_CLICK_WINDOW_MS
      }
    }

    // A scroll of the words, or a call over the page: no click follows.
    const onPointerCancel = (event: PointerEvent): void => {
      lastPointerAt = event.timeStamp
      releaseFinger(event.pointerId)
      pendingEatClick = false
    }

    // No click follows a finger the window lost, either.
    const onWindowBlur = (): void => {
      releaseFinger()
      pendingEatClick = false
    }

    const onVisibility = (): void => {
      if (document.visibilityState === 'visible') wake()
    }

    const onPointerMove = (event: PointerEvent): void => {
      if (!isActive()) return
      if (event.pointerType !== 'mouse') return
      if (lastMouseX !== null && lastMouseY !== null) {
        const dx = event.clientX - lastMouseX
        const dy = event.clientY - lastMouseY
        if (Math.hypot(dx, dy) >= POINTER_WAKE_MOVE_PX) {
          lastMouseX = event.clientX
          lastMouseY = event.clientY
          wake()
        }
      } else {
        lastMouseX = event.clientX
        lastMouseY = event.clientY
      }
    }

    const onClickCapture = (event: MouseEvent): void => {
      const assistive = isAssistiveClick(event, { lastPointerAt, lastKeyAt })
      if (assistive) hold('assistive', true)
      if (!isActive()) return

      if (pendingEatClick || Date.now() < eatClickUntil) {
        pendingEatClick = false
        eatClickUntil = 0
        swallow(event)
        return
      }

      wake()
    }

    const onFocusIn = (): void => {
      if (!isActive()) return
      if (untrack(hidden)) wake()
    }

    const onKeyDownCapture = (event: KeyboardEvent): void => {
      if (event.key === 'Enter' || event.code === 'Space') {
        lastKeyAt = event.timeStamp
      }
      if (!isActive()) return

      if (wokeBy !== null && event.repeat && event.key === wokeBy) {
        swallow(event)
        return
      }
      wokeBy = null
      if (SILENT_KEYS.has(event.key)) return

      if (untrack(hidden)) {
        const unseen =
          event.key === 'Enter' &&
          isControl(event.target) &&
          !isStayTarget(event.target)
        const remote = options.tv?.() === true && REMOTE_KEYS.has(event.key)
        if (unseen || remote) {
          wokeBy = event.key
          swallow(event)
        }
      }
      wake()
    }

    // A button answers Space as it comes up, so a long press still is a key's.
    const onKeyUp = (event: KeyboardEvent): void => {
      wokeBy = null
      if (event.key === 'Enter' || event.code === 'Space') {
        lastKeyAt = event.timeStamp
      }
    }

    element.addEventListener('pointerdown', onPointerDown, true)
    element.addEventListener('click', onClickCapture, true)
    element.addEventListener('pointermove', onPointerMove, { passive: true })
    element.addEventListener('focusin', onFocusIn)
    window.addEventListener('pointerup', onPointerUp, true)
    window.addEventListener('pointercancel', onPointerCancel, true)
    window.addEventListener('blur', onWindowBlur)
    window.addEventListener('keydown', onKeyDownCapture, true)
    window.addEventListener('keyup', onKeyUp, true)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      releaseFinger()
      element.removeEventListener('pointerdown', onPointerDown, true)
      element.removeEventListener('click', onClickCapture, true)
      element.removeEventListener('pointermove', onPointerMove)
      element.removeEventListener('focusin', onFocusIn)
      window.removeEventListener('pointerup', onPointerUp, true)
      window.removeEventListener('pointercancel', onPointerCancel, true)
      window.removeEventListener('blur', onWindowBlur)
      window.removeEventListener('keydown', onKeyDownCapture, true)
      window.removeEventListener('keyup', onKeyUp, true)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }

  return {
    hidden,
    canHide,
    delayMs,
    wake,
    hold,
    hasHold,
    bindStage,
  }
}
