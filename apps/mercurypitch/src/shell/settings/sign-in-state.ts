// ============================================================
// The sign-in sheet's open state, and what Back does to it
// ============================================================
//
// Module-level so the things that reach the sheet agree on it: the Account
// screen's button, every in-app "Sign in" (ui-store's openAuthModal, which
// the shell answers with openSignIn), Keep's "Use email", and Back, which
// has to close the sheet before it pops the screen underneath
// (shell-navigation.ts).
//
// The sheet owns its panes. Back asks it first, through the handler it
// registers, so a press on the code pane steps back to the address rather
// than throwing the half-finished sign-in away.

//
// WHO ASKED (an errand). A caller that has to go on once the way in is over
// (the Cloud offer, Restore purchase) opens it with an errand, and hears once
// how it ended. Keep hands over to the sheet and keeps the errand: the two
// are one way in. The errand hears `signed-in` from afterSignIn, `left` when
// the sheet or Keep is closed with nobody signed in, and `elsewhere` when
// the singer went on to something else from it (Keep's range), or asked for
// another way in. So no errand outlives the way in it asked for: a Subscribe
// left behind would go to the store at some later sign-in, with no tap.

import { createSignal } from 'solid-js'

/** How a way in ended. */
export type SignInEnd = 'signed-in' | 'left' | 'elsewhere'

/** Who asked for the way in, told once how it ended. */
export type SignInErrand = (end: SignInEnd) => void

let errand: SignInErrand | null = null

/** Whoever asks for the way in that opens now; one before it is over. */
export function setSignInErrand(next: SignInErrand): void {
  const before = errand
  errand = next
  if (before !== null && before !== next) before('elsewhere')
}

/** The way in is over: tell whoever asked for it, once. */
export function endSignInErrand(end: SignInEnd): void {
  const asked = errand
  errand = null
  asked?.(end)
}

const [signInOpen, setSignInOpen] = createSignal(false)

/** Whether the sign-in sheet is up. */
export { signInOpen }

let paneBack: (() => boolean) | null = null

/** The pane the next open starts on, when its caller asked for one. */
let startOn: 'email' | null = null

/** Open the sheet for nobody: a way in of its own. */
export function openSignIn(): void {
  endSignInErrand('elsewhere')
  continueSignIn()
}

/** Open the sheet for `next`, which hears how the way in ended. */
export function openSignInFor(next: SignInErrand): void {
  setSignInErrand(next)
  continueSignIn()
}

/** Keep hands over to the sheet: the same way in, so its errand goes on. */
export function continueSignIn(): void {
  startOn = null
  setSignInOpen(true)
}

/**
 * Open the sheet on its email pane: Keep's "Use email" (S7b §3.5), which
 * has already offered Apple and Google. Back from there is the sheet's own
 * ways in, as from any pane.
 */
export function openSignInByEmail(): void {
  startOn = 'email'
  setSignInOpen(true)
}

/** The pane this open asked for, once; null for the ways in. */
export function takeSignInStartPane(): 'email' | null {
  const pane = startOn
  startOn = null
  return pane
}

/** Close the sheet, its part done: a session landed. */
export function closeSignIn(): void {
  setSignInOpen(false)
}

/** Close the sheet with nobody signed in: its X, the backdrop, a swipe, Back. */
export function leaveSignIn(): void {
  closeSignIn()
  endSignInErrand('left')
}

/**
 * Back, while the sheet is up: one pane back if the sheet has one to go back
 * to, and closed if it is on its first.
 */
export function signInBack(): void {
  if (paneBack?.() === true) return
  leaveSignIn()
}

/**
 * The sheet's own step back. Returns true when it moved a pane, false when it
 * was already on its first. Registration returns its own unregister.
 */
export function registerSignInPaneBack(handler: () => boolean): () => void {
  paneBack = handler
  return () => {
    if (paneBack === handler) paneBack = null
  }
}

/** Tests: closed, with no pane handler and no pane asked for. */
export function resetSignIn(): void {
  setSignInOpen(false)
  paneBack = null
  startOn = null
  errand = null
}
