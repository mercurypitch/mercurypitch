// The feel engine comes when feel is switched on, and not before.
import { describe, expect, it, vi } from 'vitest'
import * as engine from './drum-session-humanize'
import { createLazyDrumHumanizer } from './lazy-drum-humanizer'

const ROCK = { style: 'rock', intensity: 1, seed: 7, tempoBpm: 96 } as const

describe('the lazy drum humanizer', () => {
  it('fetches nothing until it is asked, and then once', async () => {
    const load = vi.fn(async () => engine)
    const humanizer = createLazyDrumHumanizer(load)
    expect(humanizer.create(ROCK)).toBeNull()
    expect(load).not.toHaveBeenCalled()

    await Promise.all([humanizer.load(), humanizer.load()])
    await humanizer.load()

    expect(load).toHaveBeenCalledOnce()
  })

  it('gives the hits the same feel as the engine itself', async () => {
    const humanizer = createLazyDrumHumanizer()
    await humanizer.load()
    const hit = { gmKey: 38, velocity: 96, timelineBeat: 1 } as Parameters<
      ReturnType<typeof engine.createDrumSessionHumanizer>
    >[0]

    expect(humanizer.create(ROCK)?.(hit)).toEqual(
      engine.createDrumSessionHumanizer(ROCK)(hit),
    )
  })

  it('tries again after a fetch that failed', async () => {
    const load = vi
      .fn(async () => engine)
      .mockRejectedValueOnce(new Error('offline'))
    const humanizer = createLazyDrumHumanizer(load)

    expect(await humanizer.load()).toBe(false)
    expect(humanizer.create(ROCK)).toBeNull()
    expect(await humanizer.load()).toBe(true)
    expect(humanizer.create(ROCK)).not.toBeNull()
  })
})
