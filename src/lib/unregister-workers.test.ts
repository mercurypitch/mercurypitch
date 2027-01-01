// unregister-workers: a restart waits for the browser's answer, but not for
// an install under way (src/lib/unregister-workers.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UNREGISTER_PATIENCE_MS, unregisterWorkers } from './unregister-workers'

const worker = (unregister: () => Promise<boolean>) => ({ unregister })

/** What a browser does while the worker is installing: it answers after. */
const installing = () => worker(() => new Promise<boolean>(() => {}))

describe('unregisterWorkers', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('says they are gone as soon as the browser does', async () => {
    const one = vi.fn(async () => true)
    const two = vi.fn(async () => true)

    await expect(unregisterWorkers([worker(one), worker(two)])).resolves.toBe(
      true,
    )

    expect(one).toHaveBeenCalledTimes(1)
    expect(two).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('has nothing to wait for without one', async () => {
    await expect(unregisterWorkers([])).resolves.toBe(true)
  })

  it('goes on without the answer while an install is under way', async () => {
    const answered = vi.fn()
    void unregisterWorkers([installing()]).then(answered)

    await vi.advanceTimersByTimeAsync(UNREGISTER_PATIENCE_MS - 1)
    expect(answered).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(answered).toHaveBeenCalledWith(false)
  })

  it('leaves a refusal to the caller', async () => {
    const refused = worker(async () => Promise.reject(new Error('no')))
    await expect(unregisterWorkers([refused])).rejects.toThrow('no')
    expect(vi.getTimerCount()).toBe(0)
  })
})
