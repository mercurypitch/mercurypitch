// ============================================================
// ConsoleSide — the Content Studio's navigation: a rail of round tokens, or a phone's sheet
// ============================================================
//
// One rail in every layout; `data-drawn` on it says how it is drawn.
// Whatever lies over the page (the side when hidden, the sheet, the account's
// card) leaves with Escape and with a tap beside it, and hands the focus back
// to the button that opened it.

import type { Component } from 'solid-js'
import { createEffect, createSignal, For, on, onCleanup, onMount, Show, } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { ChevronDown } from '@/components/icons'
import type { AdminSection } from '@/stores/ui-store'
import { ChevronsLeft, PanelLeftClose, Pin } from './console-icons'
import { CONSOLE_SECTIONS, consoleSection } from './console-sections'
import type { ConsoleSideState } from './console-side'
import { foldedChoice, isFoldKey, isTyping, shownChoice } from './console-side'
import styles from './ConsoleSide.module.css'

/** A pointer that only passes the edge on its way out does not open the side. */
const EDGE_DWELL_MS = 120
/** How long the pointer may stray before a side the edge opened goes again. */
const EDGE_LEAVE_MS = 350
/** How far beside the side the pointer still counts as on it. */
const EDGE_SLACK_PX = 32

export interface ConsoleSideProps {
  section: AdminSection
  side: ConsoleSideState
  /** Who is signed in; null while the studio is locked. */
  account: { name: string; leaveLabel: string } | null
  onNavigate: (section: AdminSection) => void
  onLeaveAccount: () => void
  onClose: () => void
  /** The button in the page's head that opens a hidden side. */
  menuButton: () => HTMLElement | undefined
  onReady: (handle: ConsoleSideHandle) => void
}

export interface ConsoleSideHandle {
  /** Opens the side over the page, with the focus on the page's own token. */
  open: () => void
  /** Closes what lies on top; false when nothing did. */
  dismiss: () => boolean
}

