// ============================================================
// NoticeHost: the app's messages, a line of text under the page's name
// ============================================================
//
// Owner, 1 January 2027 (D-127, B): a message is a line of text under the
// name of the page or room it arrives on. The name and Back stay where they
// are. A page makes the line's room by moving down; a room has that room
// already and moves only for what is taller, a new badge or a message with
// a button (notice-line.css has each one's sum).
//
// So the message is drawn inside the screen that is on top, in the slot that
// screen keeps under its name (notice-slots.ts), and what it takes of the
// screen is written on <html> as `--notice-<level>`, for that level's
// screens to move by. Nothing is measured against what is on the screen and
// nothing is covered.
//
// A dialog with no slot of its own may lie over the screen that has one. The
// line would be out of sight there, so it is looked for where it should be,
// and a line that a tap cannot reach is drawn as the pill instead
// (NoticePill.tsx), which finds a clear place for itself.

import type { Component } from 'solid-js'
import { createEffect, createSignal, on, onCleanup, onMount, Show, } from 'solid-js'
import { Portal } from 'solid-js/web'
import './notice-line.css'
import { createNoticeSwipe, createShownNotice, NoticeMark, } from '@/components/notice-pill/notice-kit'
import { NoticePill } from '@/components/notice-pill/NoticePill'
import { unlockNames } from '@/lib/unlock-copy'
import type { NoticeLevel } from '@/stores/notice-slots'
import { noticeSlot } from '@/stores/notice-slots'
import type { Notification } from '@/stores/notifications-store'
import { removeNotification, unlockShown } from '@/stores/notifications-store'

/** The way out, matched by `.mp-notice-line.is-leaving`. */
const EXIT_MS = 180
/** How often a line on screen is looked for, and how many misses in a row
 *  say that something lies over it rather than that a screen is moving. */
const LOOK_MS = 150
const MISSES = 2

/** Whether a tap in the middle of the `words` lands on them. */
function inSight(words: HTMLElement): boolean {
  // A document with no hit-testing (jsdom) has nothing over anything.
  if (typeof document.elementFromPoint !== 'function') return true
  const box = words.getBoundingClientRect()
  const hit = document.elementFromPoint(
    box.left + box.width / 2,
    box.top + box.height / 2,
  )
  return hit !== null && words.contains(hit)
}

interface NoticeLineProps {
  notice: Notification
  level: NoticeLevel
  leaving: boolean
  onCovered: () => void
}

const NoticeLine: Component<NoticeLineProps> = (props) => {
  let line: HTMLDivElement | undefined
  let words: HTMLDivElement | undefined
  const swipe = createNoticeSwipe(() => removeNotification(props.notice.id))
  const names = (): string | null => {
    const unlocks = props.notice.unlocks ?? []
    return unlocks.length > 1 ? unlockNames(unlocks) : null
  }

  onMount(() => {
    const at = line
    if (at === undefined) return
    const page = document.documentElement.style
    const taken = `--notice-${props.level}`
    const measure = (): void => {
      page.setProperty(taken, `${at.offsetHeight}px`)
    }
    measure()
    const sizes = new ResizeObserver(measure)
    sizes.observe(at)
    let misses = 0
    const look = setInterval(() => {
      if (props.leaving || words === undefined) return
      misses = inSight(words) ? 0 : misses + 1
      if (misses === MISSES) props.onCovered()
    }, LOOK_MS)
    onCleanup(() => {
      sizes.disconnect()
      clearInterval(look)
      page.removeProperty(taken)
    })
  })

  return (
    <div
      ref={line}
      class={`mp-notice-line mp-notice-line--${props.notice.type}`}
      classList={{
        'is-leaving': props.leaving,
        'is-dragging': swipe.drag() !== 0,
      }}
      role={props.notice.type === 'error' ? 'alert' : undefined}
      style={{ '--mp-notice-drag': `${swipe.drag()}px` }}
      data-testid="notice-line"
      data-notice-type={props.notice.type}
      data-unlock={props.notice.unlocks === undefined ? undefined : 'on'}
    >
      {/* No button: every notice leaves by itself, so the tap is for the
          hand alone. What a notice offers to do is a button. */}
      <div
        ref={words}
        class="mp-notice-line__body"
        data-testid="notice-line-body"
        {...swipe.handlers}
      >
        <NoticeMark notice={props.notice} base="mp-notice-line" />
        <span class="mp-notice-line__words">
          <span class="mp-notice-line__text">
            <Show when={props.notice.title}>
              {(title) => (
                <strong class="mp-notice-line__title">{title()}</strong>
              )}
            </Show>
            {props.notice.message}
          </span>
          <Show when={names()}>
            {(list) => (
              <span
                class="mp-notice-line__names"
                data-testid="notice-line-names"
              >
                {list()}
              </span>
            )}
          </Show>
        </span>
      </div>
      <Show when={props.notice.action}>
        {(action) => (
          <span class="mp-notice-line__actions">
            <button
              type="button"
              class="mp-notice-line__action"
              data-testid="notice-line-action"
              onClick={() => {
                action().onClick()
                removeNotification(props.notice.id)
              }}
            >
              {action().label}
            </button>
            <Show when={props.notice.secondaryAction}>
              {(second) => (
                <button
                  type="button"
                  class="mp-notice-line__action mp-notice-line__action--quiet"
                  data-testid="notice-line-secondary"
                  onClick={() => {
                    second().onClick()
                    removeNotification(props.notice.id)
                  }}
                >
                  {second().label}
                </button>
              )}
            </Show>
          </span>
        )}
      </Show>
    </div>
  )
}

export const NoticeHost: Component = () => {
  const { shown, leaving } = createShownNotice({
    exitMs: EXIT_MS,
    onFresh: (notice) => {
      if (notice.unlocks !== undefined) unlockShown()
    },
  })
  const [covered, setCovered] = createSignal(false)
  createEffect(
    on([() => shown()?.id, noticeSlot], () => {
      setCovered(false)
    }),
  )
  const place = (): ReturnType<typeof noticeSlot> =>
    covered() ? null : noticeSlot()

  return (
    <>
      <Show when={place()} keyed fallback={<NoticePill silent />}>
        {(slot) => (
          <Show when={shown()?.id} keyed>
            {(_id) => (
              <Portal mount={slot.element}>
                <NoticeLine
                  notice={shown()!}
                  level={slot.level}
                  leaving={leaving()}
                  onCovered={() => setCovered(true)}
                />
              </Portal>
            )}
          </Show>
        )}
      </Show>
    </>
  )
}
