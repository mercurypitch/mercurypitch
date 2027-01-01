// What a group of rows has to say after a tap: one line under it, brought into
// view, since on a phone held sideways the group's end is behind the tab bar.

import type { JSX } from 'solid-js'
import { onMount } from 'solid-js'

export function GroupStatus(props: { children: JSX.Element }): JSX.Element {
  let line: HTMLParagraphElement | undefined
  onMount(() => {
    // Not in jsdom.
    line?.scrollIntoView?.({ block: 'nearest' })
  })
  return (
    <p ref={line} class="mp-set__caption" role="status">
      {props.children}
    </p>
  )
}
