// The second of two quick presses. The Add music dialog changes its height with
// each step, so a moment after a press something else stands under the finger:
// Cancel, the file's row, or the ground beside the dialog, which closes it. A
// double click must not press that as well. Nor must it jump into a song: in
// the phone app Karaoke's row drops as Play is pressed, and the time bar comes
// to lie where the button was.

/** A double click's time, and a finger's width. */
const SOON_MS = 600
const NEAR_PX = 44

/** A press of a button, by hand. */
export interface Press {
  button: Element
  said: string | null
  x: number
  y: number
  at: number
}

/** The button a press was meant for. */
export function pressedButton(press: Event | undefined): Element | null {
  return press?.target instanceof Element
    ? press.target.closest('button')
    : null
}

/** A press of a button by hand. What a key presses has no place, and always
 *  counts. */
export function byHand(press: Event | undefined): Press | undefined {
  const button = pressedButton(press)
  if (button === null || !(press instanceof MouseEvent) || press.detail === 0)
    return undefined
  return {
    button,
    said: button.textContent,
    x: press.clientX,
    y: press.clientY,
    at: press.timeStamp,
  }
}

/** Whether a button has gone from where it was pressed, or become another. */
const replaced = ({ button, said, x, y }: Press): boolean =>
  button.textContent !== said ||
  !button.contains(document.elementFromPoint(x, y))

/** Whether a press is the second of two quick ones in one place, where the
 *  first one's button no longer stands. */
export const isSecondPress = (
  press: MouseEvent,
  before: Press | undefined,
  soonMs = SOON_MS,
): boolean =>
  before !== undefined &&
  press.timeStamp - before.at < soonMs &&
  Math.hypot(press.clientX - before.x, press.clientY - before.y) < NEAR_PX &&
  replaced(before)

/** Drop a press in the place of the one just before it, where that one's button
 *  no longer stands. The first is the press that opened the dialog. A dialog
 *  where the next button that is meant can come up in that same place asks for
 *  a shorter time. */
export function ignoreSecondPress(
  dialog: HTMLElement,
  opening: Event | undefined,
  soonMs = SOON_MS,
): void {
  let before = byHand(opening)
  dialog.addEventListener(
    'click',
    (press) => {
      if (press.detail === 0) return
      if (isSecondPress(press, before, soonMs)) {
        press.preventDefault()
        press.stopPropagation()
        return
      }
      before = byHand(press)
    },
    true,
  )
}
