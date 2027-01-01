// ============================================================
// Party TV remote — keys, pointer and clicks as the stage's actions
// ============================================================
//
// OK, the arrows and a few media keys drive the page. LG's Magic Remote and
// Samsung's browser show a pointer instead, so every action is also a button
// (data-action) that a click works.

import { byId } from './common'
import { bindTvMediaSession, KEY } from './tv-device'

export type RemoteAction =
  | 'ok'
  | 'skip'
  | 'updown'
  | 'wide'
  | 'again'
  | 'host'
  | 'back'
  | 'play'
  | 'pause'
  | 'toggle'
  /** The scoreboard between two songs. Its key is the left arrow. */
  | 'scoreboard'
  /** The original singer on or off, and its slider with a remote's arrows. */
  | 'original'
  | 'slide'
  | 'softer'
  | 'louder'
  | 'leave'
  | 'cancel'
  | 'off'
  /** A place on the slider. */
  | `level-${number}`

export interface RemoteHandlers {
  /** False when the action means nothing now, so the key stays the browser's. */
  onAction(action: RemoteAction): boolean
  /** The arrows and OK are the slider's now. */
  isSliding(): boolean
  /** A corner overlay (such as the theme picker) is open above the stage. */
  isOverlayOpen?(): boolean
  /** Someone touched the remote. */
  onTouch(): void
  /** Something for the TV log. */
  onNote(line: string): void
}

/** A TV pointer hides once it rests this long, and OK is a plain key again. */
const POINTER_REST_MS = 4000
/** A click this soon after OK is the same press: some TV pointers send both. */
const CLICK_AFTER_OK_MS = 600
/** A held key comes again and again, and not every TV marks that as a repeat.
 * The same key this soon, with no key let go in between, is still held. */
const HELD_MS = 700
/** How fast a held Left or Right arrow steps along the open slider. */
const SLIDE_REPEAT_MS = 140

const isSlideArrow = (key: number): boolean =>
  key === KEY.left || key === KEY.right

/** On the slider, the arrows go along it, OK/Up/Down keep it, and Back undoes. */
function sliderAction(key: number): RemoteAction | null {
  switch (key) {
    case KEY.ok:
    case KEY.colorGreen:
    case KEY.digit1:
      return 'leave'
    case KEY.left:
      return 'softer'
    case KEY.right:
      return 'louder'
    case KEY.up:
    case KEY.down:
      return 'leave'
    case KEY.escape:
    case KEY.backTizen:
    case KEY.colorRed:
    case KEY.digit0:
      return 'cancel'
    default:
      return null
  }
}

function keyAction(key: number): RemoteAction | null {
  switch (key) {
    case KEY.left:
    case KEY.rewind:
      return 'slide'
    case KEY.ok:
    case KEY.colorGreen:
    case KEY.digit1:
      return 'ok'
    case KEY.right:
    case KEY.fastForward:
    case KEY.nextTrack:
    case KEY.nextTrackTizen:
    case KEY.colorYellow:
    case KEY.digit2:
      return 'skip'
    case KEY.up:
    case KEY.down:
    case KEY.colorBlue:
    case KEY.digit3:
    case KEY.info:
      return 'updown'
    case KEY.escape:
    case KEY.backTizen:
    case KEY.colorRed:
    case KEY.digit0:
      return 'back'
    case KEY.play:
      return 'play'
    case KEY.pause:
    case KEY.stop:
      return 'pause'
    case KEY.playPause:
    case KEY.playPauseTizen:
      return 'toggle'
    default:
      return null
  }
}

function actionAt(target: EventTarget | null): RemoteAction | null {
  if (!(target instanceof Element)) return null
  const button = target.closest('[data-action]')
  return button === null
    ? null
    : (button.getAttribute('data-action') as RemoteAction | null)
}

