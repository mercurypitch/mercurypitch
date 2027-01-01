// ============================================================
// PushedScreen — a screen pushed over the tab, with its own Back
// ============================================================
//
// A navigation level rather than a modal: the rail stays reachable beneath
// it, and Back pops it. It brings its OWN scroll container, because the app's
// scroller is `.main-content` and this screen is not inside it — Settings
// scrolls sections into view (`SettingsPanel`) and would otherwise be
// scrolling something that is not on screen.
//
// A premium room is drawn full-bleed (`bleed`, decision D1 in
// premium-rooms.ts): the body takes the whole screen, under the status bar
// and the home indicator, and the bar floats over the room's art, see-through
// but for the back button's own glass and a soft scrim behind the title. The
// room keeps its content clear of the bar with `--pushed-top` and of the
// screen's bottom edge with `--pushed-bottom` (shell.css), and paints its
// art across the whole body. The art is a dark stage in either app theme
// (dark-stage.css), so the bar over it takes the same contract: in the light
// theme a dark title would otherwise sit on the dark art.
//
// The bar's right side is the screen's own: a slot (registerPushedBarEnd,
// native-shell-store.ts) the screen under it fills. A premium room puts its
// level pill and its "?" there (RoomBarEnd in the room kit); every other
// screen leaves it empty.
//
// Under the name is the slot a message goes into (NoticeSlot.tsx): a page's
// body moves down by it, and a room is told what it takes by `--pushed-top`.
//
// A screen that asks (`focusTitle`) is handed the focus at its title as it
// is pushed, so a screen reader starts at the top of what just opened
// rather than on the page. The screen under it may move the focus on
// afterwards: its own mount runs after this one's.
//
// A screen that asks (`swipeBack`) is also left by a swipe in from the left
// edge, as an iPhone's pushed screens are (edge-swipe.ts): the whole screen
// follows the finger, and a release far enough along is the same Back.

import type { Component, JSX } from 'solid-js'
import { onCleanup, onMount } from 'solid-js'
import { NoticeSlot } from '@/components/notice-pill/NoticeSlot'
import { registerPushedBarEnd } from '@/stores/native-shell-store'
import { installEdgeSwipe } from './edge-swipe'
import { BackIcon } from './icons'
import { SHELL } from './shell.messages'

export interface PushedScreenProps {
  title: string
  onBack: () => void
  /** A premium room's full-bleed variant: the bar over the art, no rail. */
  bleed?: boolean
  /** Hand the focus to the title as the screen is pushed. */
  focusTitle?: boolean
  /** Leave by a swipe in from the left edge, as well as by Back. */
  swipeBack?: boolean
  /** How far down the body starts: where it was left (ShellScreens.tsx). */
  place?: number
  /** Told how far down the body stands as the screen goes. */
  onGone?: (place: number) => void
  children: JSX.Element
}

export const PushedScreen: Component<PushedScreenProps> = (props) => {
  let root: HTMLDivElement | undefined
  let title: HTMLSpanElement | undefined
  let body: HTMLDivElement | undefined
  onMount(() => {
    if (body !== undefined && props.place !== undefined) {
      body.scrollTop = props.place
    }
    if (props.focusTitle === true) title?.focus({ preventScroll: true })
    if (props.swipeBack === true && root !== undefined) {
      onCleanup(installEdgeSwipe(root, { onBack: () => props.onBack() }))
    }
  })
  onCleanup(() => props.onGone?.(body?.scrollTop ?? 0))
  return (
    <div
      ref={root}
      class="mp-pushed"
      classList={{
        'mp-pushed--bleed': props.bleed === true,
        'mp-pushed--swipe': props.swipeBack === true,
      }}
      role="group"
      aria-label={props.title}
      data-testid="shell-pushed"
      data-bleed={props.bleed === true ? 'on' : undefined}
    >
      <div
        class="mp-pushed__head"
        classList={{ 'mp-dark-stage': props.bleed === true }}
      >
        <div class="mp-pushed__bar">
          <button
            type="button"
            class="mp-iconbtn"
            aria-label={SHELL.back}
            data-testid="shell-pushed-back"
            onClick={() => props.onBack()}
          >
            <BackIcon />
          </button>
          <span
            ref={title}
            class="mp-pushed__title"
            tabindex={props.focusTitle === true ? '-1' : undefined}
          >
            {props.title}
          </span>
          <div
            class="mp-pushed__end"
            ref={(el) => onCleanup(registerPushedBarEnd(el))}
            data-testid="shell-pushed-end"
          />
        </div>
        <NoticeSlot
          level="pushed"
          class={
            props.bleed === true
              ? 'mp-notice-slot--art'
              : 'mp-notice-slot--flow'
          }
        />
      </div>
      <div ref={body} class="mp-pushed__body">
        {props.children}
      </div>
    </div>
  )
}
