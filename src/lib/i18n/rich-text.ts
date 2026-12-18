// ============================================================
// Rich text: a message with an element inside it
// ============================================================
//
// A sentence with a word in bold or a link inside it is still one message:
// "A six-digit code is on its way to {email}. It expires in 10 minutes." The
// element goes where its placeholder is, so a language that puts the
// address first moves the bold with it.
//
// Read the message with its element slots left as written, then hand the
// text to `withSlots` with what each slot draws:
//
//   <p>
//     {withSlots(SIGN_IN.codeLead(slots('email')), {
//       email: () => <strong>{address()}</strong>,
//     })}
//   </p>
//
// The words around the slots are plain text nodes, as JSX text is. What a
// slot draws holds a value (an address, a count) or another message (a
// link's name), read where it is drawn. A value the singer typed goes in
// through a slot, never through the message's text, so a brace in it is
// never read as a slot.

import type { JSX } from 'solid-js'

/**
 * A value for each named slot that leaves it as written: `slots('email')`
 * is `{ email: '{email}' }`. Pass it to the message's reader, then the text
 * to `withSlots`.
 */
export function slots<const Name extends string>(
  ...names: readonly Name[]
): Readonly<Record<Name, string>> {
  const values = {} as Record<Name, string>
  for (const name of names) values[name] = `{${name}}`
  return values
}

const SLOT = /\{(\w+)\}/gu

/**
 * `text` with each `{name}` that `draw` has a function for replaced by what
 * it draws, in the order the text has them. A `{name}` with no function is
 * left as written.
 */
export function withSlots(
  text: string,
  draw: Readonly<Record<string, () => JSX.Element>>,
): JSX.Element[] {
  const parts: JSX.Element[] = []
  let from = 0
  for (const match of text.matchAll(SLOT)) {
    const make = draw[match[1] ?? '']
    if (make === undefined) continue
    if (match.index > from) parts.push(text.slice(from, match.index))
    parts.push(make())
    from = match.index + match[0].length
  }
  if (from < text.length) parts.push(text.slice(from))
  return parts
}
