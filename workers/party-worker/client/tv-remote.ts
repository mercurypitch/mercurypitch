// ============================================================
// Party TV remote — keys, pointer and clicks as the stage's actions
// ============================================================
//
// OK, the arrows and a few media keys drive the page. LG's Magic Remote and
// Samsung's browser show a pointer instead, so every action is also a button
// (data-action) that a click works.

import { byId } from './common'
import { KEY } from './tv-device'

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

export interface RemoteHandlers {
  /** False when the action means nothing now, so the key stays the browser's. */
  onAction(action: RemoteAction): boolean
  /** Someone touched the remote. */
  onTouch(): void
  /** Something for the TV log. */
  onNote(line: string): void
}

/** A TV pointer hides once it rests this long, and OK is a plain key again. */
const POINTER_REST_MS = 4000
/** A click this soon after OK is the same press: some TV pointers send both. */
const CLICK_AFTER_OK_MS = 600

function keyAction(key: number): RemoteAction | null {
  switch (key) {
    case KEY.ok:
      return 'ok'
    case KEY.right:
    case KEY.fastForward:
    case KEY.nextTrack:
      return 'skip'
    case KEY.up:
    case KEY.down:
      return 'updown'
    case KEY.escape:
      return 'back'
    case KEY.play:
      return 'play'
    case KEY.pause:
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

  function onKey(event: KeyboardEvent): void {
    const key = event.keyCode || event.which
    handlers.onNote(`key ${key} ${event.key || ''}`)
    // The arrows hide a TV pointer, so OK stops meaning a click.
    if (key >= KEY.left && key <= KEY.down) forgetPointer()
    handlers.onTouch()
    let action = keyAction(key)
    if (action === null) return
    if (action === 'ok') {
      // OK while a pointer rests on a button acts as that button. A TV can
      // send the key and the click for one press, so the click is dropped.
      ignoreClicksUntil = Date.now() + CLICK_AFTER_OK_MS
      if (pointed !== null) action = pointed
    }
    if (handlers.onAction(action)) event.preventDefault()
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

  document.addEventListener('keydown', onKey)
  document.addEventListener('mousemove', onPointerMove)
  document.addEventListener('mouseover', onPointerMove)
  document.addEventListener('click', onClick)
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
