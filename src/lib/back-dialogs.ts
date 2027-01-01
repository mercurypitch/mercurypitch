// ============================================================
// Back closes the dialog on top, as Escape does
// ============================================================
//
// Every dialog of the app goes through useFocusTrap, which closes it on
// Escape. A phone has no Escape: there the same press is Back, which the
// native shell answers (shell-navigation.ts performBack). So while a dialog
// that can be closed is up, the trap puts its close here, and the shell asks
// for the last one before it lets Back leave the screen under it.
//
// A dialog belongs to the screen it opened over. One left open under a
// pushed screen cannot be seen, so the press is not for it: each is kept
// with how many screens were pushed as it opened, and only answers while
// that many are. Nothing here runs at load, so the website's pages, which
// never call it, carry none of it.

interface OpenDialog {
  readonly close: () => void
  readonly depth: number
}

const open: OpenDialog[] = []

let screensPushed: () => number = () => 0

/** The shell's count of the screens pushed over the tab. */
export function setScreensPushed(count: () => number): void {
  screensPushed = count
}

/** While a dialog is up: Back is its to answer. Returns the release. */
export function registerBackDialog(close: () => void): () => void {
  const dialog = { close, depth: screensPushed() }
  open.push(dialog)
  return () => {
    const at = open.indexOf(dialog)
    if (at !== -1) open.splice(at, 1)
  }
}

/** Close the dialog on top of the screen in view. False: there is none. */
export function closeBackDialog(): boolean {
  const top = open.at(-1)
  if (top === undefined || top.depth !== screensPushed()) return false
  top.close()
  return true
}
