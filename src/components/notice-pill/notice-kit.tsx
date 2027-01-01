// ============================================================
// The parts of a notice that do not depend on where it is drawn
// ============================================================
//
// The app's messages are drawn in two ways: as a pill over the screen
// (NoticePill.tsx) and, in the native app, as a line in the screen's own
// flow (the app's NoticeHost.tsx). Both show one at a time, keep it while
// it leaves, mark it the same way and let a tap or a swipe up end it.

import type { Accessor, Component, JSX } from 'solid-js'
import { createEffect, createSignal, Match, on, onCleanup, Show, Switch, } from 'solid-js'
import { AlertTriangle, CheckCircle, XCircle } from '@/components/icons'
import { badgeArtSrc } from '@/lib/badge-art'
import type { Notification } from '@/stores/notifications-store'
import { notifications } from '@/stores/notifications-store'

/** How far up a drag has to travel to throw a notice away. */
const SWIPE_DISMISS_PX = 24
/** A drag shorter than this is still a tap. */
const TAP_SLOP_PX = 6

const TypeIcon: Component<{ type: Notification['type'] }> = (props) => (
  <Switch>
    <Match when={props.type === 'success'}>
      <CheckCircle />
    </Match>
    <Match when={props.type === 'warning'}>
      <AlertTriangle />
    </Match>
    <Match when={props.type === 'error'}>
      <XCircle />
    </Match>
    <Match when={props.type === 'info'}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <line x1="12" y1="11" x2="12" y2="16" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    </Match>
  </Switch>
)

/**
 * A notice's leading mark: the first unlock's medallion, or the type's icon.
 * `base` is the block its classes belong to: `base__art` and `base__icon`.
 */
export const NoticeMark: Component<{ notice: Notification; base: string }> = (
  props,
) => {
  const art = (): string | undefined =>
    badgeArtSrc(props.notice.unlocks?.[0]?.icon)
  return (
    <Show
      when={art()}
      fallback={
        <span class={`${props.base}__icon`} aria-hidden="true">
          <TypeIcon type={props.notice.type} />
        </span>
      }
    >
      {(src) => (
        <img
          class={`${props.base}__art`}
          src={src()}
          width="192"
          height="192"
          alt=""
          decoding="async"
        />
      )}
    </Show>
  )
}

export interface ShownNotice {
  /** The store's one visible notice, kept while it leaves. */
  shown: Accessor<Notification | undefined>
  leaving: Accessor<boolean>
}

/** Follow the store's one visible notice, and keep it for its way out. */
export function createShownNotice(options: {
  /** How long the way out takes. */
  exitMs: number
  /** Another notice than the one before came up. */
  onFresh?: (notice: Notification) => void
  /** The last one has left the screen. */
  onGone?: () => void
}): ShownNotice {
  const [shown, setShown] = createSignal<Notification | undefined>()
  const [leaving, setLeaving] = createSignal(false)
  let exitTimer: ReturnType<typeof setTimeout> | undefined
  const stay = (): void => {
    if (exitTimer !== undefined) clearTimeout(exitTimer)
    exitTimer = undefined
  }
  createEffect(
    on(
      () => notifications()[0],
      (next) => {
        stay()
        if (next !== undefined) {
          const fresh = next.id !== shown()?.id
          setShown(next)
          setLeaving(false)
          if (fresh) options.onFresh?.(next)
          return
        }
        if (shown() === undefined) return
        setLeaving(true)
        exitTimer = setTimeout(() => {
          exitTimer = undefined
          setShown(undefined)
          setLeaving(false)
          options.onGone?.()
        }, options.exitMs)
      },
    ),
  )
  onCleanup(stay)
  return { shown, leaving }
}

type PointerHandler = JSX.EventHandler<HTMLElement, PointerEvent>

export interface NoticeSwipe {
  /** How far up the finger has it, in px: zero or less. */
  drag: Accessor<number>
  reset: () => void
  handlers: {
    onPointerDown: PointerHandler
    onPointerMove: PointerHandler
    onPointerUp: () => void
    onPointerCancel: () => void
    onTouchEnd: JSX.EventHandler<HTMLElement, TouchEvent>
    onClick: () => void
  }
}

/** A tap, or a swipe up, ends a notice. */
export function createNoticeSwipe(dismiss: () => void): NoticeSwipe {
  const [drag, setDrag] = createSignal(0)
  let startY: number | null = null
  let moved = false
  const onPointerEnd = (): void => {
    if (startY === null) return
    startY = null
    if (drag() <= -SWIPE_DISMISS_PX) {
      dismiss()
      return
    }
    setDrag(0)
  }
  return {
    drag,
    reset: () => setDrag(0),
    handlers: {
      onPointerDown: (event) => {
        startY = event.clientY
        moved = false
        event.currentTarget.setPointerCapture?.(event.pointerId)
      },
      onPointerMove: (event) => {
        if (startY === null) return
        const dy = event.clientY - startY
        if (Math.abs(dy) > TAP_SLOP_PX) moved = true
        setDrag(Math.min(0, dy))
      },
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      // A short drag is a tap to the browser still, and the words have moved
      // from under it: its click landed on what stood behind them.
      onTouchEnd: (event) => {
        if (moved && event.cancelable) event.preventDefault()
      },
      onClick: () => {
        if (moved) {
          moved = false
          return
        }
        dismiss()
      },
    },
  }
}
