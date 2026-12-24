// The line about the note B (note-b.messages.ts), where the app's language
// calls that note H, and nothing where it does not. `data-note-b` keeps the
// app's one-time notice from taking the line itself for a B on the screen.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { saysHForB } from '@/lib/note-b'
import { NOTE_B } from '@/lib/note-b.messages'

export function NoteBLine(props: { class?: string }): JSX.Element {
  return (
    <Show when={saysHForB()}>
      <p class={props.class} data-note-b="">
        {NOTE_B.line}
      </p>
    </Show>
  )
}
