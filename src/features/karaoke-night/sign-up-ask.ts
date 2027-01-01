// ============================================================
// Karaoke Night — asking the account chip for its form
// ============================================================
//
// The rail's buttons (the launch gift's in KaraokeGiftLine, and "Sign in" for
// a song our servers separate, KaraokePickedSong) and the account chip
// (KaraokeAccount) are separate lazy chunks on this page, and only the chip
// holds the form. A pending ask in a module both import is the whole
// contract: the chip opens the pane that was asked for whenever one is
// waiting, including one made before its chunk had loaded.

import { createSignal } from 'solid-js'

const [formAsked, setFormAsked] = createSignal<'register' | 'login' | null>(
  null,
)

/** The pane somebody asked for; null while nobody did. */
export { formAsked }

export const signUpAsked = (): boolean => formAsked() === 'register'

/** Ask for the chip's form, on its "Create your account" pane. */
export function askForSignUp(): void {
  setFormAsked('register')
}

/** Ask for the chip's form, on its "Sign in" pane. */
export function askForSignIn(): void {
  setFormAsked('login')
}

/** The chip has opened the form: the ask is answered. */
export function answerSignUpAsk(): void {
  setFormAsked(null)
}