export const ConsoleSide: Component<ConsoleSideProps> = (props) => {
  let rail: HTMLDivElement | undefined
  let strip: HTMLButtonElement | undefined
  let card: HTMLDivElement | undefined
  let cardTrigger: HTMLElement | undefined
  let hideButton: HTMLButtonElement | undefined
  let foldButton: HTMLButtonElement | undefined
  /** The button of ours that has the focus, if one has. */
  let held: HTMLElement | undefined
  let edgeTimer: number | undefined

  const [pointedAt, setPointedAt] = createSignal<{
    name: string
    top: number
  } | null>(null)
  const [cardOpen, setCardOpen] = createSignal(false)

  const current = () => consoleSection(props.section)
  /** How the rail is drawn: a hidden one as it will look once it is out. */
  const drawn = () => {
    const view = props.side.view()
    if (view !== 'hidden') return view
    return props.side.layout() === 'tablet' ? 'captions' : 'names'
  }
  const isSheet = (): boolean => drawn() === 'sheet'
  const names = (): boolean => drawn() === 'names'
  /** The pointer opened it at the edge, so it leaves with the pointer. */
  const byEdge = (): boolean => props.side.over() === 'edge'

  /** What stands for the side in each view, and has the focus if need be. */
  const standIn = (): HTMLElement | undefined => {
    const view = props.side.view()
    if (view === 'sheet') return strip
    if (view === 'hidden') return props.menuButton()
    return view === 'captions' ? hideButton : foldButton
  }

  const focusOpener = (): void => standIn()?.focus({ preventScroll: true })

  // Folding, hiding, turning and resizing can each take away the very button
  // that has the focus. Lost to the page's body, Escape and [ go unheard.
  const keepFocus = (): void => {
    if (held === undefined) return
    const outOfSight =
      rail?.contains(held) === true &&
      props.side.over() === null &&
      ['hidden', 'sheet'].includes(props.side.view())
    // A card that folding closes is still there when this runs.
    const onClosedCard = !cardOpen() && card?.contains(held) === true
    if (outOfSight || onClosedCard || !held.isConnected) focusOpener()
  }

  /** On a low screen the sections scroll; the one that is open stays in view. */
  const revealCurrent = (): void => {
    const token = rail?.querySelector<HTMLElement>('[aria-current="page"]')
    const list = token?.parentElement
    if (!token || !list) return
    const top = token.offsetTop - list.offsetTop
    const foot = top + token.offsetHeight - list.clientHeight
    if (list.scrollTop > top) list.scrollTop = top
    else if (list.scrollTop < foot) list.scrollTop = foot
  }

  const disarm = (): void => {
    window.clearTimeout(edgeTimer)
    edgeTimer = undefined
  }

  const close = (): void => {
    disarm()
    // A pointer that wandered off must not take the focus from the page.
    const givesFocusBack =
      !byEdge() || rail?.contains(document.activeElement) === true
    setCardOpen(false)
    props.side.setOver(null)
    if (givesFocusBack) focusOpener()
  }

  const open = (): void => {
    disarm()
    props.side.setOver('press')
    rail
      ?.querySelector<HTMLElement>('[aria-current="page"]')
      ?.focus({ preventScroll: true })
  }

  const closeCard = (): void => {
    setCardOpen(false)
    cardTrigger?.focus({ preventScroll: true })
  }

  const dismiss = (): boolean => {
    if (cardOpen()) closeCard()
    else if (props.side.over() !== null) close()
    else return false
    return true
  }

  const hide = (): void => {
    props.side.choose('hidden')
    // Safari gives a button that is clicked no focus that could be kept.
    focusOpener()
  }

  const fold = (): void => {
    const next = foldedChoice(props.side.view(), props.side.layout())
    if (next !== null) props.side.choose(next)
  }

  const keepOpen = (): void => {
    disarm()
    props.side.choose(shownChoice(props.side.layout()))
    hideButton?.focus({ preventScroll: true })
  }

  const pick = (section: AdminSection): void => {
    // Close first: a question about unsaved work gives the focus back to what
    // had it, and a token on a side that has gone cannot take it.
    if (props.side.over() !== null) {
      close()
      focusOpener()
    }
    props.onNavigate(section)
  }

  const pointAt = (name: string, token: HTMLElement): void => {
    if (props.side.view() !== 'icons') return
    setPointedAt({ name, top: token.getBoundingClientRect().top })
  }

  const toggleCard = (trigger: HTMLElement): void => {
    cardTrigger = trigger
    setPointedAt(null)
    setCardOpen((shown) => !shown)
    if (cardOpen()) card?.querySelector('button')?.focus()
  }

  createEffect(
    on(
      () => props.side.view(),
      () => {
        setPointedAt(null)
        setCardOpen(false)
      },
      { defer: true },
    ),
  )
  createEffect(
    on(
      [() => props.side.view(), () => props.side.over(), cardOpen],
      keepFocus,
      {
        defer: true,
      },
    ),
  )
  createEffect(
    on(
      [() => props.section, () => props.side.view(), () => props.side.over()],
      revealCurrent,
    ),
  )

  onMount(() => {
    props.onReady({ open, dismiss })

    const onFocusIn = ({ target }: FocusEvent): void => {
      const ours =
        target instanceof HTMLElement &&
        (rail?.contains(target) === true ||
          target === strip ||
          target === props.menuButton())
      held = ours ? target : undefined
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || !isFoldKey(event)) return
      if (isTyping(event.target)) return
      // A question on top of the studio has the keyboard to itself.
      const modal =
        event.target instanceof Element
          ? event.target.closest('[aria-modal="true"]')
          : null
      if (modal !== null && !modal.contains(rail ?? null)) return
      event.preventDefault()
      fold()
    }
    const onPointerDown = (event: PointerEvent): void => {
      if (!cardOpen() || !(event.target instanceof Node)) return
      if (card?.contains(event.target) === true) return
      if (cardTrigger?.contains(event.target) === true) return
      setCardOpen(false)
    }
    const onPointerMove = (event: PointerEvent): void => {
      if (!byEdge() || rail === undefined) return
      const beside = rail.offsetWidth + EDGE_SLACK_PX
      if (event.clientX <= beside) disarm()
      else edgeTimer ??= window.setTimeout(close, EDGE_LEAVE_MS)
    }
    const onPointerGone = (): void => {
      if (byEdge()) edgeTimer ??= window.setTimeout(close, EDGE_LEAVE_MS)
    }
    const page = document.documentElement
    document.addEventListener('focusin', onFocusIn)
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('pointermove', onPointerMove)
    page.addEventListener('pointerleave', onPointerGone)
    onCleanup(() => {
      disarm()
      document.removeEventListener('focusin', onFocusIn)
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('pointermove', onPointerMove)
      page.removeEventListener('pointerleave', onPointerGone)
    })
  })

  const openAtEdge = (): void => {
    edgeTimer = undefined
    props.side.setOver('edge')
  }

  const atEdge = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') return
    disarm()
    edgeTimer = window.setTimeout(openAtEdge, EDGE_DWELL_MS)
  }

  return (
    <>
      <Show when={isSheet()}>
        <button
          ref={strip}
          type="button"
          class={styles.strip}
          aria-expanded={props.side.over() !== null}
          aria-controls="admin-console-side"
          onClick={() => {
            if (!dismiss()) open()
          }}
        >
          <span class={styles.disc} aria-hidden="true">
            <Dynamic component={current().icon} />
          </span>
          <span class={styles.stripName}>{current().shortLabel}</span>
          <ChevronDown />
        </button>
      </Show>

      <Show when={props.side.view() === 'hidden' && props.side.over() === null}>
        <div
          class={styles.edge}
          data-testid="admin-console-edge"
          onPointerEnter={atEdge}
          onPointerLeave={disarm}
        />
      </Show>

      <Show when={props.side.over() !== null}>
        <button
          type="button"
          class={styles.beside}
          tabindex={-1}
          aria-label="Close the sections"
          onClick={close}
        />
      </Show>

      <div
        ref={rail}
        id="admin-console-side"
        class={styles.rail}
        data-drawn={drawn()}
        data-afloat={props.side.view() === 'hidden' || isSheet()}
        data-over={props.side.over() !== null}
      >
        <Show when={!isSheet()}>
          <div class={styles.head}>
            <Show
              when={props.account !== null && !names()}
              fallback={
                <span class={styles.mark} aria-hidden="true">
                  MP
                </span>
              }
            >
              <button
                type="button"
                class={styles.mark}
                aria-label={`Account: ${props.account?.name}`}
                title="Account"
                aria-expanded={cardOpen()}
                onClick={(event) => toggleCard(event.currentTarget)}
              >
                MP
              </button>
            </Show>
            <Show when={names()}>
              <span class={styles.product} aria-hidden="true">
                Content Studio
              </span>
            </Show>
          </div>
        </Show>

        <nav
          class={styles.tokens}
          aria-label="Content Studio sections"
          onScroll={() => setPointedAt(null)}
        >
          <For each={CONSOLE_SECTIONS}>
            {(section) => (
              <button
                type="button"
                class={styles.token}
                aria-current={props.section === section.id ? 'page' : undefined}
                onClick={() => pick(section.id)}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') {
                    pointAt(section.shortLabel, event.currentTarget)
                  }
                }}
                onPointerLeave={() => setPointedAt(null)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) {
                    pointAt(section.shortLabel, event.currentTarget)
                  }
                }}
                onBlur={() => setPointedAt(null)}
              >
                <span class={styles.disc} aria-hidden="true">
                  <Dynamic component={section.icon} />
                </span>
                <span class={styles.name}>{section.shortLabel}</span>
              </button>
            )}
          </For>
        </nav>

        <div class={styles.foot}>
          <Show when={props.account}>
            {(account) => (
              <Show
                when={isSheet()}
                fallback={
                  <Show when={names()}>
                    <button
                      type="button"
                      class={styles.account}
                      aria-label={`Account: ${account().name}`}
                      aria-expanded={cardOpen()}
                      onClick={(event) => toggleCard(event.currentTarget)}
                    >
                      <span>{account().name}</span>
                    </button>
                  </Show>
                }
              >
                <span class={styles.accountName}>{account().name}</span>
                <button
                  type="button"
                  class={styles.word}
                  onClick={() => {
                    close()
                    props.onLeaveAccount()
                  }}
                >
                  {account().leaveLabel}
                </button>
              </Show>
            )}
          </Show>
          <Show
            when={!isSheet()}
            fallback={
              <button
                type="button"
                class={styles.word}
                onClick={() => {
                  close()
                  props.onClose()
                }}
              >
                Close
              </button>
            }
          >
            <Show
              when={props.side.view() === 'hidden'}
              fallback={
                <>
                  <Show when={props.side.view() !== 'icons'}>
                    <button
                      type="button"
                      class={styles.tool}
                      ref={hideButton}
                      aria-label="Hide"
                      title="Hide"
                      onClick={hide}
                    >
                      <PanelLeftClose />
                    </button>
                  </Show>
                  <Show when={props.side.view() !== 'captions'}>
                    <button
                      type="button"
                      class={styles.tool}
                      ref={foldButton}
                      classList={{
                        [styles.unfold]: props.side.view() === 'icons',
                      }}
                      aria-label={
                        props.side.view() === 'icons'
                          ? 'Show names'
                          : 'Fold to icons'
                      }
                      title={
                        props.side.view() === 'icons'
                          ? 'Show names ([)'
                          : 'Fold to icons ([)'
                      }
                      aria-keyshortcuts="["
                      onClick={fold}
                    >
                      <ChevronsLeft />
                    </button>
                  </Show>
                </>
              }
            >
              <button
                type="button"
                class={styles.tool}
                aria-label="Keep it open"
                title="Keep it open"
                onClick={keepOpen}
              >
                <Pin />
              </button>
            </Show>
          </Show>
        </div>

        <Show when={cardOpen() && props.account}>
          {(account) => (
            <div
              ref={card}
              class={styles.card}
              role="group"
              aria-label="Account"
              data-at={names() ? 'foot' : 'head'}
            >
              <p>{account().name}</p>
              <button
                type="button"
                class={styles.word}
                onClick={() => {
                  closeCard()
                  // Under a side that is still open the key's field is inert.
                  if (props.side.over() !== null) close()
                  props.onLeaveAccount()
                }}
              >
                {account().leaveLabel}
              </button>
            </div>
          )}
        </Show>

        <Show when={props.side.view() === 'icons' && pointedAt()}>
          {(point) => (
            <span
              class={styles.pill}
              style={{ top: `${point().top}px` }}
              aria-hidden="true"
            >
              {point().name}
            </span>
          )}
        </Show>
      </div>
    </>
  )
}
