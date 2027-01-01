// ============================================================
// NoticePill — the app's notices, one at a time, under the status bar
// ============================================================
//
// The web draws its notices as toasts, and on a phone it stacks them at the
// bottom, above the tab bar (Notifications.module.css says why the top and
// the row below the header both failed there). In the native app that strip
// is the dock, and in a premium room it is the room's own controls: two
// badges earned in one take stacked over them (owner, 17 Oct 2026). So the
// native shell draws the same store differently:
//
//   - one notice at a time, the rest queued (the store's `pill` presenter);
//   - centred under the status bar, between the header's controls, and
//     below them where the header has no gap to spare (notice-pill-place.ts);
//   - unlocks from the same moment merged into one pill, with a medallion
//     and the names on a second line;
//   - a tap or an upward swipe dismisses it, and a notice with an action
//     keeps its button at 44 px;
//   - a light haptic when an unlock arrives (NativeShell listens).
//
// Nothing here is new to the callers: `showNotification` is unchanged, and
// the web's `<Notifications />` is simply not mounted in the native build.
//
// The web draws it too, in its rooms: a room of the Exercises tab, or Merc's
// room in the Ear Lab, holds the pill while it is up (the store's
// `presentNoticesInPill`), since there a phone's toasts stood over the
// room's controls and its microphone, and a wide window's over its "?". The
// toast host mounts it, lazily (Notifications.tsx), and it sits under the
// room's bar rather than in its row (`noticePillCeiling`).

import type { Component } from 'solid-js'
import { createEffect, createSignal, on, onCleanup, onMount, Show, } from 'solid-js'
import './notice-pill.css'
import { unlockNames } from '@/lib/unlock-copy'
import { tabCoveredByShell } from '@/stores/native-shell-store'
import type { Notification } from '@/stores/notifications-store'
import { noticePillCeiling, removeNotification, unlockShown, } from '@/stores/notifications-store'
import { createNoticeSwipe, createShownNotice, NoticeMark } from './notice-kit'
import type { Box } from './notice-pill-place'
import { placeAsDrawn, placePill } from './notice-pill-place'

/** The exit, matched by `.mp-notice-pill.is-leaving` in shell.css. */
const EXIT_MS = 180
/** While a pill is up, the screen under it is measured again this often. */
const REMEASURE_MS = 250

/** Everything a tap can reach, for the pill to keep clear of. */
const TAPPABLE =
  'button, a[href], input, select, textarea, summary, [role="button"], ' +
  '[role="link"], [role="tab"], [role="switch"], [role="slider"], ' +
  '[tabindex]:not([tabindex="-1"])'

/**
 * Words a screen asks the pill to keep clear of, as it does a control: the
 * alley's welcome, whose headline an offline first launch's notice covered.
 * They take no tap, so a hit test cannot find them: they count wherever they
 * are drawn, unless the native shell has drawn a screen over the tab they
 * are in (More, a pushed screen), where they are out of sight.
 */
const KEEP_CLEAR = '[data-no-pill]'

/**
 * The controls on screen that a tap would reach: each one counts only if it
 * is what a tap on its own centre lands on. A header that has left (its
 * controls drop pointer events), a screen pushed over another, a control
 * under a sheet: none of those is in the way, and none of them is counted.
 */
function tappableBoxes(pill: HTMLElement): Box[] {
  const width = window.innerWidth
  const height = window.innerHeight
  const boxes: Box[] = []
  const clear = tabCoveredByShell()
    ? []
    : document.querySelectorAll<HTMLElement>(KEEP_CLEAR)
  for (const el of clear) {
    const r = el.getBoundingClientRect()
    if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= height)
      continue
    boxes.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom })
  }
  for (const el of document.querySelectorAll<HTMLElement>(TAPPABLE)) {
    if (pill.contains(el)) continue
    const r = el.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) continue
    if (r.bottom <= 0 || r.top >= height || r.right <= 0 || r.left >= width)
      continue
    const x = Math.min(Math.max(r.left + r.width / 2, 0), width - 1)
    const y = Math.min(Math.max(r.top + r.height / 2, 0), height - 1)
    // A document with no hit-testing (jsdom) counts every visible control.
    if (typeof document.elementsFromPoint === 'function') {
      const hit = document
        .elementsFromPoint(x, y)
        .find((under) => !pill.contains(under))
      if (hit === undefined || !el.contains(hit)) continue
    }
    boxes.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom })
  }
  return boxes
}

export interface NoticePillProps {
  /** No tap to feel from an unlock: the one who draws the pill gives it. */
  silent?: boolean
}

