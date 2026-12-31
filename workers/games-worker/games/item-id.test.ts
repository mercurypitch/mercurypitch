// ============================================================
// Item id tests — the same words and packs get the same ids
// ============================================================

import { describe, expect, it } from 'vitest'
import { officialTopicId } from './content-sources'
import { officialItemId, officialTopicOf, ownItemId } from './item-id'

describe('Ids of published pack items', () => {
  it('lead back to the topic id of their pack', () => {
    const id = officialItemId('more-i-otoci', 'q:7')
    expect(id).toBe('live:more-i-otoci:q:7')
    expect(officialTopicOf(id)).toBe(officialTopicId('more-i-otoci'))
  })

  it('are not mistaken for the ids of other items', () => {
    const own = ['q-jad-2', 'cq-1x2y3z', 'custom:live:cq-1x2y3z', 'live:', '']
    expect(own.map(officialTopicOf)).toEqual([null, null, null, null, null])
  })
})

describe("Ids of a host's own items", () => {
  it('follow the words, not spaces, capitals or the place in the list', () => {
    const id = ownItemId('cq', ['Tko kasni?', 'Ana', 'Ivo'], [])
    expect(ownItemId('cq', [' tko kasni? ', 'ANA', 'Ivo'], [{ id: 'x' }])).toBe(
      id,
    )
    expect(ownItemId('cq', ['Tko kasni?', 'Ana', 'Maja'], [])).not.toBe(id)
  })

  it('stay unique when a list repeats an item', () => {
    const others: { id: string }[] = []
    for (let i = 0; i < 3; i += 1) {
      others.push({ id: ownItemId('cq', ['Isto pitanje'], others) })
    }
    expect(new Set(others.map((o) => o.id)).size).toBe(3)
  })
})
