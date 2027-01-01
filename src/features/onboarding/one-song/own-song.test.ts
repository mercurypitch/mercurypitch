import { describe, expect, it } from 'vitest'
import { creditCosts } from '@/components/billing/credit-cost-model'
import type { Pricing } from '@/db/services/billing-service'
import { PRICES } from '../beats/one-song-stand-ins.fixture'
import { mutedAtFirst, packsOnSale, partsIn, songsFrom, waysFor, } from './own-song'

const costs = (uvrModelCredits: Record<string, number>): Pricing => ({
  ...PRICES,
  uvrModelCredits,
})

describe('the ways for a song of their own', () => {
  it('are the free one alone, where no price is known', () => {
    expect(waysFor(null, true)).toEqual([{ id: 'here', credits: 0 }])
    expect(waysFor(null, false)).toEqual([])
  })

  it('speak of no credits where none can be bought', () => {
    const closed = PRICES.packs.map((pack) => ({ ...pack, purchasable: false }))
    expect(waysFor({ ...PRICES, packs: closed }, true)).toEqual([
      { id: 'here', credits: 0 },
    ])
  })

  it('leave out one whose price is missing or nothing, and never call it free', () => {
    expect(waysFor(costs({}), true).map(({ id }) => id)).toEqual(['here'])
    expect(waysFor(costs({ roformer: 2, 'demucs-6s': 0 }), false)).toEqual([
      { id: 'studio', credits: 2 },
    ])
    expect(waysFor(costs({ 'demucs-6s': 5 }), false)).toEqual([])
  })

  it('cost what the guide in Settings says, the whole band both of its steps', () => {
    const guide = creditCosts(PRICES)
    const [studio, parts] = waysFor(PRICES, false)
    expect(studio.credits).toBe(guide?.twoStems)
    expect(parts.credits).toBe(guide?.fullBand)
    expect(parts.credits).toBe(2 + 5)
  })

  it('offer no free one where the device separates nothing', () => {
    const ids = waysFor(PRICES, false).map(({ id }) => id)
    expect(ids).toEqual(['studio', 'parts'])
  })
})

describe('the packs', () => {
  it('stand from the cheapest up, without those that cost nothing or hold nothing', () => {
    const [pack] = packsOnSale(PRICES)
    const packs = [
      { ...pack, id: 'dear', amount: 900 },
      { ...pack, id: 'empty', credits: 0 },
      { ...pack, id: 'gift', amount: 0 },
      { ...pack, id: 'cheap', amount: 100 },
    ]
    const ids = packsOnSale({ ...PRICES, packs }).map(({ id }) => id)
    expect(ids).toEqual(['cheap', 'dear'])
    expect(packsOnSale(null)).toEqual([])
  })

  it('are counted in whole songs', () => {
    const pack = { ...packsOnSale(PRICES)[0], credits: 65 }
    expect(songsFrom(pack, { id: 'studio', credits: 1 })).toBe(65)
    expect(songsFrom(pack, { id: 'parts', credits: 3 })).toBe(21)
    expect(songsFrom(pack, { id: 'here', credits: 0 })).toBe(0)
  })
})

describe('the parts', () => {
  it('are six only in the way that splits the band, without the one they played', () => {
    expect(partsIn('here')).toEqual(partsIn('studio'))
    expect(partsIn('here')).toEqual(partsIn(undefined))
    expect(partsIn('parts')).toHaveLength(6)
    expect([...mutedAtFirst('parts', 'guitar')]).toEqual(['guitar'])
    expect([...mutedAtFirst('studio', 'guitar')]).toEqual([])
  })
})
