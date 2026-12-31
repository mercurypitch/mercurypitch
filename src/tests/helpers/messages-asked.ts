// ============================================================
// Which messages a walk has asked for
// ============================================================
//
// A walk in the pseudo-language shows that no word on a page is plain
// English. It says nothing of a message the page never drew: a state nobody
// opened is a state nobody read. With a messages module behind this, a test
// can ask, once its walk is over, which messages it never came to, and name
// each with its reason:
//
//   vi.mock('./what-counts.messages', async (importOriginal) => {
//     const { noteAsked } = await import('@/tests/helpers/messages-asked')
//     const module = await importOriginal<{ WHAT_COUNTS: object }>()
//     return { WHAT_COUNTS: noteAsked('i18n:what-counts', module.WHAT_COUNTS) }
//   })
//   ...
//   expect(neverAsked('i18n:what-counts')).toEqual([])

import { definedCopies } from '@/lib/i18n/copy'

/** Every message asked for: `<id> <key>`, and `<id> <key>.<case>`. */
const asked = new Set<string>()

/**
 * A copy object that notes each message it is asked for, under its id. It
 * stands over an empty object: a proxy over the copy itself may not answer a
 * message with anything but the message.
 */
export function noteAsked<T extends object>(id: string, copy: T): T {
  return new Proxy({} as T, {
    get: (_, key) => {
      const message: unknown = Reflect.get(copy, key)
      asked.add(`${id} ${String(key)}`)
      if (typeof message !== 'function') return message
      return (...given: unknown[]): unknown => {
        asked.add(`${id} ${String(key)}.${String(given[0])}`)
        return Reflect.apply(message, copy, given)
      }
    },
  })
}

/**
 * The factory of such a mock, for a walk over many modules:
 *
 *   vi.mock('./what-counts.messages', async (original) =>
 *     (await import('@/tests/helpers/messages-asked')).noted(
 *       'i18n:what-counts', 'WHAT_COUNTS', original))
 */
export async function noted(
  id: string,
  name: string,
  original: () => Promise<Record<string, object>>,
): Promise<Record<string, object>> {
  const module = await original()
  return { ...module, [name]: noteAsked(id, module[name]) }
}

/** Forget what was asked, so that one walk is held to every message. */
export function forgetAsked(): void {
  asked.clear()
}

/** The messages under an id that nothing has asked for, case by case. */
export function neverAsked(id: string): string[] {
  const copy = definedCopies().get(id)
  if (copy === undefined) throw new Error(`no messages under ${id}`)
  return Object.entries(copy.english)
    .flatMap(([key, message]) =>
      typeof message === 'object' && message.kind === 'select'
        ? Object.keys(message.cases).map((name) => `${key}.${name}`)
        : [key],
    )
    .filter((name) => !asked.has(`${id} ${name}`))
}
