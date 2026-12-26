import { onCleanup } from 'solid-js'
import { isTvDevice } from '@/lib/device-tier'

const PANEL =
  '[role="dialog"], [role="alertdialog"], [aria-modal="true"], dialog[open]'
const CONTROL =
  'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]'
/** Laid out, but out of reach. Today's Chrome gives what a closed `<details>`
 *  holds a size too. */
const SHUT =
  '[inert], [aria-hidden="true"], details:not([open]) > :not(summary)'
/** Neighbours that touch may overlap by a pixel or two. */
const TOUCH_PX = 2

function takesFocus(control: HTMLElement, box: DOMRect): boolean {
  return (
    box.width > 0 &&
    box.height > 0 &&
    box.right > 0 &&
    box.left < window.innerWidth &&
    control.tabIndex >= 0 &&
    !control.matches(':disabled, [aria-disabled="true"]') &&
    control.closest(SHUT) === null &&
    window.getComputedStyle(control).visibility === 'visible'
  )
}

/** The nearest control on one side of the slider, in its open panel if it is in
 *  one. A step to the side counts ten times: Down goes on in its column, not to
 *  a nearer button in the next one. */
function neighbour(
  slider: HTMLElement,
  key: string,
  from: DOMRect,
): HTMLElement | null {
  let nearest: HTMLElement | null = null
  let shortest = Infinity
  const panel = slider.closest(PANEL) ?? document.body
  for (const control of panel.querySelectorAll<HTMLElement>(CONTROL)) {
    if (control === slider) continue
    const box = control.getBoundingClientRect()
    const right = box.left - from.right
    const left = from.left - box.right
    const down = box.top - from.bottom
    const up = from.top - box.bottom
    const [ahead, aside] =
      key === 'ArrowDown'
        ? [down, Math.max(left, right, 0)]
        : key === 'ArrowUp'
          ? [up, Math.max(left, right, 0)]
          : key === 'ArrowRight'
            ? [right, Math.max(up, down, 0)]
            : [left, Math.max(up, down, 0)]
    const way = Math.max(ahead, 0) + 10 * aside
    if (ahead < -TOUCH_PX || way >= shortest || !takesFocus(control, box)) {
      continue
    }
    nearest = control
    shortest = way
  }
  return nearest
}

/**
 * Lets a television's remote off a native slider: the two arrows across it go to
 * the next control there, the two along it still move it.
 *
 * A native range takes all four arrows, and on a TV they are the only way on.
 * Cancelling the key isn't enough: the value stays, and so does the focus. So
 * this moves the focus itself. True when the key was one of the two.
 */
export function leaveRangeKeyOnTv(
  event: KeyboardEvent,
  slider: HTMLElement,
): boolean {
  if (!isTvDevice() || event.defaultPrevented) return false
  const box = slider.getBoundingClientRect()
  // The mixer's faders stand upright where the browser can draw them so.
  const across =
    box.height > box.width
      ? ['ArrowLeft', 'ArrowRight']
      : ['ArrowUp', 'ArrowDown']
  if (!across.includes(event.key)) return false
  event.preventDefault()
  neighbour(slider, event.key, box)?.focus()
  return true
}

/** The same as a `ref`, for a slider without a key handler of its own. */
export function leaveRangeOnTv(slider: HTMLInputElement): void {
  if (!isTvDevice()) return
  const onKeyDown = (event: KeyboardEvent): void => {
    leaveRangeKeyOnTv(event, slider)
  }
  slider.addEventListener('keydown', onKeyDown)
  onCleanup(() => slider.removeEventListener('keydown', onKeyDown))
}
