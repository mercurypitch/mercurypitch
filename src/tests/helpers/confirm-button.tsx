// The button that carries a question out, as `ConfirmDialog` draws it: how it
// looks, and which icon stands before its words.

import { render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'

/** The drawing of an icon, whatever size and name it was given. */
const drawn = (svg: Element | null): string => svg?.innerHTML ?? 'no icon'

/** What the confirm button under `root` looks like: red for what is thrown
 *  away, or the plain one. */
export const confirmButton = (
  root: ParentNode,
): { red: boolean; icon: string } => {
  const button = root.querySelector('[data-testid="confirm-delete"]')
  if (button === null) throw new Error('no question is open')
  return {
    red: !button.className.includes('primary'),
    icon: drawn(button.querySelector('svg')),
  }
}

/** The drawing of `icon`, to compare with the one on the button. */
export const drawingOf = (icon: () => JSX.Element): string => {
  const { container, unmount } = render(icon)
  const drawing = drawn(container.querySelector('svg'))
  unmount()
  return drawing
}
