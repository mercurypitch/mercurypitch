// ── OverflowMenu ─────────────────────────────────────────────────────
// The "..." that keeps a surface from becoming a wall of buttons.
//
// Written because there were already two of these — the tab bar's
// AppNavOverflowMenu and a hand-rolled one inside UvrSessionActions —
// and a third would have been the point at which the Escape key works
// on some menus and not others. This is the one the session card uses,
// and the one anything new should use.
//
// It portals outside the scrolling content so cards do not clip it. Inside
// a dialog it stays in that dialog's interaction/focus boundary; elsewhere
// it mounts under <body>, like InfoPopover.
//
// On a narrow screen it is a bottom sheet instead of a popover. A
// popover anchored to a card in a two-column phone layout has nowhere to
// go: it either runs off the edge or covers the thing it belongs to.
//
// It closes by the app's one rule for floating panels (use-popover-layer):
// a press outside, a scroll that moves the trigger, a resize, and Escape
// for the top layer only. The sheet is pinned to the viewport, so only a
// press outside or Escape closes it.

import type { Component, JSX } from 'solid-js'
import { children, createEffect, createMemo, createSignal, Index, onCleanup, Show, } from 'solid-js'
import { Portal } from 'solid-js/web'
import { placePopover, usePopoverLayer } from '@/lib/use-popover-layer'
import { isNarrow } from '@/lib/use-viewport'
import styles from './OverflowMenu.module.css'

export interface OverflowMenuItem {
  /** Stable identity for the row — also the test hook. */
  key: string
  label: string
  icon?: () => JSX.Element
  /** A second line, for a row whose consequence is not obvious. */
  note?: string
  disabled?: boolean
  /** Defined for selectable choices; omitted for ordinary actions. */
  checked?: boolean
  checkType?: 'radio' | 'checkbox'
  /**
   * Separate independent radio choices, such as playback source and tone.
   * Ignored on the first row: a list built to follow other rows can open a
   * menu of its own, and a menu never opens on a divider.
   */
  separatorBefore?: boolean
  /** A guided tour's hook (`data-tour`) on the row, for a step that picks it. */
  tour?: string
  /**
   * Sorted to the bottom, under a divider.
   *
   * Not decoration: Delete and "Upgrade this session" both replace
   * something, and a menu that puts them next to Play along is a menu
   * that gets one of them clicked by accident.
   */
  destructive?: boolean
  /** Given the press, for a dialog that opens on it. */
  onSelect: (press?: Event) => void
}

export interface OverflowMenuProps {
  /** Names the trigger and the panel for screen readers. */
  label: string
  items: OverflowMenuItem[]
  disabled?: boolean
  /** Starts any work the rows need before the singer chooses one. */
  onOpen?: () => void
  /** Extra class on the trigger, so a host can size it to its own row. */
  triggerClass?: string
  /** Instrument surfaces may use their own artwork without reimplementing menus. */
  triggerContent?: JSX.Element
  panelClass?: string
  triggerTitle?: string
  testId?: string
  /** A guided tour's hook (`data-tour`) on the trigger, for a step that opens it. */
  triggerTour?: string
}