export function bindRemote(handlers: RemoteHandlers): void {
  /** The button under a pointer that moved in the last POINTER_REST_MS. */
  let pointed: RemoteAction | null = null
  let pointerShown = false
  let pointerTimer = 0
  let ignoreClicksUntil = 0
  /** The key that is down, and whether it did something here. */
  let down = { key: 0, at: 0, actedAt: 0, taken: false }

  function showPointer(shown: boolean): void {
    if (pointerShown === shown) return
    pointerShown = shown
    byId('controls').className = shown ? 'controls has-pointer' : 'controls'
    byId('app').className = shown ? '' : 'no-pointer'
  }

  function forgetPointer(): void {
    pointed = null
    window.clearTimeout(pointerTimer)
    showPointer(false)
  }

  /** One press is one action, except Left/Right held while the slider is open:
   * a skip needs two presses, and a held key must not race through the queue. */
  function onKey(event: KeyboardEvent): void {
    if (handlers.isOverlayOpen !== undefined && handlers.isOverlayOpen()) return
    const key = event.keyCode || event.which
    const label = `${event.key || ''}${event.code && event.code !== event.key ? ` (${event.code})` : ''}`
    const at = Date.now()
    const isHeld = event.repeat || (key === down.key && at - down.at < HELD_MS)
    if (isHeld) {
      down.at = at
      if (
        isSlideArrow(key) &&
        handlers.isSliding() &&
        at - down.actedAt >= SLIDE_REPEAT_MS
      ) {
        down.actedAt = at
        down.taken = press(key, label, true)
      }
      if (down.taken) event.preventDefault()
      return
    }
    down = { key, at, actedAt: at, taken: press(key, label, false) }
    if (down.taken) event.preventDefault()
  }

  function onKeyUp(event: KeyboardEvent): void {
    const key = event.keyCode || event.which
    if (key === 0 || key === down.key) down.key = 0
  }

  /** Whether the key did something, so that it isn't the browser's any more. */
  function press(key: number, name: string, isRepeat: boolean): boolean {
    if (!isRepeat) handlers.onNote(`key ${key} ${name}`)
    // The arrows hide a TV pointer, so OK stops meaning a click.
    if (key >= KEY.left && key <= KEY.down) forgetPointer()
    handlers.onTouch()
    const onSlider = handlers.isSliding() ? sliderAction(key) : null
    // A pointer that rests on a button has moved since the last arrow.
    if (onSlider !== null && !(key === KEY.ok && pointed !== null)) {
      if (key === KEY.ok) ignoreClicksUntil = Date.now() + CLICK_AFTER_OK_MS
      return handlers.onAction(onSlider)
    }
    let action = keyAction(key)
    if (action === null) return false
    if (action === 'ok') {
      // OK while a pointer rests on a button acts as that button. A TV can
      // send the key and the click for one press, so the click is dropped.
      ignoreClicksUntil = Date.now() + CLICK_AFTER_OK_MS
      if (pointed !== null) action = pointed
    }
    return handlers.onAction(action)
  }

  function onPointerMove(event: MouseEvent): void {
    pointed = actionAt(event.target)
    if (!pointerShown) handlers.onNote('pointer moved')
    showPointer(true)
    handlers.onTouch()
    window.clearTimeout(pointerTimer)
    pointerTimer = window.setTimeout(forgetPointer, POINTER_REST_MS)
  }

  function onClick(event: MouseEvent): void {
    const target = event.target
    const action = actionAt(target)
    const what = action ?? (target instanceof Element ? target.tagName : '?')
    handlers.onNote(
      `click ${Math.round(event.clientX)},${Math.round(event.clientY)} ${what}`,
    )
    if (action === null) return
    // Focus stays on the page, not the button, so the keys keep their meaning.
    const focused = document.activeElement
    if (focused instanceof HTMLElement) focused.blur()
    if (Date.now() < ignoreClicksUntil) return
    handlers.onTouch()
    handlers.onAction(action)
  }

  let lastWheelAt = 0
  function onWheel(event: WheelEvent): void {
    const now = Date.now()
    if (now - lastWheelAt < 500) return
    lastWheelAt = now
    handlers.onNote(
      `wheel ${Math.round(event.deltaX)},${Math.round(event.deltaY)}`,
    )
  }

  document.addEventListener('keydown', onKey, true)
  document.addEventListener('keyup', onKeyUp, true)
  document.addEventListener('mousemove', onPointerMove)
  document.addEventListener('mouseover', onPointerMove)
  document.addEventListener('click', onClick)
  document.addEventListener('wheel', onWheel, { passive: true })
  const media =
    (label: string, action: RemoteAction): (() => void) =>
    () => {
      handlers.onNote(`mediaSession ${label}`)
      handlers.onTouch()
      handlers.onAction(action)
    }
  bindTvMediaSession({
    onPlay: media('play', 'play'),
    onPause: media('pause', 'pause'),
    onNext: media('nexttrack', 'skip'),
  })
}

/** A click on the YouTube player moves key focus into its frame, where the
 * remote would drive YouTube's shortcuts instead of the party. */
export function keepKeysOnPage(): void {
  window.addEventListener('blur', () => {
    window.setTimeout(() => {
      const active = document.activeElement
      if (active instanceof HTMLIFrameElement) {
        active.blur()
        window.focus()
      }
    }, 0)
  })
}
