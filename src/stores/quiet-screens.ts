// ============================================================
// Screens that nothing may be said over
// ============================================================
//
// The notifications store's part for One song, the last step of a first
// visit: it fills the window and plays, and a notice over it is in the way of
// both. While such a screen is up the store shows nothing. What was on screen
// goes back to wait with what was left of its time, what arrives waits too,
// and all of it is said afterwards, in order.

let holds = 0
let onChange = (): void => {}

/** Whether a screen is up that nothing may be said over. */
export const isQuiet = (): boolean => holds > 0

/** The store's own ear: called as each hold begins and ends. */
export const whenQuietChanges = (listener: () => void): void => {
  onChange = listener
}

/** Say nothing until the returned release is called. */
export function holdNotices(): () => void {
  holds += 1
  onChange()
  let held = true
  return () => {
    if (!held) return
    held = false
    holds -= 1
    onChange()
  }
}

/** Forget every hold. For tests. */
export const resetQuiet = (): void => {
  holds = 0
}
