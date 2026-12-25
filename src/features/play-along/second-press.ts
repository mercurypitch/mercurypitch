// The second of two quick presses. The Add music dialog changes its height with
// each step, so a moment after a press something else stands under the finger:
// Cancel, the file's row, or the ground beside the dialog, which closes it. A
// double click must not press that as well.

/** A double click's time, and a finger's width. */
const SOON_MS = 600
const NEAR_PX = 44

interface Press {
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

/** A press of a button by hand. What a key, a screen reader or a voice presses
 *  has no place, and always counts. */
function byHand(press: Event | undefined): Press | undefined {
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

/** Drop a press in the place of the one just before it, where that one's button
 *  no longer stands. The first is the press that opened the dialog. */
export function ignoreSecondPress(
  dialog: HTMLElement,
  opening: Event | undefined,
): void {
  let before = byHand(opening)
  dialog.addEventListener(
    'click',
    (press) => {
      if (press.detail === 0) return
      if (
        before !== undefined &&
        press.timeStamp - before.at < SOON_MS &&
        Math.hypot(press.clientX - before.x, press.clientY - before.y) <
          NEAR_PX &&
        replaced(before)
      ) {
        press.preventDefault()
        press.stopPropagation()
        return
      }
      before = byHand(press)
    },
    true,
  )
}
