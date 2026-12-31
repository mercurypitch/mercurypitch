// ============================================================
// Item ids — a pack loaded twice brings the same ids both times
// ============================================================
//
// The room remembers what it has played by id. Ids made from the clock would
// turn every question of a reloaded pack into a new one.

import { officialTopicId } from './content-sources'
import { fingerprint } from './freshness'

/** Item of a published pack, whether mixed into a game or loaded on its own. */
export function officialItemId(packSlug: string, itemId: string): string {
  return `${officialTopicId(packSlug)}:${itemId}`
}

/** Slug of the published pack an item came from, or null for any other item. */
export function officialSlugOf(itemId: string): string | null {
  const [, packSlug = ''] = itemId.split(':')
  return itemId.indexOf(officialItemId(packSlug, '')) === 0 ? packSlug : null
}

/** Topic id of that pack. */
export function officialTopicOf(itemId: string): string | null {
  const packSlug = officialSlugOf(itemId)
  return packSlug === null ? null : officialTopicId(packSlug)
}

/** Item a host wrote or loaded: the same words get the same id. */
export function ownItemId(
  prefix: string,
  words: readonly string[],
  others: readonly { id: string }[],
): string {
  const text = words.map((w) => w.trim().toLowerCase()).join('\n')
  const base = `${prefix}-${fingerprint(text)}`
  let id = base
  for (let copy = 2; others.some((item) => item.id === id); copy += 1) {
    id = `${base}-${copy}`
  }
  return id
}
