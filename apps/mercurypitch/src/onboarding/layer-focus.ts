// ============================================================
// The layer keeps the focus: the app behind it inert, each step's main button
// ============================================================
//
// While the onboarding is up, a keyboard or a screen reader stays inside
// it: the app behind the layer is inert (inert-behind.ts) until the layer
// starts to go, and the focus is on the step's main button. As the layer
// opens and as each beat comes in, the focus moves there: the mic before a
// take, the beat's primary button once it has one (See my voice, Keep my
// voiceprint, Continue), the mic's way back when it would not open. But a
// focus on Skip, which is over every beat, stays there: a beat can come in by
// itself, and a key already on its way to Skip would press its mic. And when
// the button holding the focus goes (the mic once the note is named) or
// goes out of reach, the focus moves to the main button the beat has now,
// or to the dialog itself when it has none, never to the page behind.
//
// Not under a sheet or the question Not now asks (`away`): each takes the
// focus itself, and hands it back as it closes.

import type { Accessor } from 'solid-js'
import { createEffect, on, onCleanup, onMount, untrack } from 'solid-js'
import { inertBehind } from './inert-behind'
import styles from './NativeOnboarding.module.css'

/** A beat's main button, most wanted first. */
const MAIN_BUTTONS = [
  `button.${styles.primary}`,
  '[data-testid="onboarding-mic"]',
  '[data-testid="mic-open-settings"]',
  '[data-testid="onboarding-retry"]',
]

export interface LayerFocusOptions {
  /** The layer's root, once drawn. */
  readonly root: () => HTMLElement | undefined
  /** The beat on screen: not the ghost of the one it replaced. */
  readonly beat: () => HTMLElement | undefined
  /** Which beat is up: a new one has its main button take the focus. */
  readonly step: Accessor<unknown>
  /** A sheet or a question has the focus to give: hands off. */
  readonly away: () => boolean
  /** The layer is going: the app behind it is given back. */
  readonly leaving: Accessor<boolean>
}

/** Inert, or inside something inert, up to `root`. */
function outOfReach(element: Element, root: HTMLElement): boolean {
  for (let at: Element | null = element; at !== null; at = at.parentElement) {
    if (at instanceof HTMLElement && at.inert) return true
    if (at === root) return false
  }
  return false
}

export function holdLayerFocus(options: LayerFocusOptions): void {
  const reachable = (element: HTMLElement, root: HTMLElement): boolean =>
    !outOfReach(element, root) && !(element as HTMLButtonElement).disabled

  const mainButton = (root: HTMLElement): HTMLElement | undefined => {
    const beat = options.beat()
    if (beat === undefined) return undefined
    for (const selector of MAIN_BUTTONS) {
      for (const found of beat.querySelectorAll<HTMLElement>(selector)) {
        if (reachable(found, root)) return found
      }
    }
    return undefined
  }

  const focusMain = (): void => {
    const root = options.root()
    if (root === undefined || options.away() || untrack(options.leaving)) return
    ;(mainButton(root) ?? root).focus({ preventScroll: true })
  }

  /** The focus is on the layer's own row, which no beat takes with it. */
  const onRow = (root: HTMLElement): boolean => {
    const active = document.activeElement
    if (!(active instanceof HTMLElement) || active === root) return false
    if (!root.contains(active) || !reachable(active, root)) return false
    return options.beat()?.contains(active) !== true
  }

  /** The focus went with its button, or out of reach inside the layer. */
  const lost = (root: HTMLElement): boolean => {
    const active = document.activeElement
    if (active === null || active === document.body) return true
    if (!root.contains(active)) return false
    return active !== root && !reachable(active as HTMLElement, root)
  }

  let giveBack = (): void => undefined
  onMount(() => {
    const root = options.root()
    if (root === undefined) return
    giveBack = inertBehind(root)
    focusMain()
    const watch = new MutationObserver(() => {
      if (lost(root)) focusMain()
    })
    watch.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['inert', 'disabled'],
    })
    onCleanup(() => watch.disconnect())
  })

  createEffect(
    on(
      options.leaving,
      (gone) => {
        if (gone) giveBack()
      },
      { defer: true },
    ),
  )
  createEffect(
    on(
      options.step,
      () => {
        queueMicrotask(() => {
          const root = options.root()
          if (root === undefined || !onRow(root)) focusMain()
        })
      },
      { defer: true },
    ),
  )
  onCleanup(() => giveBack())
}
