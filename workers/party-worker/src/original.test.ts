import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { originalLevel, originalMix } from './original'
import { openRoom } from './testing/fake-room'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('the slider between the backing and the original singer', () => {
  it('has both as on the record in the middle, and silences neither at its ends', () => {
    const mix = (level: number) => originalMix({ on: true, level })
    expect(mix(50)).toEqual({ voice: 1, backing: 1 })
    expect(mix(10)).toEqual({ voice: 0.2, backing: 1 })
    expect(mix(90)).toEqual({ voice: 1, backing: 0.2 })
    expect(originalMix({ on: false, level: 90 })).toEqual({
      voice: 0,
      backing: 1,
    })
  })

  it('takes only its own steps from the outside', () => {
    expect(
      [-5, 0, 34, 77, 400, NaN, '50', null, undefined].map(originalLevel),
    ).toEqual([10, 10, 30, 80, 90, null, null, null, null])
  })
})

describe('the original singer in a party', () => {
  async function onStage() {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    const ben = await party.guest('Ben')
    await party.say(ana, { t: 'addExample', songId: 'josephine', req: 1 })
    return { party, tv, ana, ben, itemId: tv.state().current!.id }
  }

  it('is off at first, and there once the TV has the voice of this very song', async () => {
    const { party, tv, ana, itemId } = await onStage()
    expect(ana.state().original).toEqual({ on: false, level: 50, here: false })
    await party.say(tv, { t: 'originalHere', itemId })
    expect(ana.state().original?.here).toBe(true)
    await party.say(tv, { t: 'originalHere', itemId: 'another' })
    expect(ana.state().original?.here).toBe(false)
    // A phone can't say so.
    await party.say(ana, { t: 'originalHere', itemId })
    expect(ana.state().original?.here).toBe(false)
  })

  it('is up to the TV and the host, and stays for the next song', async () => {
    const { party, tv, ana, ben, itemId } = await onStage()
    await party.say(ana, { t: 'original', on: true })
    await party.say(tv, { t: 'original', level: 70 })
    expect(ben.state().original).toMatchObject({ on: true, level: 70 })
    await party.say(ben, { t: 'original', on: false })
    expect(ben.got('error')).toEqual([{ t: 'error', error: 'not_allowed' }])
    expect(ana.state().original).toMatchObject({ on: true, level: 70 })

    await party.say(tv, { t: 'originalHere', itemId })
    await party.say(ana, {
      t: 'addExample',
      songId: 'goodbye-to-spring',
      req: 2,
    })
    await party.say(tv, { t: 'skip', itemId })
    expect(tv.state().current?.id).not.toBe(itemId)
    expect(ana.state().original).toEqual({ on: true, level: 70, here: false })
  })
})
