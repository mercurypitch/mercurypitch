import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { oneByOne } from './one-by-one'

/** Work that ends when it is told to. */
function held(): {
  work: () => Promise<string>
  end: () => void
  ran: boolean
} {
  let end = (): void => undefined
  const done = new Promise<string>((go) => {
    end = () => go('done')
  })
  const self = {
    ran: false,
    end: () => end(),
    work: () => {
      self.ran = true
      return done
    },
  }
  return self
}

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('one by one', () => {
  it('starts the next once the one before it is over, or broke', async () => {
    const inTurn = oneByOne(1000)
    const first = held()
    const second = held()
    const one = inTurn(first.work)
    const broken = inTurn(() => Promise.reject(new Error('broke')))
    const two = inTurn(second.work)
    const said = expect(broken).rejects.toThrow('broke')
    await vi.advanceTimersByTimeAsync(10)
    expect([first.ran, second.ran]).toEqual([true, false])

    first.end()
    await said
    await vi.advanceTimersByTimeAsync(0)
    expect(second.ran).toBe(true)
    second.end()
    expect(await one).toBe('done')
    expect(await two).toBe('done')
  })

  it('waits no longer than its limit for one that never ends, from its start', async () => {
    const inTurn = oneByOne(1000)
    const stuck = held()
    void inTurn(stuck.work)
    await vi.advanceTimersByTimeAsync(600)
    const next = held()
    void inTurn(next.work)
    await vi.advanceTimersByTimeAsync(399)
    expect(next.ran).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(next.ran).toBe(true)
  })

  it('counts nobody’s time while they wait: the third waits for a slow second', async () => {
    const inTurn = oneByOne(1000)
    const [first, second, third] = [held(), held(), held()]
    for (const each of [first, second, third]) void inTurn(each.work)
    await vi.advanceTimersByTimeAsync(900)
    first.end()
    // Asked for 1800 ms ago, begun 900 ms ago.
    await vi.advanceTimersByTimeAsync(900)
    expect([second.ran, third.ran]).toEqual([true, false])
    second.end()
    await vi.advanceTimersByTimeAsync(0)
    expect(third.ran).toBe(true)
  })
})