export const OverflowMenu: Component<OverflowMenuProps> = (props) => {
  const [open, setOpen] = createSignal(false)
  const [pos, setPos] = createSignal({ x: 0, y: 0 })
  let trigger: HTMLButtonElement | undefined
  let panel: HTMLDivElement | undefined
  const triggerContent = children(() => props.triggerContent)

  // Ordinary rows keep their given order; destructive ones go last
  // whatever order the caller listed them in, so a host cannot
  // accidentally put Delete in the middle.
  const rows = createMemo(() => [
    ...props.items.filter((item) => item.destructive !== true),
    ...props.items.filter((item) => item.destructive === true),
  ])
  const firstDestructive = createMemo(() =>
    rows().findIndex((item) => item.destructive === true),
  )

  const sheet = (): boolean => isNarrow()

  const place = (): void => {
    if (trigger === undefined || panel === undefined || sheet()) return
    // Right-aligned to the trigger, then pulled back inside the viewport —
    // a card at the right edge of the grid would otherwise open past it.
    const { x, y } = placePopover(
      trigger.getBoundingClientRect(),
      { width: panel.offsetWidth, height: panel.offsetHeight },
      { width: window.innerWidth, height: window.innerHeight },
    )
    setPos({ x, y })
  }

  /** The rows a keyboard can actually land on. */
  const focusable = (): HTMLButtonElement[] =>
    Array.from(
      panel?.querySelectorAll<HTMLButtonElement>(
        '[role^="menuitem"]:not([disabled])',
      ) ?? [],
    )

  const focusRow = (index: number): void => {
    const items = focusable()
    if (items.length === 0) return
    const wrapped = ((index % items.length) + items.length) % items.length
    items[wrapped]?.focus()
  }

  const currentRow = (): number =>
    focusable().indexOf(document.activeElement as HTMLButtonElement)

  const close = (restoreFocus = true): void => {
    setOpen(false)
    if (restoreFocus) trigger?.focus()
  }

  const openMenu = (): void => {
    if (open()) return
    props.onOpen?.()
    setOpen(true)
  }

  createEffect(() => {
    if (props.disabled === true && open()) close(false)
  })

  usePopoverLayer({
    open,
    onClose: (reason) => close(reason === 'escape'),
    inside: () => [trigger, panel],
    pinned: sheet,
  })

  createEffect(() => {
    if (!open()) return
    place()
    // Focus the first row once the portal has painted, so a keyboard user
    // lands inside the menu they just opened rather than behind it.
    requestAnimationFrame(() => focusRow(0))

    const onKeyDown = (e: KeyboardEvent): void => {
      if (panel?.contains(document.activeElement) !== true) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        focusRow(currentRow() + 1)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        focusRow(currentRow() - 1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        focusRow(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        focusRow(focusable().length - 1)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    onCleanup(() => document.removeEventListener('keydown', onKeyDown))
  })

  // A card can be deleted while its own menu is open; without this the
  // portal outlives the trigger and hangs over whatever comes next.
  onCleanup(() => setOpen(false))

  const pick = (item: OverflowMenuItem, press: MouseEvent): void => {
    if (item.disabled === true) return
    close()
    item.onSelect(press)
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        class={`${styles.trigger} ${props.triggerClass ?? ''}`}
        data-testid={props.testId}
        data-tour={props.triggerTour}
        aria-label={props.label}
        title={props.triggerTitle}
        aria-haspopup="menu"
        aria-expanded={open()}
        disabled={props.disabled}
        onClick={(e) => {
          e.stopPropagation()
          if (open()) close(false)
          else openMenu()
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            openMenu()
          }
        }}
      >
        <Show
          when={triggerContent()}
          fallback={
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              aria-hidden="true"
              fill="currentColor"
            >
              <circle cx="5" cy="12" r="1.9" />
              <circle cx="12" cy="12" r="1.9" />
              <circle cx="19" cy="12" r="1.9" />
            </svg>
          }
        >
          {triggerContent()}
        </Show>
      </button>

      <Show when={open()}>
        {/* Stay inside an owning dialog's interaction boundary, but outside
            its scrolling body. Room menus still portal to the document. */}
        <Portal
          mount={trigger?.closest<HTMLElement>('[role="dialog"]') ?? undefined}
        >
          {/* The sheet gets a backdrop; a popover does not, because a
              backdrop over a card list swallows the scroll it needs. */}
          <Show when={sheet()}>
            <div
              class={styles.backdrop}
              aria-hidden="true"
              onClick={() => close(false)}
            />
          </Show>
          <div
            ref={panel}
            class={`${styles.panel} ${props.panelClass ?? ''}`}
            classList={{ [styles.panelSheet!]: sheet() }}
            role="menu"
            aria-label={props.label}
            style={
              sheet()
                ? undefined
                : { left: `${pos().x}px`, top: `${pos().y}px` }
            }
          >
            <Index each={rows()}>
              {(item, index) => (
                <>
                  <Show
                    when={
                      index > 0 &&
                      (item().separatorBefore === true ||
                        index === firstDestructive())
                    }
                  >
                    <div class={styles.divider} role="separator" />
                  </Show>
                  <button
                    type="button"
                    role={
                      item().checked === undefined
                        ? 'menuitem'
                        : item().checkType === 'checkbox'
                          ? 'menuitemcheckbox'
                          : 'menuitemradio'
                    }
                    aria-checked={item().checked}
                    data-testid={`overflow-${item().key}`}
                    data-tour={item().tour}
                    class={styles.row}
                    classList={{
                      [styles.rowDestructive!]: item().destructive,
                    }}
                    disabled={item().disabled}
                    onClick={(press) => pick(item(), press)}
                  >
                    <Show when={item().icon}>
                      {(icon) => <span class={styles.rowIcon}>{icon()()}</span>}
                    </Show>
                    <span class={styles.rowText}>
                      {item().label}
                      <Show when={item().note}>
                        {(note) => <span class={styles.rowNote}>{note()}</span>}
                      </Show>
                    </span>
                  </button>
                </>
              )}
            </Index>
          </div>
        </Portal>
      </Show>
    </>
  )
}