export const NoticePill: Component<NoticePillProps> = (props) => {
  const { shown, leaving } = createShownNotice({
    exitMs: EXIT_MS,
    onFresh: (notice) => {
      swipe.reset()
      setPlace(null)
      if (notice.unlocks !== undefined && props.silent !== true) unlockShown()
    },
    onGone: () => setPlace(null),
  })
  const [place, setPlace] = createSignal<{
    top: number
    left: number
    width: number
    docked: 'top' | 'below' | 'over'
  } | null>(null)
  let pill: HTMLDivElement | undefined
  let safe: HTMLDivElement | undefined

  const dismiss = (): void => {
    const notice = shown()
    if (notice !== undefined) removeNotification(notice.id)
  }
  const swipe = createNoticeSwipe(dismiss)

  /** Measure the screen and put the pill where nothing it covers is a control. */
  function measure(): void {
    if (pill === undefined || safe === undefined || shown() === undefined)
      return
    const area = safe.getBoundingClientRect()
    const controls = tappableBoxes(pill)
    const screen = {
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      safeTop: area.top,
      safeLeft: area.left,
      safeRight: window.innerWidth - area.right,
      safeBottom: window.innerHeight - area.bottom,
      ceiling: noticePillCeiling()?.getBoundingClientRect().bottom,
      controls,
    }
    // The width decides how the text wraps, and so the height the band is
    // measured with. The tallest height seen is the one placed with, so a
    // place is never chosen for a pill shorter than the one drawn there,
    // and the loop ends: the height can only grow, up to three times.
    let tallest = pill.offsetHeight
    let next = placePill({ ...screen, pillHeight: tallest })
    for (let pass = 0; pass < 3; pass += 1) {
      pill.style.width = `${next.width}px`
      if (pill.offsetHeight <= tallest) break
      tallest = pill.offsetHeight
      next = placePill({ ...screen, pillHeight: tallest })
    }
    // Written here as well as through the signal below: an unchanged place
    // leaves the signal alone, and the width must not stay at a trial value.
    pill.style.width = `${next.width}px`
    next = placeAsDrawn(screen, next, pill.offsetHeight)
    const was = place()
    if (
      was === null ||
      was.top !== next.top ||
      was.left !== next.left ||
      was.width !== next.width ||
      was.docked !== next.docked
    ) {
      setPlace(next)
    }
  }

  createEffect(
    on(shown, (notice) => {
      if (notice === undefined) return
      requestAnimationFrame(measure)
    }),
  )

  onMount(() => {
    const timer = setInterval(() => {
      if (shown() !== undefined && !leaving()) measure()
    }, REMEASURE_MS)
    window.addEventListener('resize', measure)
    onCleanup(() => {
      clearInterval(timer)
      window.removeEventListener('resize', measure)
    })
  })

  return (
    <>
      <div class="mp-notice-safe" ref={safe} aria-hidden="true" />
      <div class="mp-notice" role="status" aria-atomic="true">
        <Show when={shown()?.id} keyed>
          {(_id) => {
            const notice = (): Notification => shown()!
            const names = (): string | null =>
              (notice().unlocks?.length ?? 0) > 1
                ? unlockNames(notice().unlocks!)
                : null
            return (
              <div
                ref={pill}
                class={`mp-notice-pill mp-notice-pill--${notice().type}`}
                classList={{
                  'is-placed': place() !== null,
                  'is-leaving': leaving(),
                  'is-dragging': swipe.drag() !== 0,
                  'mp-notice-pill--below': place()?.docked === 'below',
                  'mp-notice-pill--over': place()?.docked === 'over',
                }}
                role={notice().type === 'error' ? 'alert' : undefined}
                style={{
                  top: place() === null ? undefined : `${place()!.top}px`,
                  left: place() === null ? undefined : `${place()!.left}px`,
                  width: place() === null ? undefined : `${place()!.width}px`,
                  '--mp-notice-drag': `${swipe.drag()}px`,
                }}
                data-testid="notice-pill"
                data-notice-type={notice().type}
                data-unlock={notice().unlocks === undefined ? undefined : 'on'}
              >
                <button
                  type="button"
                  class="mp-notice-pill__body"
                  data-testid="notice-pill-body"
                  {...swipe.handlers}
                >
                  <NoticeMark notice={notice()} base="mp-notice-pill" />
                  <span class="mp-notice-pill__words">
                    <span class="mp-notice-pill__text">
                      <Show when={notice().title}>
                        {(title) => (
                          <strong class="mp-notice-pill__title">
                            {title()}
                          </strong>
                        )}
                      </Show>
                      {notice().message}
                    </span>
                    <Show when={names()}>
                      {(list) => (
                        <span
                          class="mp-notice-pill__names"
                          data-testid="notice-pill-names"
                        >
                          {list()}
                        </span>
                      )}
                    </Show>
                  </span>
                </button>
                <Show when={notice().action}>
                  {(action) => (
                    <span class="mp-notice-pill__actions">
                      <button
                        type="button"
                        class="mp-notice-pill__action"
                        data-testid="notice-pill-action"
                        onClick={() => {
                          action().onClick()
                          removeNotification(notice().id)
                        }}
                      >
                        {action().label}
                      </button>
                      <Show when={notice().secondaryAction}>
                        {(second) => (
                          <button
                            type="button"
                            class="mp-notice-pill__action mp-notice-pill__action--quiet"
                            data-testid="notice-pill-secondary"
                            onClick={() => {
                              second().onClick()
                              removeNotification(notice().id)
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
          }}
        </Show>
      </div>
    </>
  )
}
